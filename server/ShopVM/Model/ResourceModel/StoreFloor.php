<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel;

use Loom\ShopVM\Api\Data\StoreFloorInterface;
use Magento\Framework\Model\ResourceModel\Db\AbstractDb;

/**
 * Duplicate (store_id, floor_no) is blocked by the table's unique key;
 * AbstractDb::save() turns that into AlreadyExistsException.
 */
class StoreFloor extends AbstractDb
{
    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreFloorInterface::TABLE, StoreFloorInterface::ID);
    }
}
