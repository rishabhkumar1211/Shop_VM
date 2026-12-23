<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel;

use Loom\ShopVM\Api\Data\StoreRailInterface;
use Magento\Framework\Model\ResourceModel\Db\AbstractDb;

/**
 * Duplicate (floor_id, rail_no) is blocked by the table's unique key;
 * AbstractDb::save() turns that into AlreadyExistsException.
 */
class StoreRail extends AbstractDb
{
    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(StoreRailInterface::TABLE, StoreRailInterface::ID);
    }
}
