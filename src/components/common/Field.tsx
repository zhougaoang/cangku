import type { InputHTMLAttributes, ReactNode } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
}

export default function Field({ label, hint, ...rest }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-ink-2">{label}</span>
      <input
        className="w-full rounded-xl border border-edge bg-raised px-3.5 py-2 text-[15px] text-ink-1 shadow-sm outline-none transition-colors placeholder:text-ink-3 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/20"
        {...rest}
      />
      {hint && <span className="mt-1.5 block text-[13px] text-ink-3">{hint}</span>}
    </label>
  );
}
