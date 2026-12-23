<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\Resolver;

use Loom\ShopVM\Api\Data\StoreFloorInterface;
use Loom\ShopVM\Api\Data\StoreFloorInterfaceFactory;
use Loom\ShopVM\Api\Data\StoreInterface;
use Loom\ShopVM\Api\Data\StoreInterfaceFactory;
use Loom\ShopVM\Api\Data\StoreRailInterface;
use Loom\ShopVM\Api\Data\StoreRailInterfaceFactory;
use Loom\ShopVM\Api\StoreFloorRepositoryInterface;
use Loom\ShopVM\Api\StoreRailRepositoryInterface;
use Loom\ShopVM\Api\StoreRepositoryInterface;
use Loom\ShopVM\Model\ResourceModel\StoreFloor\CollectionFactory as StoreFloorCollectionFactory;
use Loom\ShopVM\Model\ResourceModel\StoreRail\CollectionFactory as StoreRailCollectionFactory;
use Magento\Framework\App\ResourceConnection;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\CouldNotSaveException;
use Magento\Framework\Exception\NoSuchEntityException;
use Magento\Framework\GraphQl\Config\Element\Field;
use Magento\Framework\GraphQl\Exception\GraphQlAlreadyExistsException;
use Magento\Framework\GraphQl\Exception\GraphQlInputException;
use Magento\Framework\GraphQl\Query\ResolverInterface;
use Magento\Framework\GraphQl\Schema\Type\ResolveInfo;

/**
 * Mutation shopVmSaveStore
 *
 * Creates or updates a store (matched by store_code) along with its
 * floors (matched by store_id + floor_no) and rails (matched by floor_id + rail_no)
 * inside a single database transaction.
 */
class SaveStore implements ResolverInterface
{
    /** Column sizes from etc/db_schema.xml */
    private const STORE_NAME_MAX_LENGTH = 150;
    private const STORE_CODE_MAX_LENGTH = 50;
    private const FLOOR_IMG_MAX_LENGTH = 255;

    /**
     * @var StoreInterfaceFactory
     */
    private $storeFactory;

    /**
     * @var StoreRepositoryInterface
     */
    private $storeRepository;

    /**
     * @var StoreFloorInterfaceFactory
     */
    private $storeFloorFactory;

    /**
     * @var StoreFloorRepositoryInterface
     */
    private $storeFloorRepository;

    /**
     * @var StoreFloorCollectionFactory
     */
    private $storeFloorCollectionFactory;

    /**
     * @var StoreRailInterfaceFactory
     */
    private $storeRailFactory;

    /**
     * @var StoreRailRepositoryInterface
     */
    private $storeRailRepository;

    /**
     * @var StoreRailCollectionFactory
     */
    private $storeRailCollectionFactory;

    /**
     * @var ResourceConnection
     */
    private $resourceConnection;

    /**
     * @param StoreInterfaceFactory $storeFactory
     * @param StoreRepositoryInterface $storeRepository
     * @param StoreFloorInterfaceFactory $storeFloorFactory
     * @param StoreFloorRepositoryInterface $storeFloorRepository
     * @param StoreFloorCollectionFactory $storeFloorCollectionFactory
     * @param StoreRailInterfaceFactory $storeRailFactory
     * @param StoreRailRepositoryInterface $storeRailRepository
     * @param StoreRailCollectionFactory $storeRailCollectionFactory
     * @param ResourceConnection $resourceConnection
     */
    public function __construct(
        StoreInterfaceFactory $storeFactory,
        StoreRepositoryInterface $storeRepository,
        StoreFloorInterfaceFactory $storeFloorFactory,
        StoreFloorRepositoryInterface $storeFloorRepository,
        StoreFloorCollectionFactory $storeFloorCollectionFactory,
        StoreRailInterfaceFactory $storeRailFactory,
        StoreRailRepositoryInterface $storeRailRepository,
        StoreRailCollectionFactory $storeRailCollectionFactory,
        ResourceConnection $resourceConnection
    ) {
        $this->storeFactory = $storeFactory;
        $this->storeRepository = $storeRepository;
        $this->storeFloorFactory = $storeFloorFactory;
        $this->storeFloorRepository = $storeFloorRepository;
        $this->storeFloorCollectionFactory = $storeFloorCollectionFactory;
        $this->storeRailFactory = $storeRailFactory;
        $this->storeRailRepository = $storeRailRepository;
        $this->storeRailCollectionFactory = $storeRailCollectionFactory;
        $this->resourceConnection = $resourceConnection;
    }

    /**
     * @inheritdoc
     */
    public function resolve(
        Field $field,
        $context,
        ResolveInfo $info,
        array $value = null,
        array $args = null
    ) {
        $input = $args['input'] ?? [];

        $storeName = trim((string)($input['store_name'] ?? ''));
        $storeCode = trim((string)($input['store_code'] ?? ''));
        $floorsInput = $input['floors'] ?? [];

        $normalizedFloors = $this->validateAndNormalize($storeName, $storeCode, $floorsInput);

        $connection = $this->resourceConnection->getConnection();
        $connection->beginTransaction();

        try {
            $store = $this->upsertStore($storeName, $storeCode);
            $storeId = (int)$store->getId();

            foreach ($normalizedFloors as $floorData) {
                $floor = $this->upsertFloor($storeId, $floorData);
                $floorId = (int)$floor->getId();

                foreach ($floorData['rails'] as $railData) {
                    $this->upsertRail($floorId, $railData);
                }
            }

            $connection->commit();
        } catch (AlreadyExistsException $e) {
            $connection->rollBack();
            throw new GraphQlAlreadyExistsException(
                __('A store, floor, or rail with the same unique key already exists.')
            );
        } catch (GraphQlInputException $e) {
            $connection->rollBack();
            throw $e;
        } catch (\Throwable $e) {
            $connection->rollBack();
            throw new CouldNotSaveException(__('Could not save store details: %1', $e->getMessage()), $e);
        }

        // Reload so DB-generated timestamps and full current hierarchy are returned
        $savedStore = $this->storeRepository->getById($storeId);

        return [
            'success' => true,
            'message' => __('Store saved successfully.'),
            'store' => $this->buildStoreOutput($savedStore),
        ];
    }

    /**
     * @param string $storeName
     * @param string $storeCode
     * @param mixed $floorsInput
     * @return array<int, array<string, mixed>>
     * @throws GraphQlInputException
     */
    private function validateAndNormalize(string $storeName, string $storeCode, $floorsInput): array
    {
        if ($storeName === '' || mb_strlen($storeName) > self::STORE_NAME_MAX_LENGTH) {
            throw new GraphQlInputException(
                __('Store name is required and must be at most %1 characters.', self::STORE_NAME_MAX_LENGTH)
            );
        }
        if ($storeCode === '' || mb_strlen($storeCode) > self::STORE_CODE_MAX_LENGTH) {
            throw new GraphQlInputException(
                __('Store code is required and must be at most %1 characters.', self::STORE_CODE_MAX_LENGTH)
            );
        }
        if (!is_array($floorsInput)) {
            throw new GraphQlInputException(__('Floors must be a list.'));
        }

        $seenFloors = [];
        $normalizedFloors = [];

        foreach ($floorsInput as $floorInput) {
            if (!is_array($floorInput) || !array_key_exists('floor_no', $floorInput)) {
                throw new GraphQlInputException(__('Each floor must include floor_no.'));
            }
            $floorNo = (int)$floorInput['floor_no'];
            if ($floorNo < 0) {
                throw new GraphQlInputException(__('Floor number must be a non-negative integer.'));
            }
            if (isset($seenFloors[$floorNo])) {
                throw new GraphQlInputException(__('Duplicate floor number "%1" in request.', $floorNo));
            }
            $seenFloors[$floorNo] = true;

            $hasFloorImg = array_key_exists('floor_img', $floorInput);
            $floorImg = null;
            if ($hasFloorImg && $floorInput['floor_img'] !== null) {
                $floorImg = trim((string)$floorInput['floor_img']);
                if ($floorImg === '') {
                    $floorImg = null;
                } elseif (mb_strlen($floorImg) > self::FLOOR_IMG_MAX_LENGTH) {
                    throw new GraphQlInputException(
                        __('Floor image must be at most %1 characters.', self::FLOOR_IMG_MAX_LENGTH)
                    );
                }
            }

            $railsInput = $floorInput['rails'] ?? [];
            if (!is_array($railsInput)) {
                throw new GraphQlInputException(__('Rails for floor %1 must be a list.', $floorNo));
            }

            $seenRails = [];
            $normalizedRails = [];

            foreach ($railsInput as $railInput) {
                if (!is_array($railInput) || !array_key_exists('rail_no', $railInput)) {
                    throw new GraphQlInputException(
                        __('Each rail on floor %1 must include rail_no.', $floorNo)
                    );
                }
                $railNo = (int)$railInput['rail_no'];
                if ($railNo < 0) {
                    throw new GraphQlInputException(__('Rail number must be a non-negative integer.'));
                }
                if (isset($seenRails[$railNo])) {
                    throw new GraphQlInputException(
                        __('Duplicate rail number "%1" on floor %2 in request.', $railNo, $floorNo)
                    );
                }
                $seenRails[$railNo] = true;

                $hasGarmentCount = array_key_exists('garment_count', $railInput)
                    && $railInput['garment_count'] !== null;
                $garmentCount = $hasGarmentCount ? (int)$railInput['garment_count'] : 0;
                if ($garmentCount < 0) {
                    throw new GraphQlInputException(__('Garment count must be a non-negative integer.'));
                }

                $normalizedRails[] = [
                    'rail_no' => $railNo,
                    'has_garment_count' => $hasGarmentCount,
                    'garment_count' => $garmentCount,
                ];
            }

            $normalizedFloors[] = [
                'floor_no' => $floorNo,
                'has_floor_img' => $hasFloorImg,
                'floor_img' => $floorImg,
                'rails' => $normalizedRails,
            ];
        }

        return $normalizedFloors;
    }

    /**
     * @param string $storeName
     * @param string $storeCode
     * @return StoreInterface
     * @throws AlreadyExistsException
     * @throws CouldNotSaveException
     */
    private function upsertStore(string $storeName, string $storeCode): StoreInterface
    {
        try {
            $store = $this->storeRepository->getByStoreCode($storeCode);
        } catch (NoSuchEntityException $e) {
            /** @var StoreInterface $store */
            $store = $this->storeFactory->create();
            $store->setStoreCode($storeCode);
        }

        $store->setStoreName($storeName);
        return $this->storeRepository->save($store);
    }

    /**
     * @param int $storeId
     * @param array<string, mixed> $floorData
     * @return StoreFloorInterface
     * @throws AlreadyExistsException
     * @throws CouldNotSaveException
     */
    private function upsertFloor(int $storeId, array $floorData): StoreFloorInterface
    {
        $collection = $this->storeFloorCollectionFactory->create();
        $collection->addFieldToFilter(StoreFloorInterface::STORE_ID, $storeId)
            ->addFieldToFilter(StoreFloorInterface::FLOOR_NO, $floorData['floor_no'])
            ->setPageSize(1);

        /** @var StoreFloorInterface $floor */
        $floor = $collection->getFirstItem();
        $isNew = !$floor->getId();

        if ($isNew) {
            $floor = $this->storeFloorFactory->create();
            $floor->setStoreId($storeId)
                ->setFloorNo($floorData['floor_no'])
                ->setFloorImg($floorData['floor_img']);
        } elseif ($floorData['has_floor_img']) {
            $floor->setFloorImg($floorData['floor_img']);
        }

        return $this->storeFloorRepository->save($floor);
    }

    /**
     * @param int $floorId
     * @param array<string, mixed> $railData
     * @return StoreRailInterface
     * @throws AlreadyExistsException
     * @throws CouldNotSaveException
     */
    private function upsertRail(int $floorId, array $railData): StoreRailInterface
    {
        $collection = $this->storeRailCollectionFactory->create();
        $collection->addFieldToFilter(StoreRailInterface::FLOOR_ID, $floorId)
            ->addFieldToFilter(StoreRailInterface::RAIL_NO, $railData['rail_no'])
            ->setPageSize(1);

        /** @var StoreRailInterface $rail */
        $rail = $collection->getFirstItem();
        $isNew = !$rail->getId();

        if ($isNew) {
            $rail = $this->storeRailFactory->create();
            $rail->setFloorId($floorId)
                ->setRailNo($railData['rail_no'])
                ->setGarmentCount($railData['garment_count']);
        } elseif ($railData['has_garment_count']) {
            $rail->setGarmentCount($railData['garment_count']);
        }

        return $this->storeRailRepository->save($rail);
    }

    /**
     * @param StoreInterface $store
     * @return array<string, mixed>
     */
    private function buildStoreOutput(StoreInterface $store): array
    {
        $storeId = (int)$store->getId();

        $floorCollection = $this->storeFloorCollectionFactory->create();
        $floorCollection->addFieldToFilter(StoreFloorInterface::STORE_ID, $storeId)
            ->setOrder(StoreFloorInterface::FLOOR_NO, 'ASC');

        $floorIds = [];
        /** @var StoreFloorInterface $floor */
        foreach ($floorCollection->getItems() as $floor) {
            $floorIds[] = (int)$floor->getId();
        }

        $railsByFloor = [];
        if ($floorIds) {
            $railCollection = $this->storeRailCollectionFactory->create();
            $railCollection->addFieldToFilter(StoreRailInterface::FLOOR_ID, ['in' => $floorIds])
                ->setOrder(StoreRailInterface::RAIL_NO, 'ASC');

            /** @var StoreRailInterface $rail */
            foreach ($railCollection->getItems() as $rail) {
                $railsByFloor[(int)$rail->getFloorId()][] = [
                    'id' => (int)$rail->getId(),
                    'floor_id' => (int)$rail->getFloorId(),
                    'rail_no' => (int)$rail->getRailNo(),
                    'garment_count' => (int)$rail->getGarmentCount(),
                ];
            }
        }

        $floorsOutput = [];
        /** @var StoreFloorInterface $floor */
        foreach ($floorCollection->getItems() as $floor) {
            $floorId = (int)$floor->getId();
            $floorsOutput[] = [
                'id' => $floorId,
                'store_id' => (int)$floor->getStoreId(),
                'floor_no' => (int)$floor->getFloorNo(),
                'floor_img' => $floor->getFloorImg(),
                'rails' => $railsByFloor[$floorId] ?? [],
            ];
        }

        return [
            'id' => $storeId,
            'store_name' => $store->getStoreName(),
            'store_code' => $store->getStoreCode(),
            'created_at' => $store->getCreatedAt(),
            'updated_at' => $store->getUpdatedAt(),
            'floors' => $floorsOutput,
        ];
    }
}
