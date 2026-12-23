<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

/**
 * Shop VM store rail (table: loom_shopvm_store_rail)
 */
interface StoreRailInterface
{
    public const TABLE = 'loom_shopvm_store_rail';

    public const ID = 'id';
    public const FLOOR_ID = 'floor_id';
    public const RAIL_NO = 'rail_no';
    public const GARMENT_COUNT = 'garment_count';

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
    public function getFloorId(): ?int;

    /**
     * @param int $floorId
     * @return $this
     */
    public function setFloorId(int $floorId): StoreRailInterface;

    /**
     * @return int|null
     */
    public function getRailNo(): ?int;

    /**
     * @param int $railNo
     * @return $this
     */
    public function setRailNo(int $railNo): StoreRailInterface;

    /**
     * @return int|null
     */
    public function getGarmentCount(): ?int;

    /**
     * @param int $garmentCount
     * @return $this
     */
    public function setGarmentCount(int $garmentCount): StoreRailInterface;
}
