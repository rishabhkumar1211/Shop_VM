<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

/**
 * Shop VM store (table: loom_shopvm_store)
 */
interface StoreInterface
{
    public const TABLE = 'loom_shopvm_store';

    public const ID = 'id';
    public const STORE_NAME = 'store_name';
    public const STORE_CODE = 'store_code';
    public const CREATED_AT = 'created_at';
    public const UPDATED_AT = 'updated_at';

    /**
     * @return int|null
     */
    public function getId();

    /**
     * @param int $id
     * @return $this
     */
    public function setId($id);

    /**
     * @return string|null
     */
    public function getStoreName(): ?string;

    /**
     * @param string $storeName
     * @return $this
     */
    public function setStoreName(string $storeName): StoreInterface;

    /**
     * @return string|null
     */
    public function getStoreCode(): ?string;

    /**
     * @param string $storeCode
     * @return $this
     */
    public function setStoreCode(string $storeCode): StoreInterface;

    /**
     * @return string|null
     */
    public function getCreatedAt(): ?string;

    /**
     * @return string|null
     */
    public function getUpdatedAt(): ?string;
}
