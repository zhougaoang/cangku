import type { Rack } from './rack';

export interface Warehouse {
  id: string;
  name: string;
  width: number;
  height: number;
  locked: boolean;
  racks: Rack[];
}
