<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreRailInterface;
use Loom\ShopVM\Api\Data\StoreRailSearchResultsInterface;
use Loom\ShopVM\Api\Data\StoreRailSearchResultsInterfaceFactory;
use Loom\ShopVM\Api\StoreRailRepositoryInterface;
use Loom\ShopVM\Model\ResourceModel\StoreRail as StoreRailResource;
use Loom\ShopVM\Model\ResourceModel\StoreRail\CollectionFactory;
use Magento\Framework\Api\SearchCriteria\CollectionProcessorInterface;
use Magento\Framework\Api\SearchCriteriaInterface;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\CouldNotDeleteException;
use Magento\Framework\Exception\CouldNotSaveException;
use Magento\Framework\Exception\NoSuchEntityException;

class StoreRailRepository implements StoreRailRepositoryInterface
{
    /**
     * @var StoreRailResource
     */
    private $resource;

    /**
     * @var StoreRailFactory
     */
    private $storeRailFactory;

    /**
     * @var CollectionFactory
     */
    private $collectionFactory;

    /**
     * @var StoreRailSearchResultsInterfaceFactory
     */
    private $searchResultsFactory;

    /**
     * @var CollectionProcessorInterface
     */
    private $collectionProcessor;

    /**
     * @param StoreRailResource $resource
     * @param StoreRailFactory $storeRailFactory
     * @param CollectionFactory $collectionFactory
     * @param StoreRailSearchResultsInterfaceFactory $searchResultsFactory
     * @param CollectionProcessorInterface $collectionProcessor
     */
    public function __construct(
        StoreRailResource $resource,
        StoreRailFactory $storeRailFactory,
        CollectionFactory $collectionFactory,
        StoreRailSearchResultsInterfaceFactory $searchResultsFactory,
        CollectionProcessorInterface $collectionProcessor
    ) {
        $this->resource = $resource;
        $this->storeRailFactory = $storeRailFactory;
        $this->collectionFactory = $collectionFactory;
        $this->searchResultsFactory = $searchResultsFactory;
        $this->collectionProcessor = $collectionProcessor;
    }

    /**
     * @inheritdoc
     */
    public function save(StoreRailInterface $rail): StoreRailInterface
    {
        try {
            $this->resource->save($rail);
        } catch (AlreadyExistsException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new CouldNotSaveException(__('Could not save the store rail: %1', $e->getMessage()), $e);
        }
        return $rail;
    }

    /**
     * @inheritdoc
     */
    public function getById(int $id): StoreRailInterface
    {
        /** @var StoreRail $rail */
        $rail = $this->storeRailFactory->create();
        $this->resource->load($rail, $id, StoreRailInterface::ID);
        if (!$rail->getId()) {
            throw new NoSuchEntityException(
                __('The Shop VM store rail with %1 "%2" does not exist.', StoreRailInterface::ID, $id)
            );
        }
        return $rail;
    }

    /**
     * @inheritdoc
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreRailSearchResultsInterface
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
    public function delete(StoreRailInterface $rail): bool
    {
        try {
            $this->resource->delete($rail);
        } catch (\Exception $e) {
            throw new CouldNotDeleteException(__('Could not delete the store rail: %1', $e->getMessage()), $e);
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
