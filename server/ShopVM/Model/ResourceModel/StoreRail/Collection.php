<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel\StoreRail;

use Loom\ShopVM\Model\ResourceModel\StoreRail as StoreRailResource;
use Loom\ShopVM\Model\StoreRail;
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
        $this->_init(StoreRail::class, StoreRailResource::class);
    }
}
