<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreInterface;
use Loom\ShopVM\Api\Data\StoreSearchResultsInterface;
use Loom\ShopVM\Api\Data\StoreSearchResultsInterfaceFactory;
use Loom\ShopVM\Api\StoreRepositoryInterface;
use Loom\ShopVM\Model\ResourceModel\Store as StoreResource;
use Loom\ShopVM\Model\ResourceModel\Store\CollectionFactory;
use Magento\Framework\Api\SearchCriteria\CollectionProcessorInterface;
use Magento\Framework\Api\SearchCriteriaInterface;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\CouldNotDeleteException;
use Magento\Framework\Exception\CouldNotSaveException;
use Magento\Framework\Exception\NoSuchEntityException;

class StoreRepository implements StoreRepositoryInterface
{
    /**
     * @var StoreResource
     */
    private $resource;

    /**
     * @var StoreFactory
     */
    private $storeFactory;

    /**
     * @var CollectionFactory
     */
    private $collectionFactory;

    /**
     * @var StoreSearchResultsInterfaceFactory
     */
    private $searchResultsFactory;

    /**
     * @var CollectionProcessorInterface
     */
    private $collectionProcessor;

    /**
     * @param StoreResource $resource
     * @param StoreFactory $storeFactory
     * @param CollectionFactory $collectionFactory
     * @param StoreSearchResultsInterfaceFactory $searchResultsFactory
     * @param CollectionProcessorInterface $collectionProcessor
     */
    public function __construct(
        StoreResource $resource,
        StoreFactory $storeFactory,
        CollectionFactory $collectionFactory,
        StoreSearchResultsInterfaceFactory $searchResultsFactory,
        CollectionProcessorInterface $collectionProcessor
    ) {
        $this->resource = $resource;
        $this->storeFactory = $storeFactory;
        $this->collectionFactory = $collectionFactory;
        $this->searchResultsFactory = $searchResultsFactory;
        $this->collectionProcessor = $collectionProcessor;
    }

    /**
     * @inheritdoc
     */
    public function save(StoreInterface $store): StoreInterface
    {
        try {
            $this->resource->save($store);
        } catch (AlreadyExistsException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new CouldNotSaveException(__('Could not save the store: %1', $e->getMessage()), $e);
        }
        return $store;
    }

    /**
     * @inheritdoc
     */
    public function getById(int $id): StoreInterface
    {
        return $this->loadBy($id, StoreInterface::ID);
    }

    /**
     * @inheritdoc
     */
    public function getByStoreCode(string $storeCode): StoreInterface
    {
        return $this->loadBy(trim($storeCode), StoreInterface::STORE_CODE);
    }

    /**
     * @inheritdoc
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreSearchResultsInterface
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
    public function delete(StoreInterface $store): bool
    {
        try {
            $this->resource->delete($store);
        } catch (\Exception $e) {
            throw new CouldNotDeleteException(__('Could not delete the store: %1', $e->getMessage()), $e);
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

    /**
     * @param int|string $value
     * @param string $field
     * @return StoreInterface
     * @throws NoSuchEntityException
     */
    private function loadBy($value, string $field): StoreInterface
    {
        /** @var Store $store */
        $store = $this->storeFactory->create();
        $this->resource->load($store, $value, $field);
        if (!$store->getId()) {
            throw new NoSuchEntityException(
                __('The Shop VM store with %1 "%2" does not exist.', $field, $value)
            );
        }
        return $store;
    }
}
