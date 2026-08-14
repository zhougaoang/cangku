import type { Location, Warehouse } from '../types';
import { newId } from '../utils/id';
import { buildLocationName } from '../utils/locationNaming';

/** 开发用示例仓库（仅当本地无数据时作为参考，不自动写入） */
export const mockWarehouse: Warehouse = {
  id: 'wh-mock-1',
  name: '一号仓库',
  width: 2000,
  height: 1200,
  locked: false,
  racks: [
    {
      id: 'rack-mock-b1',
      name: 'B1',
      x: 300,
      y: 200,
      width: 260,
      height: 120,
      rotation: 0,
      levels: 3,
      columns: 4,
      locations: buildMockLocations('rack-mock-b1', 'B1', 3, 4),
    },
    {
      id: 'rack-mock-b2',
      name: 'B2',
      x: 800,
      y: 200,
      width: 260,
      height: 120,
      rotation: 0,
      levels: 3,
      columns: 4,
      locations: buildMockLocations('rack-mock-b2', 'B2', 3, 4),
    },
    {
      id: 'rack-mock-b3',
      name: 'B3',
      x: 400,
      y: 500,
      width: 520,
      height: 140,
      rotation: 0,
      levels: 5,
      columns: 6,
      locations: buildMockLocations('rack-mock-b3', 'B3', 5, 6),
    },
  ],
};

function buildMockLocations(rackId: string, rackName: string, levels: number, columns: number): Location[] {
  const list: Location[] = [];
  for (let row = 1; row <= levels; row++) {
    for (let col = 1; col <= columns; col++) {
      list.push({
        id: newId('loc'),
        rackId,
        row,
        column: col,
        name: buildLocationName(rackName, row, col),
      });
    }
  }
  // 给 B3 的 2-3 库位放一个示例商品
  if (rackId === 'rack-mock-b3') {
    const target = list.find((l) => l.row === 2 && l.column === 3);
    if (target) {
      target.product = {
        id: newId('prod'),
        locationId: target.id,
        name: 'USB-C数据线',
        price: 29.9,
        description: '白色 / 1米',
      };
    }
  }
  return list;
}
