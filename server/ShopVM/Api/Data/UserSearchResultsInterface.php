<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

use Magento\Framework\Api\SearchResultsInterface;

interface UserSearchResultsInterface extends SearchResultsInterface
{
    /**
     * @return \Loom\ShopVM\Api\Data\UserInterface[]
     */
    public function getItems();

    /**
     * @param \Loom\ShopVM\Api\Data\UserInterface[] $items
     * @return $this
     */
    public function setItems(array $items);
}
