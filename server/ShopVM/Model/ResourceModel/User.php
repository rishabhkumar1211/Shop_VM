<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model\ResourceModel;

use Loom\ShopVM\Api\Data\UserInterface;
use Magento\Framework\Model\ResourceModel\Db\AbstractDb;

/**
 * Duplicate email / mobile_number is blocked by the table's unique keys;
 * AbstractDb::save() turns that into AlreadyExistsException.
 */
class User extends AbstractDb
{
    /**
     * @inheritdoc
     */
    protected function _construct()
    {
        $this->_init(UserInterface::TABLE, UserInterface::ENTITY_ID);
    }
}
