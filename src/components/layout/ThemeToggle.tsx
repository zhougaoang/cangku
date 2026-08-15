import { useTheme } from '../../theme';

/** 主题切换：自动（跟随系统）→ 浅色 → 深色 循环 */
export default function ThemeToggle() {
  const { theme, pref, cycleTheme } = useTheme();

  const label =
    pref === 'auto' ? `跟随系统（当前${theme === 'dark' ? '深色' : '浅色'}）` : pref === 'dark' ? '深色主题' : '浅色主题';
  const icon = pref === 'auto' ? '🌓' : pref === 'dark' ? '🌙' : '☀️';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`${label} · 点击切换（自动 → 浅色 → 深色）`}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-edge bg-glass text-[15px] text-ink-2 transition-all hover:border-brand-300 hover:text-ink-1 active:scale-90 dark:hover:border-brand-500/40"
    >
      {icon}
    </button>
  );
}
