import type { ReactNode } from 'react';

interface AppShellProps {
  topbarLeft: ReactNode;
  topbarRight?: ReactNode;
  search?: ReactNode;
  toolbar?: ReactNode;
  main: ReactNode;
  sidebar?: ReactNode;
}

/** 编辑器整体布局：顶栏（左/搜索/右）+ 左工具栏 + 主画布 + 右属性面板（PRD 第 14 节） */
export default function AppShell({
  topbarLeft,
  topbarRight,
  search,
  toolbar,
  main,
  sidebar,
}: AppShellProps) {
  return (
    <div className="flex h-screen flex-col bg-surface">
      <header className="relative z-10 grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 border-b border-zinc-200/70 bg-white/80 px-5 backdrop-blur-md">
        <div className="flex min-w-0 items-center">{topbarLeft}</div>
        {search && <div className="w-[30rem] max-w-[45vw]">{search}</div>}
        <div className="flex min-w-0 items-center justify-end">{topbarRight}</div>
      </header>
      <div className="flex min-h-0 flex-1">
        {toolbar && (
          <aside className="w-52 shrink-0 border-r border-zinc-200/70 bg-white/60 p-4 backdrop-blur-sm">
            {toolbar}
          </aside>
        )}
        <main className="min-w-0 flex-1 p-3">{main}</main>
        {sidebar && (
          <aside className="w-80 shrink-0 border-l border-zinc-200/70 bg-white/60 p-5 backdrop-blur-sm">
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
}
