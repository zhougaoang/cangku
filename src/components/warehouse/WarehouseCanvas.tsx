import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Circle, Layer, Rect, Stage, Text } from 'react-konva';
import type Konva from 'konva';
import type { Rack, Warehouse } from '../../types';
import { useWarehouseStore } from '../../store/warehouseStore';
import { useTheme } from '../../theme';
import RackNode from './Rack';

const GRID = 50;
const MIN_SCALE = 0.2;
const MAX_SCALE = 3;

interface ViewportState {
  scale: number;
  x: number;
  y: number;
}

/**
 * 会话级视图缓存（按仓库 id）：
 * 用户手动缩放 / 平移后的视图会被记住，从货架主视图返回地图时直接恢复，
 * 不重新自动缩放，保留用户自己的设置。
 */
const viewportCache = new Map<string, ViewportState>();

function isValidViewport(v: ViewportState | undefined): v is ViewportState {
  return (
    v != null &&
    Number.isFinite(v.scale) &&
    v.scale >= MIN_SCALE &&
    v.scale <= MAX_SCALE &&
    Number.isFinite(v.x) &&
    Number.isFinite(v.y)
  );
}

interface WarehouseCanvasProps {
  warehouse: Warehouse;
  locked: boolean;
  selectedRackId: string | null;
  focusRackId?: string | null;
  onSelectRack: (id: string | null) => void;
  onRackOpen: (id: string) => void;
}

export default function WarehouseCanvas({
  warehouse,
  locked,
  selectedRackId,
  focusRackId = null,
  onSelectRack,
  onRackOpen,
}: WarehouseCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [measured, setMeasured] = useState(false);
  const initializedRef = useRef(false);
  const updateRack = useWarehouseStore((s) => s.updateRack);
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const warehouseId = warehouse.id;

  // 有缓存则恢复用户上次的视图设置（缩放 + 平移）
  const saved = useMemo(() => viewportCache.get(warehouseId), [warehouseId]);
  const viewport = isValidViewport(saved) ? saved : null;
  const [zoom, setZoom] = useState(() => viewport?.scale ?? 1);

  const saveViewport = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    viewportCache.set(warehouseId, { scale: stage.scaleX(), x: stage.x(), y: stage.y() });
  }, [warehouseId]);

  // ── 尺寸测量 ──
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      setSize({ width: el.clientWidth, height: el.clientHeight });
      setMeasured(true);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── 视图操作（缩放 / 适应） ──
  const fitView = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || size.width <= 0 || size.height <= 0) return;
    const scale = Math.min(
      1,
      Math.min((size.width - 64) / warehouse.width, (size.height - 64) / warehouse.height),
    );
    const target = {
      x: (size.width - warehouse.width * scale) / 2,
      y: (size.height - warehouse.height * scale) / 2,
      scaleX: scale,
      scaleY: scale,
    };
    stage.to({ ...target, duration: 0.35 });
    viewportCache.set(warehouseId, { scale, x: target.x, y: target.y });
    setZoom(scale);
  }, [size, warehouse.width, warehouse.height, warehouseId]);

  // 首次测量完成后：有缓存则已通过 props 恢复；无缓存（首次进入）才适应视图一次
  useEffect(() => {
    if (!measured || initializedRef.current) return;
    initializedRef.current = true;
    if (viewport) return;
    fitView();
  }, [measured, fitView, viewport]);

  // 卸载（如进入货架主视图 / 返回仓库列表）前兜底保存一次视图
  useEffect(() => {
    return () => saveViewport();
  }, [saveViewport]);

  const zoomAt = useCallback(
    (cx: number, cy: number, factor: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const oldScale = stage.scaleX();
      const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, oldScale * factor));
      const mousePointTo = {
        x: (cx - stage.x()) / oldScale,
        y: (cy - stage.y()) / oldScale,
      };
      stage.scale({ x: newScale, y: newScale });
      stage.position({
        x: cx - mousePointTo.x * newScale,
        y: cy - mousePointTo.y * newScale,
      });
      stage.batchDraw();
      viewportCache.set(warehouseId, { scale: newScale, x: stage.x(), y: stage.y() });
      setZoom(newScale);
    },
    [warehouseId],
  );

  const zoomBy = useCallback(
    (factor: number) => zoomAt(size.width / 2, size.height / 2, factor),
    [zoomAt, size],
  );

  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const stage = stageRef.current;
      if (!stage) return;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;
      const direction = e.evt.deltaY > 0 ? -1 : 1;
      zoomAt(pointer.x, pointer.y, direction > 0 ? 1.1 : 1 / 1.1);
    },
    [zoomAt],
  );

  // ── 搜索定位：平滑平移到目标货架并缩放到合适比例（PRD 13 节） ──
  useEffect(() => {
    if (!focusRackId) return;
    const rack = warehouse.racks.find((r) => r.id === focusRackId);
    const stage = stageRef.current;
    if (!rack || !stage) return;
    const scale = Math.min(
      MAX_SCALE,
      Math.max(0.5, Math.min((size.width * 0.55) / rack.width, (size.height * 0.55) / rack.height)),
    );
    const cx = rack.x + rack.width / 2;
    const cy = rack.y + rack.height / 2;
    const target = {
      x: size.width / 2 - cx * scale,
      y: size.height / 2 - cy * scale,
      scaleX: scale,
      scaleY: scale,
    };
    stage.to({ ...target, duration: 0.35 });
    viewportCache.set(warehouseId, { scale, x: target.x, y: target.y });
    setZoom(scale);
  }, [focusRackId, warehouse.racks, size, warehouseId]);

  // ── 主题相关颜色 ──
  const gridColor = dark ? 'rgba(148,156,220,0.11)' : 'rgba(99,91,255,0.09)';
  const boundaryFill = dark ? '#151929' : '#ffffff';
  const boundaryStroke = dark ? 'rgba(148,156,220,0.34)' : 'rgba(99,91,255,0.22)';
  const labelFill = dark ? '#68708f' : '#9794b0';

  // 点阵网格（主题变化时才重建）
  const dots = useMemo(() => {
    const list: { x: number; y: number }[] = [];
    for (let x = 0; x <= warehouse.width; x += GRID) {
      for (let y = 0; y <= warehouse.height; y += GRID) {
        list.push({ x, y });
      }
    }
    return list;
  }, [warehouse.width, warehouse.height, dark]);

  const totalLocations = useMemo(
    () => warehouse.racks.reduce((n, r) => n + r.locations.length, 0),
    [warehouse.racks],
  );
  const totalProducts = useMemo(
    () => warehouse.racks.reduce((n, r) => n + r.locations.filter((l) => l.product).length, 0),
    [warehouse.racks],
  );

  // 稳定回调，配合 RackNode 的 memo 减少无谓重绘
  const handleSelect = useCallback((id: string | null) => onSelectRack(id), [onSelectRack]);
  const handleOpen = useCallback((id: string) => onRackOpen(id), [onRackOpen]);
  const handleUpdate = useCallback(
    (rackId: string, patch: Partial<Pick<Rack, 'x' | 'y' | 'width' | 'height'>>) =>
      updateRack(warehouse.id, rackId, patch),
    [updateRack, warehouse.id],
  );

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-canvas-bg">
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        draggable
        scaleX={viewport?.scale ?? 1}
        scaleY={viewport?.scale ?? 1}
        x={viewport?.x ?? 0}
        y={viewport?.y ?? 0}
        onWheel={handleWheel}
        onDragEnd={saveViewport}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={warehouse.width}
            height={warehouse.height}
            cornerRadius={14}
            fill={boundaryFill}
            stroke={boundaryStroke}
            strokeWidth={1.5}
            onClick={() => handleSelect(null)}
          />
          {dots.map((p, i) => (
            <Circle key={i} x={p.x} y={p.y} radius={1.2} fill={gridColor} />
          ))}
          <Text
            x={20}
            y={14}
            text={`${warehouse.name} · ${warehouse.width}×${warehouse.height}`}
            fontSize={12}
            fontStyle="bold"
            fill={labelFill}
          />
          {warehouse.racks.map((rack) => (
            <RackNode
              key={rack.id}
              rack={rack}
              locked={locked}
              selected={rack.id === selectedRackId}
              focused={rack.id === focusRackId}
              onSelect={handleSelect}
              onOpen={handleOpen}
              onUpdate={handleUpdate}
            />
          ))}
        </Layer>
      </Stage>

      {/* 左下：仓库信息 HUD */}
      <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-3 rounded-full border border-edge bg-glass px-4 py-1.5 text-[12px] text-ink-2 shadow-lg shadow-black/5 backdrop-blur-xl">
        <span className="font-semibold text-ink-1">{warehouse.name}</span>
        <span>货架 {warehouse.racks.length}</span>
        <span>库位 {totalLocations}</span>
        <span>商品 {totalProducts}</span>
        {locked && <span className="text-amber-500">🔒 查看</span>}
      </div>

      {/* 右下：浮动缩放控件 */}
      <div className="absolute bottom-4 right-4 flex items-center gap-0.5 rounded-full border border-edge bg-glass p-1 shadow-lg shadow-black/10 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.2)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[16px] text-ink-2 transition-colors hover:bg-edge-soft hover:text-ink-1"
          title="缩小"
        >
          −
        </button>
        <span className="w-12 select-none text-center text-[13px] font-medium tabular-nums text-ink-2">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => zoomBy(1.2)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[16px] text-ink-2 transition-colors hover:bg-edge-soft hover:text-ink-1"
          title="放大"
        >
          ＋
        </button>
        <button
          type="button"
          onClick={fitView}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[15px] text-ink-2 transition-colors hover:bg-edge-soft hover:text-ink-1"
          title="适应视图"
        >
          ⛶
        </button>
      </div>
    </div>
  );
}
