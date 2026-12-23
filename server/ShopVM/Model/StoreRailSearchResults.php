<?php
/**
 * @category  Loom
 * @package   Loom_ShopVM
 */
declare(strict_types=1);

namespace Loom\ShopVM\Model;

use Loom\ShopVM\Api\Data\StoreRailSearchResultsInterface;
use Magento\Framework\Api\SearchResults;

class StoreRailSearchResults extends SearchResults implements StoreRailSearchResultsInterface
{
}
