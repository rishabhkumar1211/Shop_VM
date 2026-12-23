<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api;

use Loom\ShopVM\Api\Data\StoreFloorInterface;
use Loom\ShopVM\Api\Data\StoreFloorSearchResultsInterface;
use Magento\Framework\Api\SearchCriteriaInterface;

interface StoreFloorRepositoryInterface
{
    /**
     * @param \Loom\ShopVM\Api\Data\StoreFloorInterface $floor
     * @return \Loom\ShopVM\Api\Data\StoreFloorInterface
     * @throws \Magento\Framework\Exception\AlreadyExistsException
     * @throws \Magento\Framework\Exception\CouldNotSaveException
     */
    public function save(StoreFloorInterface $floor): StoreFloorInterface;

    /**
     * @param int $id
     * @return \Loom\ShopVM\Api\Data\StoreFloorInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getById(int $id): StoreFloorInterface;

    /**
     * @param \Magento\Framework\Api\SearchCriteriaInterface $searchCriteria
     * @return \Loom\ShopVM\Api\Data\StoreFloorSearchResultsInterface
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreFloorSearchResultsInterface;

    /**
     * @param \Loom\ShopVM\Api\Data\StoreFloorInterface $floor
     * @return bool
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function delete(StoreFloorInterface $floor): bool;

    /**
     * @param int $id
     * @return bool
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function deleteById(int $id): bool;
}
