import type { Location } from './location';

export interface Rack {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  levels: number;
  columns: number;
  locations: Location[];
}
