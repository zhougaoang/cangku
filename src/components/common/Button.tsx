import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

const styles: Record<Variant, string> = {
  primary:
    'bg-linear-to-r from-brand-500 to-violet-500 text-white shadow-lg shadow-brand-500/25 hover:from-brand-600 hover:to-violet-600 hover:shadow-brand-500/35',
  secondary:
    'border border-edge bg-raised text-ink-1 shadow-sm hover:bg-raised-2 hover:border-brand-300 dark:hover:border-brand-500/40',
  danger:
    'border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400',
  ghost: 'text-ink-2 hover:bg-edge-soft hover:text-ink-1',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export default function Button({
  variant = 'secondary',
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-medium transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    />
  );
}
