<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel\StoreFloor;

use Loom\ShopVM\Model\ResourceModel\StoreFloor as StoreFloorResource;
use Loom\ShopVM\Model\StoreFloor;
use Magento\Framework\Model\ResourceModel\Db\Collection\AbstractCollection;

class Collection extends AbstractCollection
{
    /**
     * @var string
     */
    protected $_idFieldName = 'id';

    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreFloor::class, StoreFloorResource::class);
    }
}
