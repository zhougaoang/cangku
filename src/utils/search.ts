import type { Location, Product, Rack, Warehouse } from '../types';

export interface SearchHit {
  product: Product;
  rack: Rack;
  location: Location;
}

/** 在仓库内按商品名称 / 备注子串搜索（大小写不敏感） */
export function searchWarehouse(warehouse: Warehouse, query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const rack of warehouse.racks) {
    for (const location of rack.locations) {
      const product = location.product;
      if (!product) continue;
      if (
        product.name.toLowerCase().includes(q) ||
        (product.description ?? '').toLowerCase().includes(q)
      ) {
        hits.push({ product, rack, location });
      }
    }
  }
  return hits;
}
