import type { Product } from './product';

export interface Location {
  id: string;
  rackId: string;
  row: number;
  column: number;
  name: string;
  product?: Product;
}
