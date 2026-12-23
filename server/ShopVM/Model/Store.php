<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreInterface;
use Loom\ShopVM\Model\ResourceModel\Store as StoreResource;
use Magento\Framework\Model\AbstractModel;

class Store extends AbstractModel implements StoreInterface
{
    /**
     * @var string
     */
    protected $_eventPrefix = 'loom_shopvm_store';

    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreResource::class);
    }

    public function getStoreName(): ?string
    {
        return $this->getData(self::STORE_NAME);
    }

    public function setStoreName(string $storeName): StoreInterface
    {
        return $this->setData(self::STORE_NAME, $storeName);
    }

    public function getStoreCode(): ?string
    {
        return $this->getData(self::STORE_CODE);
    }

    public function setStoreCode(string $storeCode): StoreInterface
    {
        return $this->setData(self::STORE_CODE, $storeCode);
    }

    public function getCreatedAt(): ?string
    {
        return $this->getData(self::CREATED_AT);
    }

    public function getUpdatedAt(): ?string
    {
        return $this->getData(self::UPDATED_AT);
    }
}
