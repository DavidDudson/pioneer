/** The ids of the table's columns. */
export const BrowseColumn = {
  Name: 'name',
  Kind: 'kind',
  Level: 'level',
  Category: 'category',
  Actions: 'actions',
  Prerequisites: 'prerequisites',
  Price: 'price',
  Bulk: 'bulk',
  Role: 'role',
  Size: 'size',
  HitPoints: 'hitPoints',
  ArmorClass: 'armorClass',
  Traits: 'traits',
  Source: 'source',
  Legacy: 'legacy',
} as const;

/** The short code each column has in a shared view's `s` and `c` params (ADR-0068). Fixed: links name them. */
export const BrowseColumnCode = {
  Name: 'name',
  Kind: 'kind',
  Level: 'lvl',
  Category: 'cat',
  Actions: 'act',
  Prerequisites: 'pre',
  Price: 'price',
  Bulk: 'bulk',
  Role: 'role',
  Size: 'size',
  HitPoints: 'hp',
  ArmorClass: 'ac',
  Traits: 'trt',
  Source: 'src',
  Legacy: 'legacy',
} as const;
