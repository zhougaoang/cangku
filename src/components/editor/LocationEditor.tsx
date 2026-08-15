import { useRef, useState } from 'react';
import type { Location, Product } from '../../types';
import { newId } from '../../utils/id';
import { compressImage } from '../../utils/image';
import Button from '../common/Button';
import Field from '../common/Field';
import Modal from '../common/Modal';

interface LocationEditorProps {
  location: Location;
  locked: boolean;
  onSave: (product: Product) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function LocationEditor({
  location,
  locked,
  onSave,
  onClear,
  onClose,
}: LocationEditorProps) {
  const existing = location.product;
  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing?.price != null ? String(existing.price) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [image, setImage] = useState(existing?.image ?? '');
  const [compressing, setCompressing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setCompressing(true);
    try {
      const dataUrl = await compressImage(file);
      setImage(dataUrl);
    } catch {
      alert('图片处理失败，请换一张图片');
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert('请填写商品名称');
      return;
    }
    onSave({
      id: existing?.id ?? newId('prod'),
      locationId: location.id,
      name: name.trim(),
      price: price.trim() ? parseFloat(price) : undefined,
      description: description.trim() || undefined,
      image: image || undefined,
    });
    onClose();
  };

  const handleClear = () => {
    if (existing && !window.confirm(`清除 ${location.name} 的商品信息？`)) return;
    onClear();
    onClose();
  };

  return (
    <Modal
      title={`库位 ${location.name}`}
      onClose={onClose}
      footer={
        !locked ? (
          <>
            <Button onClick={handleClear} disabled={!existing}>
              清除商品
            </Button>
            <Button onClick={onClose}>取消</Button>
            <Button variant="primary" onClick={handleSave}>
              保存
            </Button>
          </>
        ) : (
          <Button onClick={onClose}>关闭</Button>
        )
      }
    >
      {!locked && (
        <div className="mb-4">
          <span className="mb-1 block text-xs font-medium text-ink-2">商品图片</span>
          <div className="flex items-center gap-3">
            {image ? (
              <img
                src={image}
                alt="商品"
                className="h-20 w-20 rounded-lg border border-edge object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-edge bg-raised-2 text-2xl text-ink-3">
                🖼️
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Button onClick={() => fileRef.current?.click()} disabled={compressing}>
                {compressing ? '处理中…' : '上传图片'}
              </Button>
              {image && (
                <Button variant="ghost" onClick={() => setImage('')}>
                  移除图片
                </Button>
              )}
              <span className="text-[11px] text-ink-3">自动压缩，最长边 ≤512px</span>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        </div>
      )}

      {locked ? (
        <div className="flex flex-col gap-3">
          {image ? (
            <img
              src={image}
              alt="商品"
              className="h-40 w-full rounded-lg border border-edge object-cover"
            />
          ) : (
            <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-edge bg-raised-2 text-sm text-ink-3">
              暂无商品图片
            </div>
          )}
          {existing ? (
            <>
              <div className="text-base font-medium text-ink-1">{existing.name}</div>
              {existing.price != null && (
                <div className="text-lg font-semibold text-amber-600 dark:text-amber-400">
                  ¥{existing.price}
                </div>
              )}
              {existing.description && (
                <div className="text-sm text-ink-2">{existing.description}</div>
              )}
            </>
          ) : (
            <p className="text-sm text-ink-3">该库位未放置商品</p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Field label="商品名称" value={name} placeholder="如：USB-C数据线" onChange={(e) => setName(e.target.value)} />
          <Field label="价格" type="number" step="0.01" min={0} value={price} placeholder="如：29.9" onChange={(e) => setPrice(e.target.value)} />
          <Field label="备注" value={description} placeholder="如：白色 / 1米" onChange={(e) => setDescription(e.target.value)} />
        </div>
      )}
    </Modal>
  );
}
