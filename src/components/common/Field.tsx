import type { InputHTMLAttributes, ReactNode } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: ReactNode;
}

export default function Field({ label, hint, ...rest }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-zinc-500">{label}</span>
      <input
        className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-[15px] text-zinc-800 shadow-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
        {...rest}
      />
      {hint && <span className="mt-1.5 block text-[13px] text-zinc-400">{hint}</span>}
    </label>
  );
}
