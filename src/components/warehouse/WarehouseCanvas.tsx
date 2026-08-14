import { useCallback, useEffect, useRef, useState } from 'react';
import { Layer, Line, Rect, Stage } from 'react-konva';
import type Konva from 'konva';
import type { Warehouse } from '../../types';
import { useWarehouseStore } from '../../store/warehouseStore';
import RackNode from './Rack';

const GRID = 50;
const MIN_SCALE = 0.2;
const MAX_SCALE = 3;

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
  const updateRack = useWarehouseStore((s) => s.updateRack);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, oldScale * (direction > 0 ? 1.1 : 0.9)));
    stage.scale({ x: newScale, y: newScale });
    stage.position({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
    stage.batchDraw();
  }, []);

  // 搜索定位：平滑平移到目标货架并缩放到合适比例（PRD 13 节）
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
    stage.to({
      x: size.width / 2 - cx * scale,
      y: size.height / 2 - cy * scale,
      scaleX: scale,
      scaleY: scale,
      duration: 0.35,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRackId]);

  const vLines: number[] = [];
  for (let x = 0; x <= warehouse.width; x += GRID) vLines.push(x);
  const hLines: number[] = [];
  for (let y = 0; y <= warehouse.height; y += GRID) hLines.push(y);

  return (
    <div ref={containerRef} className="h-full w-full overflow-hidden bg-zinc-100">
      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        draggable
        onWheel={handleWheel}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={warehouse.width}
            height={warehouse.height}
            fill="#fafafa"
            stroke="#e4e4e7"
            onClick={() => onSelectRack(null)}
          />
          {vLines.map((vx) => (
            <Line key={`v${vx}`} points={[vx, 0, vx, warehouse.height]} stroke="#f0f0f2" strokeWidth={1} />
          ))}
          {hLines.map((hy) => (
            <Line key={`h${hy}`} points={[0, hy, warehouse.width, hy]} stroke="#f0f0f2" strokeWidth={1} />
          ))}
          {warehouse.racks.map((rack) => (
            <RackNode
              key={rack.id}
              rack={rack}
              locked={locked}
              selected={rack.id === selectedRackId}
              focused={rack.id === focusRackId}
              onSelect={() => onSelectRack(rack.id)}
              onOpen={() => onRackOpen(rack.id)}
              onUpdate={(patch) => updateRack(warehouse.id, rack.id, patch)}
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
