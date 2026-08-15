import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
/** 用户偏好：auto = 跟随系统；light / dark = 手动覆盖 */
export type ThemePref = Theme | 'auto';

const KEY = 'wh-theme-pref';

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark' || v === 'auto') return v;
  } catch {
    /* localStorage 不可用时回退 */
  }
  return 'auto';
}

export function getEffectiveTheme(): Theme {
  const p = readPref();
  return p === 'auto' ? systemTheme() : p;
}

/** 把主题写到 <html> 上（配合 index.css 的 .dark 变量覆盖） */
export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

/** 应用启动时调用一次，保证与首屏内联脚本一致 */
export function initTheme() {
  applyTheme(getEffectiveTheme());
}

/**
 * 主题 Hook：
 * - 默认跟随系统，系统切换时自动跟随；
 * - cycleTheme() 在 自动 → 浅色 → 深色 → 自动 之间循环并持久化。
 */
export function useTheme(): { theme: Theme; pref: ThemePref; cycleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(getEffectiveTheme);
  const [pref, setPref] = useState<ThemePref>(readPref);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // 仅在"自动"模式下监听系统主题变化
  useEffect(() => {
    if (pref !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setTheme(systemTheme());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pref]);

  const cycleTheme = useCallback(() => {
    const next: ThemePref = pref === 'auto' ? 'light' : pref === 'light' ? 'dark' : 'auto';
    setPref(next);
    setTheme(next === 'auto' ? systemTheme() : next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
  }, [pref]);

  return { theme, pref, cycleTheme };
}
