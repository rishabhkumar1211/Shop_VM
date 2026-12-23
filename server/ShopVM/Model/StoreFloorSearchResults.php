<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreFloorSearchResultsInterface;
use Magento\Framework\Api\SearchResults;

class StoreFloorSearchResults extends SearchResults implements StoreFloorSearchResultsInterface
{
}
