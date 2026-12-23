<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel;

use Loom\ShopVM\Api\Data\StoreInterface;
use Magento\Framework\Model\ResourceModel\Db\AbstractDb;

/**
 * Duplicate store_code is blocked by the table's unique key;
 * AbstractDb::save() turns that into AlreadyExistsException.
 */
class Store extends AbstractDb
{
    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreInterface::TABLE, StoreInterface::ID);
    }
}
