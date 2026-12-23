<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreFloorInterface;
use Loom\ShopVM\Api\Data\StoreFloorSearchResultsInterface;
use Loom\ShopVM\Api\Data\StoreFloorSearchResultsInterfaceFactory;
use Loom\ShopVM\Api\StoreFloorRepositoryInterface;
use Loom\ShopVM\Model\ResourceModel\StoreFloor as StoreFloorResource;
use Loom\ShopVM\Model\ResourceModel\StoreFloor\CollectionFactory;
use Magento\Framework\Api\SearchCriteria\CollectionProcessorInterface;
use Magento\Framework\Api\SearchCriteriaInterface;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\CouldNotDeleteException;
use Magento\Framework\Exception\CouldNotSaveException;
use Magento\Framework\Exception\NoSuchEntityException;

class StoreFloorRepository implements StoreFloorRepositoryInterface
{
    /**
     * @var StoreFloorResource
     */
    private $resource;

    /**
     * @var StoreFloorFactory
     */
    private $storeFloorFactory;

    /**
     * @var CollectionFactory
     */
    private $collectionFactory;

    /**
     * @var StoreFloorSearchResultsInterfaceFactory
     */
    private $searchResultsFactory;

    /**
     * @var CollectionProcessorInterface
     */
    private $collectionProcessor;

    /**
     * @param StoreFloorResource $resource
     * @param StoreFloorFactory $storeFloorFactory
     * @param CollectionFactory $collectionFactory
     * @param StoreFloorSearchResultsInterfaceFactory $searchResultsFactory
     * @param CollectionProcessorInterface $collectionProcessor
     */
    public function __construct(
        StoreFloorResource $resource,
        StoreFloorFactory $storeFloorFactory,
        CollectionFactory $collectionFactory,
        StoreFloorSearchResultsInterfaceFactory $searchResultsFactory,
        CollectionProcessorInterface $collectionProcessor
    ) {
        $this->resource = $resource;
        $this->storeFloorFactory = $storeFloorFactory;
        $this->collectionFactory = $collectionFactory;
        $this->searchResultsFactory = $searchResultsFactory;
        $this->collectionProcessor = $collectionProcessor;
    }

    /**
     * @inheritdoc
     */
    public function save(StoreFloorInterface $floor): StoreFloorInterface
    {
        try {
            $this->resource->save($floor);
        } catch (AlreadyExistsException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new CouldNotSaveException(__('Could not save the store floor: %1', $e->getMessage()), $e);
        }
        return $floor;
    }

    /**
     * @inheritdoc
     */
    public function getById(int $id): StoreFloorInterface
    {
        /** @var StoreFloor $floor */
        $floor = $this->storeFloorFactory->create();
        $this->resource->load($floor, $id, StoreFloorInterface::ID);
        if (!$floor->getId()) {
            throw new NoSuchEntityException(
                __('The Shop VM store floor with %1 "%2" does not exist.', StoreFloorInterface::ID, $id)
            );
        }
        return $floor;
    }

    /**
     * @inheritdoc
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreFloorSearchResultsInterface
    {
        $collection = $this->collectionFactory->create();
        $this->collectionProcessor->process($searchCriteria, $collection);

        $searchResults = $this->searchResultsFactory->create();
        $searchResults->setSearchCriteria($searchCriteria);
        $searchResults->setItems($collection->getItems());
        $searchResults->setTotalCount($collection->getSize());
        return $searchResults;
    }

    /**
     * @inheritdoc
     */
    public function delete(StoreFloorInterface $floor): bool
    {
        try {
            $this->resource->delete($floor);
        } catch (\Exception $e) {
            throw new CouldNotDeleteException(__('Could not delete the store floor: %1', $e->getMessage()), $e);
        }
        return true;
    }

    /**
     * @inheritdoc
     */
    public function deleteById(int $id): bool
    {
        return $this->delete($this->getById($id));
    }
}
