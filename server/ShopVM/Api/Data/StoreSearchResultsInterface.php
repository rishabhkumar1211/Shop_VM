<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Api\Data;

use Magento\Framework\Api\SearchResultsInterface;

interface StoreSearchResultsInterface extends SearchResultsInterface
{
    /**
     * @return \Loom\ShopVM\Api\Data\StoreInterface[]
     */
    public function getItems();

    /**
     * @param \Loom\ShopVM\Api\Data\StoreInterface[] $items
     * @return $this
     */
    public function setItems(array $items);
}
