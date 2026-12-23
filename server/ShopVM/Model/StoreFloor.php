<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreFloorInterface;
use Loom\ShopVM\Model\ResourceModel\StoreFloor as StoreFloorResource;
use Magento\Framework\Model\AbstractModel;

class StoreFloor extends AbstractModel implements StoreFloorInterface
{
    /**
     * @var string
     */
    protected $_eventPrefix = 'loom_shopvm_store_floor';

    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreFloorResource::class);
    }

    public function getStoreId(): ?int
    {
        $value = $this->getData(self::STORE_ID);
        return $value !== null ? (int)$value : null;
    }

    public function setStoreId(int $storeId): StoreFloorInterface
    {
        return $this->setData(self::STORE_ID, $storeId);
    }

    public function getFloorNo(): ?int
    {
        $value = $this->getData(self::FLOOR_NO);
        return $value !== null ? (int)$value : null;
    }

    public function setFloorNo(int $floorNo): StoreFloorInterface
    {
        return $this->setData(self::FLOOR_NO, $floorNo);
    }

    public function getFloorImg(): ?string
    {
        return $this->getData(self::FLOOR_IMG);
    }

    public function setFloorImg(?string $floorImg): StoreFloorInterface
    {
        return $this->setData(self::FLOOR_IMG, $floorImg);
    }
}
