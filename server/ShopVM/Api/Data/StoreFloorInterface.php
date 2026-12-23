<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

/**
 * Shop VM store floor (table: loom_shopvm_store_floor)
 */
interface StoreFloorInterface
{
    public const TABLE = 'loom_shopvm_store_floor';

    public const ID = 'id';
    public const STORE_ID = 'store_id';
    public const FLOOR_NO = 'floor_no';
    public const FLOOR_IMG = 'floor_img';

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
     * @return int|null
     */
    public function getStoreId(): ?int;

    /**
     * @param int $storeId
     * @return $this
     */
    public function setStoreId(int $storeId): StoreFloorInterface;

    /**
     * @return int|null
     */
    public function getFloorNo(): ?int;

    /**
     * @param int $floorNo
     * @return $this
     */
    public function setFloorNo(int $floorNo): StoreFloorInterface;

    /**
     * @return string|null
     */
    public function getFloorImg(): ?string;

    /**
     * @param string|null $floorImg
     * @return $this
     */
    public function setFloorImg(?string $floorImg): StoreFloorInterface;
}
