import Button from '../common/Button';

interface ToolbarProps {
  locked: boolean;
  onAddRack: () => void;
}

export default function Toolbar({ locked, onAddRack }: ToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="px-1 text-[12px] font-semibold uppercase tracking-wider text-zinc-400">
        工具栏
      </div>
      <Button variant="secondary" onClick={onAddRack} disabled={locked} title={locked ? '锁定后不能添加货架' : undefined}>
        ＋ 添加货架
      </Button>
      {locked && (
        <p className="mt-2 px-1 text-[13px] leading-relaxed text-zinc-400">
          🔒 已锁定，仅可查看与缩放地图
        </p>
      )}
    </div>
  );
}
