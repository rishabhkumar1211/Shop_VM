<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api;

use Loom\ShopVM\Api\Data\StoreInterface;
use Loom\ShopVM\Api\Data\StoreSearchResultsInterface;
use Magento\Framework\Api\SearchCriteriaInterface;

interface StoreRepositoryInterface
{
    /**
     * @param \Loom\ShopVM\Api\Data\StoreInterface $store
     * @return \Loom\ShopVM\Api\Data\StoreInterface
     * @throws \Magento\Framework\Exception\AlreadyExistsException
     * @throws \Magento\Framework\Exception\CouldNotSaveException
     */
    public function save(StoreInterface $store): StoreInterface;

    /**
     * @param int $id
     * @return \Loom\ShopVM\Api\Data\StoreInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getById(int $id): StoreInterface;

    /**
     * @param string $storeCode
     * @return \Loom\ShopVM\Api\Data\StoreInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getByStoreCode(string $storeCode): StoreInterface;

    /**
     * @param \Magento\Framework\Api\SearchCriteriaInterface $searchCriteria
     * @return \Loom\ShopVM\Api\Data\StoreSearchResultsInterface
     */
    public function getList(SearchCriteriaInterface $searchCriteria): StoreSearchResultsInterface;

    /**
     * @param \Loom\ShopVM\Api\Data\StoreInterface $store
     * @return bool
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function delete(StoreInterface $store): bool;

    /**
     * @param int $id
     * @return bool
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function deleteById(int $id): bool;
}
