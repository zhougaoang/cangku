import type { ReactNode } from 'react';

interface AppShellProps {
  topbarLeft: ReactNode;
  topbarRight?: ReactNode;
  search?: ReactNode;
  toolbar?: ReactNode;
  main: ReactNode;
  sidebar?: ReactNode;
}

/** 编辑器整体布局：玻璃顶栏 + 左工具栏 + 圆角画布卡片 + 右属性面板（PRD 第 14 节） */
export default function AppShell({
  topbarLeft,
  topbarRight,
  search,
  toolbar,
  main,
  sidebar,
}: AppShellProps) {
  return (
    <div className="flex h-screen flex-col bg-surface text-ink-1">
      <header className="relative z-10 grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 border-b border-edge bg-glass px-5 backdrop-blur-xl">
        <div className="flex min-w-0 items-center">{topbarLeft}</div>
        {search && <div className="w-[30rem] max-w-[45vw]">{search}</div>}
        <div className="flex min-w-0 items-center justify-end gap-2">{topbarRight}</div>
      </header>
      <div className="flex min-h-0 flex-1">
        {toolbar && (
          <aside className="w-56 shrink-0 overflow-y-auto border-r border-edge bg-glass/60 p-4 backdrop-blur-xl">
            {toolbar}
          </aside>
        )}
        <main className="min-w-0 flex-1 p-3">
          <div className="h-full overflow-hidden rounded-2xl border border-edge bg-canvas-bg shadow-sm">
            {main}
          </div>
        </main>
        {sidebar && (
          <aside className="w-80 shrink-0 overflow-y-auto border-l border-edge bg-glass/60 p-5 backdrop-blur-xl">
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
}
