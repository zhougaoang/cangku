import { useState } from 'react';
import { useWarehouseStore } from '../store/warehouseStore';
import Button from '../components/common/Button';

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
    <div className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="w-full max-w-xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] bg-white text-4xl shadow-lg shadow-zinc-200/60">
            🏭
          </div>
          <h1 className="text-[28px] font-semibold tracking-tight text-zinc-900">
            仓库空间可视化编辑器
          </h1>
          <p className="mt-2 text-[15px] text-zinc-500">
            把现实中的仓库结构数字化，创建你的第一个仓库
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm">
          <div className="flex gap-2.5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="仓库名称，如：一号仓库"
              className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-[15px] outline-none transition-colors placeholder:text-zinc-400 focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
            <Button variant="primary" onClick={handleCreate} disabled={!name.trim()}>
              ＋ 创建仓库
            </Button>
          </div>

          <div className="mt-7">
            <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-zinc-400">
              我的仓库
            </h2>
            {warehouses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-200 py-10 text-center text-[15px] text-zinc-400">
                还没有仓库，输入名称创建一个吧
              </p>
            ) : (
              <ul className="space-y-2.5">
                {warehouses.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-5 py-4 transition-shadow hover:shadow-md"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="truncate text-[15px] font-medium text-zinc-800">
                          {w.name}
                        </span>
                        {w.locked && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[13px] text-amber-600">
                            🔒 已锁定
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[13px] text-zinc-400">{w.racks.length} 个货架</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => deleteWarehouse(w.id)}
                        className="rounded-full px-3 py-1.5 text-[13px] text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-500"
                        title="删除仓库"
                      >
                        删除
                      </button>
                      <Button onClick={() => setActiveWarehouse(w.id)}>进入</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-[13px] text-zinc-400">
          数据保存在浏览器 LocalStorage 中，刷新不会丢失
        </p>
      </div>
    </div>
  );
}
