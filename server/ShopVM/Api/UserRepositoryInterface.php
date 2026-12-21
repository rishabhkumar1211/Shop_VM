<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api;

use Loom\ShopVM\Api\Data\UserInterface;
use Loom\ShopVM\Api\Data\UserSearchResultsInterface;
use Magento\Framework\Api\SearchCriteriaInterface;

interface UserRepositoryInterface
{
    /**
     * @param \Loom\ShopVM\Api\Data\UserInterface $user
     * @return \Loom\ShopVM\Api\Data\UserInterface
     * @throws \Magento\Framework\Exception\AlreadyExistsException
     * @throws \Magento\Framework\Exception\CouldNotSaveException
     */
    public function save(UserInterface $user): UserInterface;

    /**
     * @param int $id
     * @return \Loom\ShopVM\Api\Data\UserInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getById(int $id): UserInterface;

    /**
     * @param string $email
     * @return \Loom\ShopVM\Api\Data\UserInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getByEmail(string $email): UserInterface;

    /**
     * @param string $mobileNumber
     * @return \Loom\ShopVM\Api\Data\UserInterface
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     */
    public function getByMobileNumber(string $mobileNumber): UserInterface;

    /**
     * @param \Magento\Framework\Api\SearchCriteriaInterface $searchCriteria
     * @return \Loom\ShopVM\Api\Data\UserSearchResultsInterface
     */
    public function getList(SearchCriteriaInterface $searchCriteria): UserSearchResultsInterface;

    /**
     * @param \Loom\ShopVM\Api\Data\UserInterface $user
     * @return bool
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function delete(UserInterface $user): bool;

    /**
     * @param int $id
     * @return bool
     * @throws \Magento\Framework\Exception\NoSuchEntityException
     * @throws \Magento\Framework\Exception\CouldNotDeleteException
     */
    public function deleteById(int $id): bool;
}
