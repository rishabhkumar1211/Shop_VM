<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel\Store;

use Loom\ShopVM\Model\ResourceModel\Store as StoreResource;
use Loom\ShopVM\Model\Store;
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
        $this->_init(Store::class, StoreResource::class);
    }
}
