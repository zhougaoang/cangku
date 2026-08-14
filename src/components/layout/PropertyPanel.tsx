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

export default function PropertyPanel({
  rack,
  locked,
  onPatch,
  onEditStructure,
  onDelete,
}: PropertyPanelProps) {
  const hasStructure = rack.levels > 0 && rack.columns > 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
        属性面板
      </div>

      <Field
        label="货架名称"
        value={rack.name}
        disabled={locked}
        onChange={(e) => onPatch({ name: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-3">
        <Field label="X" type="number" value={rack.x} disabled={locked} onChange={(e) => onPatch({ x: Number(e.target.value) })} />
        <Field label="Y" type="number" value={rack.y} disabled={locked} onChange={(e) => onPatch({ y: Number(e.target.value) })} />
        <Field label="宽度" type="number" value={rack.width} disabled={locked} onChange={(e) => onPatch({ width: Number(e.target.value) })} />
        <Field label="高度" type="number" value={rack.height} disabled={locked} onChange={(e) => onPatch({ height: Number(e.target.value) })} />
      </div>

      <div className="rounded-xl bg-zinc-50 px-4 py-3 text-[15px] text-zinc-600">
        {hasStructure ? (
          <>
            <span className="font-medium text-zinc-800">
              {rack.levels} 层 × {rack.columns} 库位
            </span>
            <span className="ml-2 text-[13px] text-zinc-400">{rack.locations.length} 个库位</span>
          </>
        ) : (
          <span className="text-[13px] text-zinc-400">尚未生成库位结构</span>
        )}
      </div>

      {!locked && (
        <div className="flex flex-col gap-2.5">
          <Button variant="primary" onClick={onEditStructure}>
            编辑库位结构
          </Button>
          <Button variant="danger" onClick={onDelete}>
            删除货架
          </Button>
        </div>
      )}
    </div>
  );
}
