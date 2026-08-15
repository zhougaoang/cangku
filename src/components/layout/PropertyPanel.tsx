import type { ReactNode } from 'react';
import type { Rack } from '../../types';
import Button from '../common/Button';
import Field from '../common/Field';

interface PropertyPanelProps {
  rack: Rack;
  locked: boolean;
  onPatch: (patch: Partial<Pick<Rack, 'name' | 'x' | 'y' | 'width' | 'height'>>) => void;
  onEditStructure: () => void;
  onDelete: () => void;
}

function SectionTitle({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-ink-3">
      <span>{icon}</span> {children}
    </div>
  );
}

export default function PropertyPanel({
  rack,
  locked,
  onPatch,
  onEditStructure,
  onDelete,
}: PropertyPanelProps) {
  const hasStructure = rack.levels > 0 && rack.columns > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-brand-500 to-violet-500 text-[15px] shadow-md shadow-brand-500/25">
          📦
        </div>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold text-ink-1">{rack.name}</div>
          <div className="text-[12px] text-ink-3">货架属性</div>
        </div>
      </div>

      <section>
        <SectionTitle icon="🏷️">基本信息</SectionTitle>
        <Field
          label="货架名称"
          value={rack.name}
          disabled={locked}
          onChange={(e) => onPatch({ name: e.target.value })}
        />
      </section>

      <section>
        <SectionTitle icon="📐">位置与尺寸</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="X" type="number" value={rack.x} disabled={locked} onChange={(e) => onPatch({ x: Number(e.target.value) })} />
          <Field label="Y" type="number" value={rack.y} disabled={locked} onChange={(e) => onPatch({ y: Number(e.target.value) })} />
          <Field label="宽度" type="number" value={rack.width} disabled={locked} onChange={(e) => onPatch({ width: Number(e.target.value) })} />
          <Field label="高度" type="number" value={rack.height} disabled={locked} onChange={(e) => onPatch({ height: Number(e.target.value) })} />
        </div>
      </section>

      <section>
        <SectionTitle icon="🗄️">库位结构</SectionTitle>
        <div className="rounded-xl border border-edge bg-raised-2 px-4 py-3 text-[15px] text-ink-2">
          {hasStructure ? (
            <>
              <span className="font-semibold text-ink-1">
                {rack.levels} 层 × {rack.columns} 列
              </span>
              <span className="ml-2 text-[13px] text-ink-3">{rack.locations.length} 个库位</span>
            </>
          ) : (
            <span className="text-[13px] text-ink-3">尚未生成库位结构</span>
          )}
        </div>
      </section>

      {!locked && (
        <div className="flex flex-col gap-2.5">
          <Button variant="primary" onClick={onEditStructure} className="w-full">
            编辑库位结构
          </Button>
          <Button variant="danger" onClick={onDelete} className="w-full">
            删除货架
          </Button>
        </div>
      )}
    </div>
  );
}
