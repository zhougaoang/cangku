import { useMemo, useState } from 'react';
import type { Warehouse } from '../../types';
import { searchWarehouse } from '../../utils/search';

interface SearchBoxProps {
  warehouse: Warehouse;
  onLocate: (rackId: string) => void;
}

/** 顶栏商品搜索框：输入即时匹配，点击结果定位到货架（PRD 第 13 节） */
export default function SearchBox({ warehouse, onLocate }: SearchBoxProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const hits = useMemo(() => searchWarehouse(warehouse, query), [warehouse, query]);

  const handleSelect = (rackId: string) => {
    onLocate(rackId);
    setOpen(false);
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 rounded-full border border-edge bg-glass px-4 py-1 backdrop-blur-xl transition-colors focus-within:border-brand-400 focus-within:bg-raised focus-within:ring-2 focus-within:ring-brand-500/20">
        <span className="text-[15px] text-ink-3">🔍</span>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setQuery('');
              setOpen(false);
            }
          }}
          placeholder="搜索商品"
          className="w-full bg-transparent py-2 text-[15px] text-ink-1 outline-none placeholder:text-ink-3"
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-72 overflow-auto rounded-xl border border-edge bg-raised shadow-2xl shadow-black/10">
          {query.trim() === '' ? (
            <div className="px-3 py-3 text-xs text-ink-3">输入商品名称或备注搜索</div>
          ) : hits.length === 0 ? (
            <div className="px-3 py-3 text-xs text-ink-3">未找到匹配商品</div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.product.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(hit.rack.id);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-brand-50 dark:hover:bg-brand-500/10"
              >
                {hit.product.image ? (
                  <img
                    src={hit.product.image}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-raised-2 text-sm text-ink-3">
                    📦
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink-1">
                    {hit.product.name}
                  </div>
                  <div className="truncate text-xs text-ink-3">
                    {warehouse.name} / {hit.rack.name} / {hit.location.name}
                  </div>
                </div>
                {hit.product.price != null && (
                  <span className="shrink-0 text-sm font-medium text-amber-600 dark:text-amber-400">
                    ¥{hit.product.price}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
