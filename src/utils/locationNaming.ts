import type { Location, Rack } from '../types';
import { newId } from './id';

/** 库位展示名：货架名 + 层 + 列（PRD 第 7 节） */
export function buildLocationName(rackName: string, row: number, column: number): string {
  return `${rackName}-${row}-${column}`;
}

/**
 * 按 6.1 决策说明计算目标层/列下的库位集合：
 * - 只增不减：旧库位（row <= levels 且 column <= columns）保留，id 与商品数据不变；
 * - 删除范围：从最高层（row 大）、最右列（column 大）删起；
 * - 新增库位补齐并自动编号。
 * 返回新的 locations 数组（顺序：row 小在前）。
 */
export function rebuildLocations(rack: Rack, levels: number, columns: number): Location[] {
  const next: Location[] = [];
  for (let row = 1; row <= levels; row++) {
    for (let col = 1; col <= columns; col++) {
      const existing = rack.locations.find((l) => l.row === row && l.column === col);
      next.push(
        existing
          ? { ...existing, name: buildLocationName(rack.name, row, col) }
          : {
              id: newId('loc'),
              rackId: rack.id,
              row,
              column: col,
              name: buildLocationName(rack.name, row, col),
            },
      );
    }
  }
  return next;
}

/** 货架内被删除的库位数量统计（用于二次确认提示，6.1） */
export function countRemovedLocations(rack: Rack, levels: number, columns: number) {
  const removed = rack.locations.filter(
    (l) => l.row > levels || l.column > columns,
  );
  return {
    count: removed.length,
    withProduct: removed.filter((l) => l.product).length,
  };
}
