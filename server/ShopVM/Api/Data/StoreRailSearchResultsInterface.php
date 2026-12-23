<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

use Magento\Framework\Api\SearchResultsInterface;

interface StoreRailSearchResultsInterface extends SearchResultsInterface
{
    /**
     * @return \Loom\ShopVM\Api\Data\StoreRailInterface[]
     */
    public function getItems();

    /**
     * @param \Loom\ShopVM\Api\Data\StoreRailInterface[] $items
     * @return $this
     */
    public function setItems(array $items);
}
