import { useState } from 'react';
import type { Rack } from '../../types';
import { countRemovedLocations } from '../../utils/locationNaming';
import Button from '../common/Button';
import Field from '../common/Field';
import Modal from '../common/Modal';

interface RackEditorProps {
  rack: Rack;
  onClose: () => void;
  onApply: (levels: number, columns: number) => void;
}

function clampInt(v: string, min: number, max: number, fallback: number): number {
  const n = parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export default function RackEditor({ rack, onClose, onApply }: RackEditorProps) {
  const [levels, setLevels] = useState(String(rack.levels > 0 ? rack.levels : 5));
  const [columns, setColumns] = useState(String(rack.columns > 0 ? rack.columns : 6));
  const [confirming, setConfirming] = useState(false);

  const handleSave = () => {
    const lv = clampInt(levels, 1, 50, rack.levels || 5);
    const cl = clampInt(columns, 1, 50, rack.columns || 6);
    const removed = countRemovedLocations(rack, lv, cl);
    if (removed.count > 0 && !confirming) {
      setConfirming(true);
      return;
    }
    onApply(lv, cl);
    onClose();
  };

  const removed = countRemovedLocations(rack, clampInt(levels, 1, 50, rack.levels || 5), clampInt(columns, 1, 50, rack.columns || 6));

  return (
    <Modal
      title={`${rack.name} · 库位结构`}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>取消</Button>
          <Button variant="primary" onClick={handleSave}>
            保存并生成库位
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="层数"
          type="number"
          min={1}
          max={50}
          value={levels}
          onChange={(e) => {
            setLevels(e.target.value);
            setConfirming(false);
          }}
          hint="第 1 层在最底部，最上层显示在顶部"
        />
        <Field
          label="每层库位"
          type="number"
          min={1}
          max={50}
          value={columns}
          onChange={(e) => {
            setColumns(e.target.value);
            setConfirming(false);
          }}
          hint="每层的库位列数"
        />
      </div>

      <div className="mt-4 rounded-lg border border-edge bg-raised-2 px-3 py-2 text-sm text-ink-2">
        当前：{rack.levels > 0 ? `${rack.levels} 层 × ${rack.columns} 列，${rack.locations.length} 个库位` : '尚未生成'}
      </div>

      {removed.count > 0 && (
        <div className="mt-3 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-600 dark:text-amber-400">
          调整后将删除 {removed.count} 个库位
          {removed.withProduct > 0 && <>（其中 {removed.withProduct} 个已录入商品）</>}，
          删除后不可恢复。
        </div>
      )}
      {confirming && (
        <div className="mt-2 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-500 dark:text-rose-400">
          确认删除这些库位及其商品数据？请再次点击「保存并生成库位」。
        </div>
      )}
    </Modal>
  );
}
