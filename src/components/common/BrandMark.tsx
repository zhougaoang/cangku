interface BrandMarkProps {
  className?: string;
}

/** 品牌 Logo 标记：靛紫渐变圆角方块 + 仓库 emoji */
export default function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center bg-linear-to-br from-brand-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-brand-500/30 ${className}`}
    >
      🏭
    </div>
  );
}
