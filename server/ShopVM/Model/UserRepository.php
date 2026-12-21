<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\UserInterface;
use Loom\ShopVM\Api\Data\UserSearchResultsInterface;
use Loom\ShopVM\Api\Data\UserSearchResultsInterfaceFactory;
use Loom\ShopVM\Api\UserRepositoryInterface;
use Loom\ShopVM\Model\ResourceModel\User as UserResource;
use Loom\ShopVM\Model\ResourceModel\User\CollectionFactory;
use Magento\Framework\Api\SearchCriteria\CollectionProcessorInterface;
use Magento\Framework\Api\SearchCriteriaInterface;
use Magento\Framework\Exception\AlreadyExistsException;
use Magento\Framework\Exception\CouldNotDeleteException;
use Magento\Framework\Exception\CouldNotSaveException;
use Magento\Framework\Exception\NoSuchEntityException;

class UserRepository implements UserRepositoryInterface
{
    /**
     * @var UserResource
     */
    private $resource;

    /**
     * @var UserFactory
     */
    private $userFactory;

    /**
     * @var CollectionFactory
     */
    private $collectionFactory;

    /**
     * @var UserSearchResultsInterfaceFactory
     */
    private $searchResultsFactory;

    /**
     * @var CollectionProcessorInterface
     */
    private $collectionProcessor;

    /**
     * @param UserResource $resource
     * @param UserFactory $userFactory
     * @param CollectionFactory $collectionFactory
     * @param UserSearchResultsInterfaceFactory $searchResultsFactory
     * @param CollectionProcessorInterface $collectionProcessor
     */
    public function __construct(
        UserResource $resource,
        UserFactory $userFactory,
        CollectionFactory $collectionFactory,
        UserSearchResultsInterfaceFactory $searchResultsFactory,
        CollectionProcessorInterface $collectionProcessor
    ) {
        $this->resource = $resource;
        $this->userFactory = $userFactory;
        $this->collectionFactory = $collectionFactory;
        $this->searchResultsFactory = $searchResultsFactory;
        $this->collectionProcessor = $collectionProcessor;
    }

    /**
     * @inheritdoc
     */
    public function save(UserInterface $user): UserInterface
    {
        try {
            $this->resource->save($user);
        } catch (AlreadyExistsException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new CouldNotSaveException(__('Could not save the user: %1', $e->getMessage()), $e);
        }
        return $user;
    }

    /**
     * @inheritdoc
     */
    public function getById(int $id): UserInterface
    {
        return $this->loadBy($id, UserInterface::ENTITY_ID);
    }

    /**
     * @inheritdoc
     */
    public function getByEmail(string $email): UserInterface
    {
        return $this->loadBy(mb_strtolower(trim($email)), UserInterface::EMAIL);
    }

    /**
     * @inheritdoc
     */
    public function getByMobileNumber(string $mobileNumber): UserInterface
    {
        return $this->loadBy(trim($mobileNumber), UserInterface::MOBILE_NUMBER);
    }

    /**
     * @inheritdoc
     */
    public function getList(SearchCriteriaInterface $searchCriteria): UserSearchResultsInterface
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
    public function delete(UserInterface $user): bool
    {
        try {
            $this->resource->delete($user);
        } catch (\Exception $e) {
            throw new CouldNotDeleteException(__('Could not delete the user: %1', $e->getMessage()), $e);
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
     * @return UserInterface
     * @throws NoSuchEntityException
     */
    private function loadBy($value, string $field): UserInterface
    {
        /** @var User $user */
        $user = $this->userFactory->create();
        $this->resource->load($user, $value, $field);
        if (!$user->getId()) {
            throw new NoSuchEntityException(
                __('The Shop VM user with %1 "%2" does not exist.', $field, $value)
            );
        }
        return $user;
    }
}
