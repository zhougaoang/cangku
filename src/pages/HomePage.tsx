import { useState } from 'react';
import { useWarehouseStore } from '../store/warehouseStore';
import Button from '../components/common/Button';
import BrandMark from '../components/common/BrandMark';

const ICON_GRADIENTS = [
  'from-brand-500 to-violet-500',
  'from-violet-500 to-fuchsia-500',
  'from-sky-500 to-brand-500',
  'from-fuchsia-500 to-rose-400',
  'from-emerald-500 to-teal-400',
];

export default function HomePage() {
  const warehouses = useWarehouseStore((s) => s.warehouses);
  const createWarehouse = useWarehouseStore((s) => s.createWarehouse);
  const deleteWarehouse = useWarehouseStore((s) => s.deleteWarehouse);
  const setActiveWarehouse = useWarehouseStore((s) => s.setActiveWarehouse);
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (!name.trim()) return;
    createWarehouse(name);
    setName('');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-surface p-8 text-ink-1">
      {/* 背景渐变光斑 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-brand-400/25 blur-3xl" />
        <div className="absolute -bottom-32 right-1/5 h-96 w-96 rounded-full bg-violet-400/25 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-300/15 blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl">
        <div className="mb-10 text-center">
          <BrandMark className="mx-auto mb-5 h-20 w-20 rounded-[28px] text-4xl" />
          <h1 className="text-[30px] font-bold tracking-tight text-ink-1">
            仓库空间<span className="text-gradient">可视化</span>编辑器
          </h1>
          <p className="mt-2 text-[15px] text-ink-2">
            把现实中的仓库结构数字化，创建你的第一个仓库
          </p>
        </div>

        <div className="rounded-3xl border border-edge bg-raised p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
          <div className="flex gap-2.5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="仓库名称，如：一号仓库"
              className="flex-1 rounded-xl border border-edge bg-raised px-4 py-2.5 text-[15px] text-ink-1 shadow-sm outline-none transition-colors placeholder:text-ink-3 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/20"
            />
            <Button variant="primary" onClick={handleCreate} disabled={!name.trim()}>
              ＋ 创建仓库
            </Button>
          </div>

          <div className="mt-7">
            <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-ink-3">
              我的仓库
            </h2>
            {warehouses.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-edge py-10 text-center text-[15px] text-ink-3">
                还没有仓库，输入名称创建一个吧
              </p>
            ) : (
              <ul className="space-y-2.5">
                {warehouses.map((w, i) => (
                  <li
                    key={w.id}
                    className="group flex items-center justify-between rounded-2xl border border-edge bg-raised px-5 py-4 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-500/10 dark:hover:border-brand-500/40"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-xl shadow-md ${ICON_GRADIENTS[i % ICON_GRADIENTS.length]}`}
                      >
                        📦
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-semibold text-ink-1">
                            {w.name}
                          </span>
                          {w.locked && (
                            <span className="shrink-0 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[12px] font-medium text-amber-600 dark:text-amber-400">
                              🔒 已锁定
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-[13px] text-ink-3">{w.racks.length} 个货架</div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => deleteWarehouse(w.id)}
                        className="rounded-full px-3 py-1.5 text-[13px] text-ink-3 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                        title="删除仓库"
                      >
                        删除
                      </button>
                      <Button onClick={() => setActiveWarehouse(w.id)}>进入 →</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-[13px] text-ink-3">
          数据保存在浏览器 LocalStorage 中，刷新不会丢失
        </p>
      </div>
    </div>
  );
}
