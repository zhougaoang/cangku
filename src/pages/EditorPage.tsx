import { useMemo, useState } from 'react';
import AppShell from '../components/layout/AppShell';
import Toolbar from '../components/layout/Toolbar';
import PropertyPanel from '../components/layout/PropertyPanel';
import ThemeToggle from '../components/layout/ThemeToggle';
import BrandMark from '../components/common/BrandMark';
import WarehouseCanvas from '../components/warehouse/WarehouseCanvas';
import RackView from './RackView';
import RackEditor from '../components/editor/RackEditor';
import SearchBox from '../components/search/SearchBox';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import { nextRackName, useActiveWarehouse, useWarehouseStore } from '../store/warehouseStore';

export default function EditorPage() {
  const warehouse = useActiveWarehouse();
  const setActiveWarehouse = useWarehouseStore((s) => s.setActiveWarehouse);
  const setLocked = useWarehouseStore((s) => s.setLocked);
  const addRack = useWarehouseStore((s) => s.addRack);
  const removeRack = useWarehouseStore((s) => s.removeRack);
  const updateRack = useWarehouseStore((s) => s.updateRack);
  const setRackStructure = useWarehouseStore((s) => s.setRackStructure);

  const [selectedRackId, setSelectedRackId] = useState<string | null>(null);
  const [focusRackId, setFocusRackId] = useState<string | null>(null);
  const [rackViewId, setRackViewId] = useState<string | null>(null);
  const [structureRackId, setStructureRackId] = useState<string | null>(null);
  const [confirmUnlock, setConfirmUnlock] = useState(false);

  const selectedRack = useMemo(
    () => warehouse?.racks.find((r) => r.id === selectedRackId) ?? null,
    [warehouse?.racks, selectedRackId],
  );
  const structureRack = useMemo(
    () => warehouse?.racks.find((r) => r.id === structureRackId) ?? null,
    [warehouse?.racks, structureRackId],
  );

  if (!warehouse) return null;
  const locked = warehouse.locked;

  // 双击货架 → 整页货架主视图
  if (rackViewId) {
    return (
      <RackView
        warehouseId={warehouse.id}
        rackId={rackViewId}
        onBack={() => {
          setRackViewId(null);
          setFocusRackId(null);
        }}
      />
    );
  }

  const handleAddRack = () => {
    if (locked) return;
    const name = nextRackName(warehouse);
    const n = warehouse.racks.length;
    const id = addRack(warehouse.id, {
      name,
      x: 150 + n * 40,
      y: 150 + n * 30,
      width: 220,
      height: 90,
      rotation: 0,
      levels: 0,
      columns: 0,
    });
    setSelectedRackId(id);
  };

  const handleLock = () => {
    setLocked(warehouse.id, true);
    setSelectedRackId(null);
  };

  const handleDeleteRack = () => {
    if (!selectedRack) return;
    if (!window.confirm(`删除货架 ${selectedRack.name}？其库位与商品数据将一并删除。`)) return;
    removeRack(warehouse.id, selectedRack.id);
    setSelectedRackId(null);
  };

  // 搜索定位到目标货架（保持高亮，直到用户在地图上选择其他货架）
  const handleLocate = (rackId: string) => setFocusRackId(rackId);

  return (
    <>
      <AppShell
        topbarLeft={
          <div className="flex items-center gap-3">
            <BrandMark className="h-9 w-9 rounded-xl text-lg" />
            <button
              type="button"
              onClick={() => setActiveWarehouse(null)}
              className="rounded-full px-2.5 py-1.5 text-[15px] text-ink-3 transition-colors hover:bg-edge-soft hover:text-ink-1"
              title="返回仓库列表"
            >
              ←
            </button>
            <span className="text-[15px] font-semibold text-ink-1">{warehouse.name}</span>
            <span
              className={`rounded-full px-3 py-1 text-[13px] font-medium ${
                locked
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {locked ? '🔒 查看模式' : '✏️ 编辑模式'}
            </span>
          </div>
        }
        topbarRight={
          <>
            <ThemeToggle />
            {locked ? (
              <Button onClick={() => setConfirmUnlock(true)}>🔓 解锁编辑</Button>
            ) : (
              <Button variant="primary" onClick={handleLock}>
                🔒 锁定仓库
              </Button>
            )}
          </>
        }
        search={<SearchBox warehouse={warehouse} onLocate={handleLocate} />}
        toolbar={<Toolbar locked={locked} onAddRack={handleAddRack} />}
        main={
          <WarehouseCanvas
            warehouse={warehouse}
            locked={locked}
            selectedRackId={selectedRackId}
            focusRackId={focusRackId}
            onSelectRack={(id) => {
              setSelectedRackId(id);
              setFocusRackId(null);
            }}
            onRackOpen={setRackViewId}
          />
        }
        sidebar={
          selectedRack ? (
            <PropertyPanel
              rack={selectedRack}
              locked={locked}
              onPatch={(patch) => updateRack(warehouse.id, selectedRack.id, patch)}
              onEditStructure={() => setStructureRackId(selectedRack.id)}
              onDelete={handleDeleteRack}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-edge bg-raised-2 px-4 py-10 text-center text-[15px] text-ink-3">
              <span className="text-2xl">🗄️</span>
              <p>{locked ? '点击货架查看详情' : '点击货架编辑属性 · 双击货架进入货架视图'}</p>
            </div>
          )
        }
      />
      {structureRack && (
        <RackEditor
          rack={structureRack}
          onClose={() => setStructureRackId(null)}
          onApply={(levels, columns) => setRackStructure(warehouse.id, structureRack.id, levels, columns)}
        />
      )}
      {confirmUnlock && (
        <Modal
          title="解锁编辑"
          onClose={() => setConfirmUnlock(false)}
          footer={
            <>
              <Button onClick={() => setConfirmUnlock(false)}>取消</Button>
              <Button
                variant="primary"
                onClick={() => {
                  setLocked(warehouse.id, false);
                  setConfirmUnlock(false);
                }}
              >
                确认解锁
              </Button>
            </>
          }
        >
          <p className="text-sm leading-relaxed text-ink-2">
            解锁后仓库将进入编辑模式，可以修改货架、库位与商品信息。确认解锁？
          </p>
        </Modal>
      )}
    </>
  );
}
