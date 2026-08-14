import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Product, Rack, Warehouse } from '../types';
import { newId } from '../utils/id';
import { rebuildLocations } from '../utils/locationNaming';

interface WarehouseState {
  warehouses: Warehouse[];
  activeWarehouseId: string | null;

  createWarehouse: (name: string) => string;
  deleteWarehouse: (id: string) => void;
  setActiveWarehouse: (id: string | null) => void;

  addRack: (warehouseId: string, rack: Omit<Rack, 'id' | 'locations'>) => string;
  removeRack: (warehouseId: string, rackId: string) => void;
  updateRack: (
    warehouseId: string,
    rackId: string,
    patch: Partial<Pick<Rack, 'name' | 'x' | 'y' | 'width' | 'height' | 'rotation'>>,
  ) => void;
  /** 层/列结构变更（6.1 规则：保留原位库位、补齐新增、删除多余） */
  setRackStructure: (warehouseId: string, rackId: string, levels: number, columns: number) => void;

  setProduct: (warehouseId: string, rackId: string, locationId: string, product: Product | null) => void;
  setLocked: (warehouseId: string, locked: boolean) => void;
}

function findRack(warehouse: Warehouse, rackId: string): Rack | undefined {
  return warehouse.racks.find((r) => r.id === rackId);
}

export const useWarehouseStore = create<WarehouseState>()(
  persist(
    immer((set) => ({
      warehouses: [],
      activeWarehouseId: null,

      createWarehouse(name) {
        const id = newId('wh');
        set((s) => {
          s.warehouses.push({
            id,
            name: name.trim() || '未命名仓库',
            width: 2000,
            height: 1200,
            locked: false,
            racks: [],
          });
          s.activeWarehouseId = id;
        });
        return id;
      },

      deleteWarehouse(id) {
        set((s) => {
          s.warehouses = s.warehouses.filter((w) => w.id !== id);
          if (s.activeWarehouseId === id) s.activeWarehouseId = null;
        });
      },

      setActiveWarehouse(id) {
        set((s) => {
          s.activeWarehouseId = id;
        });
      },

      addRack(warehouseId, rack) {
        const id = newId('rack');
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          if (!w) return;
          w.racks.push({ ...rack, id, locations: [] });
        });
        return id;
      },

      removeRack(warehouseId, rackId) {
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          if (!w) return;
          w.racks = w.racks.filter((r) => r.id !== rackId);
        });
      },

      updateRack(warehouseId, rackId, patch) {
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          const r = w && findRack(w, rackId);
          if (!r) return;
          const oldName = r.name;
          Object.assign(r, patch);
          // 货架改名：库位 name 跟随重新生成（PRD 7.1）
          if (patch.name && patch.name !== oldName) {
            r.locations = r.locations.map((l) => ({
              ...l,
              name: `${patch.name}-${l.row}-${l.column}`,
            }));
          }
        });
      },

      setRackStructure(warehouseId, rackId, levels, columns) {
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          const r = w && findRack(w, rackId);
          if (!r) return;
          r.levels = levels;
          r.columns = columns;
          r.locations = rebuildLocations(r, levels, columns);
        });
      },

      setProduct(warehouseId, rackId, locationId, product) {
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          const r = w && findRack(w, rackId);
          const l = r && r.locations.find((x) => x.id === locationId);
          if (!l) return;
          if (product) l.product = { ...product, locationId };
          else delete l.product;
        });
      },

      setLocked(warehouseId, locked) {
        set((s) => {
          const w = s.warehouses.find((x) => x.id === warehouseId);
          if (w) w.locked = locked;
        });
      },
    })),
    {
      name: 'warehouse-visualizer',
      partialize: (s) => ({ warehouses: s.warehouses, activeWarehouseId: s.activeWarehouseId }),
    },
  ),
);

/** 便捷选择器：当前激活的仓库 */
export function useActiveWarehouse(): Warehouse | null {
  return useWarehouseStore((s) => {
    if (!s.activeWarehouseId) return null;
    return s.warehouses.find((w) => w.id === s.activeWarehouseId) ?? null;
  });
}

export function nextRackName(warehouse: Warehouse): string {
  let max = 0;
  for (const r of warehouse.racks) {
    const m = /^B(\d+)$/.exec(r.name.trim());
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `B${max + 1}`;
}
