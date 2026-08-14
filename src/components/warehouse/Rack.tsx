import { useEffect, useMemo, useRef, useState } from 'react';
import { Group, Rect, Text } from 'react-konva';
import type Konva from 'konva';
import type { Rack } from '../../types';

const MIN_SIZE = 40;
type Dir = 'l' | 'r' | 't' | 'b';

interface RackNodeProps {
  rack: Rack;
  locked: boolean;
  selected: boolean;
  focused?: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onUpdate: (patch: Partial<Pick<Rack, 'x' | 'y' | 'width' | 'height'>>) => void;
}

/**
 * 仓库俯视图中的货架：只表达空间外形（位置/尺寸/名称），
 * 不渲染库位与商品内容——库位/商品在货架主视图（双击进入）中查看与编辑。
 */
export default function RackNode({
  rack,
  locked,
  selected,
  focused = false,
  onSelect,
  onOpen,
  onUpdate,
}: RackNodeProps) {
  const { x, y, width, height, name } = rack;
  const [hovered, setHovered] = useState(false);

  const clamp = (v: number) => Math.max(MIN_SIZE, Math.round(v));

  const handleResize = (dir: Dir, dx: number, dy: number) => {
    let newX = x;
    let newY = y;
    let newW = width;
    let newH = height;
    if (dir === 'l') {
      newW = clamp(width - dx);
      newX = x + (width - newW);
    } else if (dir === 'r') {
      newW = clamp(width + dx);
    } else if (dir === 't') {
      newH = clamp(height - dy);
      newY = y + (height - newH);
    } else if (dir === 'b') {
      newH = clamp(height + dy);
    }
    onUpdate({ x: newX, y: newY, width: newW, height: newH });
  };

  // 名称胶囊：顶部居中，白底圆角，宽度按文字估算并适配货架宽度
  const pillW = Math.min(Math.max(name.length * 13 + 18, 44), Math.max(width - 8, 24));
  const pillH = 24;
  const isActive = selected || focused;

  return (
    <Group
      x={x}
      y={y}
      draggable={!locked}
      onDragEnd={(e) => onUpdate({ x: Math.round(e.target.x()), y: Math.round(e.target.y()) })}
      onClick={() => onSelect()}
      onTap={() => onSelect()}
      onDblClick={(e) => {
        e.cancelBubble = true;
        onOpen();
      }}
      onDblTap={(e) => {
        e.cancelBubble = true;
        onOpen();
      }}
    >
      <Rect
        width={width}
        height={height}
        cornerRadius={8}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: 0, y: height }}
        fillLinearGradientColorStops={
          // 冷轧钢亮面银：顶部高亮 → 亮银 → 中银 → 底部暗银（四段渐变）
          isActive
            ? [0, '#eef4fc', 0.5, '#dde8f5', 1, '#bcccdd']
            : [0, '#fafbfc', 0.45, '#eceef1', 0.75, '#d9dde2', 1, '#c0c5cd']
        }
        stroke={focused ? '#0071e3' : selected ? '#0071e3' : hovered ? '#8f959d' : '#a6acb4'}
        strokeWidth={focused ? 3 : selected ? 2.5 : 1.5}
        shadowColor={
          isActive ? 'rgba(0,113,227,0.32)' : hovered ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.12)'
        }
        shadowBlur={isActive ? 16 : hovered ? 18 : 12}
        shadowOffsetY={isActive ? 4 : 3}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      />
      {/* 金属顶部高光：亮面银的强反光带 */}
      <Rect
        x={2}
        y={2}
        width={Math.max(0, width - 4)}
        height={3}
        cornerRadius={1.5}
        fill="rgba(255,255,255,0.85)"
      />
      {/* 名称胶囊标签 */}
      <Rect
        x={(width - pillW) / 2}
        y={8}
        width={pillW}
        height={pillH}
        cornerRadius={pillH / 2}
        fill="rgba(255,255,255,0.92)"
        stroke={isActive ? 'rgba(0,113,227,0.3)' : '#e9e9ec'}
        strokeWidth={1}
      />
      <Text
        x={(width - pillW) / 2}
        y={8}
        width={pillW}
        height={pillH}
        align="center"
        verticalAlign="middle"
        text={name}
        fontSize={12}
        fontStyle="bold"
        fill={isActive ? '#0a5bd3' : '#3f3f46'}
      />

      {selected && !locked && (
        <>
          <ResizeHandle dir="l" width={width} height={height} onResize={handleResize} />
          <ResizeHandle dir="r" width={width} height={height} onResize={handleResize} />
          <ResizeHandle dir="t" width={width} height={height} onResize={handleResize} />
          <ResizeHandle dir="b" width={width} height={height} onResize={handleResize} />
        </>
      )}
    </Group>
  );
}

interface HandleProps {
  dir: Dir;
  width: number;
  height: number;
  onResize: (dir: Dir, dx: number, dy: number) => void;
}

function ResizeHandle({ dir, width, height, onResize }: HandleProps) {
  const rectRef = useRef<Konva.Rect>(null);
  const draggingRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0 });

  const pos = useMemo(() => {
    switch (dir) {
      case 'l':
        return { x: 0, y: height / 2 };
      case 'r':
        return { x: width, y: height / 2 };
      case 't':
        return { x: width / 2, y: 0 };
      case 'b':
        return { x: width / 2, y: height };
    }
  }, [dir, width, height]);

  // 位置命令式同步：拖动中由 Konva 控制（跳过），其余时间吸附到锚点，
  // 避免 position prop 在拖动态覆盖 Konva 的拖动值
  useEffect(() => {
    if (draggingRef.current) return;
    rectRef.current?.position(pos);
  }, [pos]);

  const syncToAnchor = () => rectRef.current?.position(pos);

  return (
    <Rect
      ref={rectRef}
      width={10}
      height={10}
      offsetX={5}
      offsetY={5}
      fill="#18181b"
      cornerRadius={2}
      draggable
      onDragStart={(e) => {
        draggingRef.current = true;
        startRef.current = { x: e.target.x(), y: e.target.y() };
      }}
      onDragMove={(e) => {
        onResize(dir, e.target.x() - startRef.current.x, e.target.y() - startRef.current.y);
      }}
      onDragEnd={() => {
        draggingRef.current = false;
        syncToAnchor();
      }}
    />
  );
}
