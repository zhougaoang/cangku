import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Group, Rect, Text } from 'react-konva';
import type Konva from 'konva';
import type { Rack } from '../../types';
import { useTheme } from '../../theme';

const MIN_SIZE = 40;
type Dir = 'l' | 'r' | 't' | 'b';

interface RackNodeProps {
  rack: Rack;
  locked: boolean;
  selected: boolean;
  focused?: boolean;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onUpdate: (rackId: string, patch: Partial<Pick<Rack, 'x' | 'y' | 'width' | 'height'>>) => void;
}

/**
 * 仓库俯视图中的货架：只表达空间外形（位置/尺寸/名称），
 * 不渲染库位与商品内容——库位/商品在货架主视图（双击进入）中查看与编辑。
 */
function RackNode({
  rack,
  locked,
  selected,
  focused = false,
  onSelect,
  onOpen,
  onUpdate,
}: RackNodeProps) {
  const { x, y, width, height, name, id } = rack;
  const [hovered, setHovered] = useState(false);
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const isActive = selected || focused;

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
    onUpdate(id, { x: newX, y: newY, width: newW, height: newH });
  };

  // 名称胶囊：顶部居中，白底圆角，宽度按文字估算并适配货架宽度
  const pillW = Math.min(Math.max(name.length * 13 + 18, 44), Math.max(width - 8, 24));
  const pillH = 24;

  // ── 主题化视觉 ──
  const fillStops = isActive
    ? dark
      ? [0, '#2b3150', 1, '#222742']
      : [0, '#eef2ff', 1, '#dfe7fe']
    : dark
      ? [0, '#1a1f31', 1, '#151a2a']
      : [0, '#ffffff', 1, '#f6f5fb'];
  const stroke = isActive
    ? '#818cf8'
    : hovered
      ? dark
        ? '#4b5375'
        : '#b9b6d8'
      : dark
        ? '#2b3249'
        : '#e7e5f1';
  const strokeWidth = focused ? 3 : selected ? 2.5 : 1.5;
  const shadowColor = isActive
    ? 'rgba(99,91,255,0.45)'
    : hovered
      ? dark
        ? 'rgba(0,0,0,0.55)'
        : 'rgba(30,28,60,0.16)'
      : dark
        ? 'rgba(0,0,0,0.40)'
        : 'rgba(30,28,60,0.10)';
  const shadowBlur = isActive ? 18 : hovered ? 16 : 10;
  const pillFill = dark ? 'rgba(32,38,60,0.92)' : 'rgba(255,255,255,0.94)';
  const pillStroke = isActive ? 'rgba(129,140,248,0.55)' : dark ? '#343c5c' : '#eae8f5';
  const pillText = isActive ? (dark ? '#c7d2fe' : '#4f46e5') : dark ? '#c4cae2' : '#5a5774';
  const handleFill = dark ? '#aab2d6' : '#1f1d38';

  return (
    <Group
      x={x}
      y={y}
      draggable={!locked}
      onDragEnd={(e) => onUpdate(id, { x: Math.round(e.target.x()), y: Math.round(e.target.y()) })}
      onClick={() => onSelect(id)}
      onTap={() => onSelect(id)}
      onDblClick={(e) => {
        e.cancelBubble = true;
        onOpen(id);
      }}
      onDblTap={(e) => {
        e.cancelBubble = true;
        onOpen(id);
      }}
    >
      <Rect
        width={width}
        height={height}
        cornerRadius={10}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: 0, y: height }}
        fillLinearGradientColorStops={fillStops}
        stroke={stroke}
        strokeWidth={strokeWidth}
        shadowColor={shadowColor}
        shadowBlur={shadowBlur}
        shadowOffsetY={isActive ? 4 : 3}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      />
      {/* 名称胶囊标签 */}
      <Rect
        x={(width - pillW) / 2}
        y={8}
        width={pillW}
        height={pillH}
        cornerRadius={pillH / 2}
        fill={pillFill}
        stroke={pillStroke}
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
        fill={pillText}
      />

      {selected && !locked && (
        <>
          <ResizeHandle dir="l" width={width} height={height} fill={handleFill} onResize={handleResize} />
          <ResizeHandle dir="r" width={width} height={height} fill={handleFill} onResize={handleResize} />
          <ResizeHandle dir="t" width={width} height={height} fill={handleFill} onResize={handleResize} />
          <ResizeHandle dir="b" width={width} height={height} fill={handleFill} onResize={handleResize} />
        </>
      )}
    </Group>
  );
}

export default memo(RackNode);

interface HandleProps {
  dir: Dir;
  width: number;
  height: number;
  fill: string;
  onResize: (dir: Dir, dx: number, dy: number) => void;
}

function ResizeHandle({ dir, width, height, fill, onResize }: HandleProps) {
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
      fill={fill}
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
