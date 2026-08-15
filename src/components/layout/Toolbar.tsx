import Button from '../common/Button';

interface ToolbarProps {
  locked: boolean;
  onAddRack: () => void;
}

export default function Toolbar({ locked, onAddRack }: ToolbarProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-1.5 px-1 text-[12px] font-semibold uppercase tracking-wider text-ink-3">
        <span>✨</span> 工具栏
      </div>

      <Button
        variant="primary"
        onClick={onAddRack}
        disabled={locked}
        title={locked ? '锁定后不能添加货架' : undefined}
        className="w-full"
      >
        ＋ 添加货架
      </Button>

      <div className="rounded-xl border border-edge bg-raised px-3.5 py-3 text-[13px] leading-relaxed text-ink-2">
        💡 单击选中货架 · 拖动移动 · 拖边调整大小 · <span className="text-ink-1">双击进入货架主视图</span>
      </div>

      {locked && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-3 text-[13px] leading-relaxed text-amber-600 dark:text-amber-400">
          🔒 已锁定，仅可查看与缩放地图
        </div>
      )}
    </div>
  );
}
