<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreRailInterface;
use Loom\ShopVM\Model\ResourceModel\StoreRail as StoreRailResource;
use Magento\Framework\Model\AbstractModel;

class StoreRail extends AbstractModel implements StoreRailInterface
{
    /**
     * @var string
     */
    protected $_eventPrefix = 'loom_shopvm_store_rail';

    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreRailResource::class);
    }

    public function getFloorId(): ?int
    {
        $value = $this->getData(self::FLOOR_ID);
        return $value !== null ? (int)$value : null;
    }

    public function setFloorId(int $floorId): StoreRailInterface
    {
        return $this->setData(self::FLOOR_ID, $floorId);
    }

    public function getRailNo(): ?int
    {
        $value = $this->getData(self::RAIL_NO);
        return $value !== null ? (int)$value : null;
    }

    public function setRailNo(int $railNo): StoreRailInterface
    {
        return $this->setData(self::RAIL_NO, $railNo);
    }

    public function getGarmentCount(): ?int
    {
        $value = $this->getData(self::GARMENT_COUNT);
        return $value !== null ? (int)$value : null;
    }

    public function setGarmentCount(int $garmentCount): StoreRailInterface
    {
        return $this->setData(self::GARMENT_COUNT, $garmentCount);
    }
}
