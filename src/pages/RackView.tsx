import { useState } from 'react';
import { useWarehouseStore } from '../store/warehouseStore';
import RackEditor from '../components/editor/RackEditor';
import LocationEditor from '../components/editor/LocationEditor';
import ThemeToggle from '../components/layout/ThemeToggle';
import BrandMark from '../components/common/BrandMark';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';

interface RackViewProps {
  warehouseId: string;
  rackId: string;
  onBack: () => void;
}

/**
 * 货架主视图（PRD 第 6 节）：像站在货架前一样编辑库位与商品。
 * 网格方向：第 1 层在最底部，最上层显示在顶部。
 */
export default function RackView({ warehouseId, rackId, onBack }: RackViewProps) {
  const warehouse = useWarehouseStore(
    (s) => s.warehouses.find((w) => w.id === warehouseId) ?? null,
  );
  const setLocked = useWarehouseStore((s) => s.setLocked);
  const setRackStructure = useWarehouseStore((s) => s.setRackStructure);
  const setProduct = useWarehouseStore((s) => s.setProduct);

  const rack = warehouse?.racks.find((r) => r.id === rackId) ?? null;
  const [structureOpen, setStructureOpen] = useState(false);
  const [locationTargetId, setLocationTargetId] = useState<string | null>(null);
  const [confirmUnlock, setConfirmUnlock] = useState(false);

  if (!warehouse || !rack) return null;
  const locked = warehouse.locked;
  const hasStructure = rack.levels > 0 && rack.columns > 0;
  const targetLocation = rack.locations.find((l) => l.id === locationTargetId) ?? null;

  // 顶部为高层：row 从 levels 到 1 自上而下排列
  const rows = Array.from({ length: rack.levels }, (_, i) => rack.levels - i);
  const cols = Array.from({ length: rack.columns }, (_, i) => i + 1);

  return (
    <div className="flex h-screen flex-col bg-surface text-ink-1">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-edge bg-glass px-5 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <BrandMark className="h-8 w-8 rounded-lg text-base" />
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-2.5 py-1.5 text-[15px] text-ink-3 transition-colors hover:bg-edge-soft hover:text-ink-1"
            title="返回仓库地图"
          >
            ← 返回地图
          </button>
          <span className="text-[15px] font-semibold text-ink-1">{rack.name}</span>
          <span
            className={`rounded-full px-3 py-1 text-[13px] font-medium ${
              locked
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {locked ? '🔒 查看模式' : '✏️ 编辑模式'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!locked && (
            <Button onClick={() => setStructureOpen(true)}>编辑库位结构</Button>
          )}
          {locked ? (
            <Button onClick={() => setConfirmUnlock(true)}>🔓 解锁编辑</Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                setLocked(warehouse.id, true);
                setLocationTargetId(null);
              }}
            >
              🔒 锁定仓库
            </Button>
          )}
        </div>
      </header>

      <main className="flex min-h-0 flex-1 items-stretch justify-center p-6">
        {hasStructure ? (
          <div className="flex w-full max-w-4xl flex-col">
            <div className="mb-3 flex items-center justify-between text-[13px] text-ink-3">
              <span>
                <span className="font-semibold text-ink-2">
                  {rack.levels} 层 × {rack.columns} 列
                </span>{' '}
                · {rack.locations.length} 个库位
              </span>
              <span>双击地图中的货架可打开本视图 · 点击库位{locked ? '查看商品' : '上架商品'}</span>
            </div>
            <div className="min-h-0 flex-1 overflow-auto rounded-2xl border border-edge bg-raised p-4 shadow-sm">
              <div className="flex h-full min-h-[320px] flex-col gap-2">
                {rows.map((row) => (
                  <div
                    key={row}
                    className="grid flex-1 gap-2"
                    style={{ gridTemplateColumns: `repeat(${rack.columns}, minmax(0, 1fr))` }}
                  >
                    {cols.map((col) => {
                      const loc = rack.locations.find(
                        (l) => l.row === row && l.column === col,
                      );
                      if (!loc) return null;
                      const hasProduct = !!loc.product;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setLocationTargetId(loc.id)}
                          className={`flex min-h-16 flex-col items-stretch justify-between overflow-hidden rounded-xl border p-1.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                            hasProduct
                              ? 'border-amber-400/50 bg-amber-500/10 hover:border-amber-400 dark:border-amber-500/30'
                              : 'border-edge bg-raised-2 hover:border-brand-300 dark:hover:border-brand-500/40'
                          }`}
                        >
                          <span className="text-[11px] leading-none text-ink-3">{loc.name}</span>
                          {loc.product && (
                            <>
                              {loc.product.image && (
                                <img
                                  src={loc.product.image}
                                  alt={loc.product.name}
                                  className="mt-1 h-12 w-full rounded object-cover"
                                />
                              )}
                              <span className="mt-1 truncate text-[13px] font-medium text-ink-1">
                                {loc.product.name}
                              </span>
                              {loc.product.price != null && (
                                <span className="text-[13px] font-semibold text-amber-600 dark:text-amber-400">
                                  ¥{loc.product.price}
                                </span>
                              )}
                            </>
                          )}
                          {!hasProduct && (
                            <span className="mt-1 pb-1 text-center text-lg text-ink-3">＋</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-edge bg-raised p-10 text-center shadow-sm">
            <div className="text-3xl">🗄️</div>
            <p className="text-[15px] text-ink-2">
              货架 <span className="font-semibold text-ink-1">{rack.name}</span> 尚未生成库位结构
            </p>
            {!locked && (
              <Button variant="primary" onClick={() => setStructureOpen(true)}>
                设置层数与库位
              </Button>
            )}
          </div>
        )}
      </main>

      {structureOpen && (
        <RackEditor
          rack={rack}
          onClose={() => setStructureOpen(false)}
          onApply={(levels, columns) =>
            setRackStructure(warehouse.id, rack.id, levels, columns)
          }
        />
      )}

      {targetLocation && (
        <LocationEditor
          location={targetLocation}
          locked={locked}
          onSave={(product) => setProduct(warehouse.id, rack.id, targetLocation.id, product)}
          onClear={() => setProduct(warehouse.id, rack.id, targetLocation.id, null)}
          onClose={() => setLocationTargetId(null)}
        />
      )}

      {confirmUnlock && (
        <Modal
          title="解锁编辑"
          onClose={() => setConfirmUnlock(false)}
          footer={
            <>
              <Button onClick={() => setConfirmUnlock(false)}>取消</Button>
              <Button
                variant="primary"
                onClick={() => {
                  setLocked(warehouse.id, false);
                  setConfirmUnlock(false);
                }}
              >
                确认解锁
              </Button>
            </>
          }
        >
          <p className="text-sm leading-relaxed text-ink-2">
            解锁后仓库将进入编辑模式，可以修改货架、库位与商品信息。确认解锁？
          </p>
        </Modal>
      )}
    </div>
  );
}
