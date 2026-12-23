<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api;

use Loom\ShopVM\Api\Data\StoreRailInterface;
use Loom\ShopVM\Api\Data\StoreRailSearchResultsInterface;
use Magento\Framework\Api\SearchCriteriaInterface;

interface StoreRailRepositoryInterface
{
    /**
     * @param \Loom\ShopVM\Api\Data\StoreRailInterface $rail
     * @return \Loom\ShopVM\Api\Data\StoreRailInterface
     * @throws \Magento\Framework\Exception\AlreadyExistsException
     * @throws \Magento\Framework\Exception\CouldNotSaveException
     */
    public function save(StoreRailInterface $rail): StoreRailInterface;

    /**
     * @param int $id
     * @return \Loom\ShopVM\Api\Data\StoreRailInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getById(int $id): StoreRailInterface;

    /**
     * @param \Magento\Framework\Api\SearchCriteriaInterface $searchCriteria
     * @return \Loom\ShopVM\Api\Data\StoreRailSearchResultsInterface
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreRailSearchResultsInterface;

    /**
     * @param \Loom\ShopVM\Api\Data\StoreRailInterface $rail
     * @return bool
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function delete(StoreRailInterface $rail): bool;

    /**
     * @param int $id
     * @return bool
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function deleteById(int $id): bool;
}
