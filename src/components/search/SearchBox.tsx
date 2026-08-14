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
      <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-100/70 px-4 py-1 transition-colors focus-within:border-accent focus-within:bg-white focus-within:ring-2 focus-within:ring-accent/15">
        <span className="text-[15px] text-zinc-400">🔍</span>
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
          className="w-full bg-transparent py-2 text-[15px] text-zinc-800 outline-none placeholder:text-zinc-400"
        />
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-72 overflow-auto rounded-lg border border-zinc-200 bg-white shadow-lg">
          {query.trim() === '' ? (
            <div className="px-3 py-3 text-xs text-zinc-400">输入商品名称或备注搜索</div>
          ) : hits.length === 0 ? (
            <div className="px-3 py-3 text-xs text-zinc-400">未找到匹配商品</div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.product.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(hit.rack.id);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-zinc-50"
              >
                {hit.product.image ? (
                  <img
                    src={hit.product.image}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-zinc-100 text-sm text-zinc-300">
                    📦
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-zinc-800">
                    {hit.product.name}
                  </div>
                  <div className="truncate text-xs text-zinc-400">
                    {warehouse.name} / {hit.rack.name} / {hit.location.name}
                  </div>
                </div>
                {hit.product.price != null && (
                  <span className="shrink-0 text-sm font-medium text-amber-600">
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
