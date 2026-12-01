import React, { useState } from 'react';
import { Heart, Ban, Check, Navigation, Sparkles, Camera } from 'lucide-react';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { db } from '@/shared/db';
import { parseMessyMenuText } from '@/shared/utils/menuParser';
import { compressImageFile } from '@/shared/utils/imageCompressor';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';
import type { Store } from '@/shared/types';

interface StoreDetailSheetProps {
  store: Store | null;
  onClose: () => void;
  onDecide: (store: Store) => void;
}

export const StoreDetailSheet: React.FC<StoreDetailSheetProps> = ({ store, onClose, onDecide }) => {
  const [note, setNote] = useState(store?.userNote || '');
  const [rawMenuText, setRawMenuText] = useState('');
  const [showParser, setShowParser] = useState(false);

  if (!store) return null;

  const handleToggleFav = async () => {
    await db.stores.update(store.id, { isFavorite: !store.isFavorite, updatedAt: Date.now() });
  };

  const handleToggleVisited = async () => {
    await db.stores.update(store.id, {
      isVisited: !store.isVisited,
      visitedAt: !store.isVisited ? Date.now() : undefined,
      updatedAt: Date.now(),
    });
  };

  const handleToggleBlacklist = async () => {
    await db.stores.update(store.id, { isBlacklisted: !store.isBlacklisted, updatedAt: Date.now() });
    onClose();
  };

  const handleSaveNote = async () => {
    await db.stores.update(store.id, { userNote: note.trim(), updatedAt: Date.now() });
  };

  const handleParseMenu = async () => {
    const { items, inferredPriceLevel } = parseMessyMenuText(rawMenuText);
    if (items.length === 0) return;
    const merged = [...store.menuItems, ...items];
    await db.stores.update(store.id, {
      menuItems: merged,
      ...(inferredPriceLevel ? { priceLevel: inferredPriceLevel } : {}),
      updatedAt: Date.now(),
    });
    setRawMenuText('');
    setShowParser(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImageFile(file, 800, 0.78);
      if (!compressedDataUrl) return;
      const nextPhotos = [compressedDataUrl, ...(store.photos || [])].slice(0, 6);
      await db.stores.update(store.id, {
        photos: nextPhotos,
        isVisited: true,
        visitedAt: Date.now(),
        updatedAt: Date.now(),
      });
    } catch {
      // ignore invalid image
    }
  };

  return (
    <BottomSheet isOpen={Boolean(store)} onClose={onClose} title={store.name}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-sub)' }}>
          <span>⭐ {store.rating.toFixed(1)}</span>
          <span>•</span>
          <span>{'$'.repeat(store.priceLevel || 2)}</span>
          <span>•</span>
          <span>{store.address || '無詳細地址'}</span>
        </div>

        {/* 快速互動動作列 */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handleToggleVisited}
            className="surface-card flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold"
            style={{ color: store.isVisited ? '#10b981' : 'var(--text-sub)' }}
          >
            <Check size={16} />
            <span>{store.isVisited ? '已打卡' : '打卡'}</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFav}
            className="surface-card flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold"
            style={{ color: store.isFavorite ? '#f43f5e' : 'var(--text-sub)' }}
          >
            <Heart size={16} fill={store.isFavorite ? 'currentColor' : 'none'} />
            <span>{store.isFavorite ? '已收藏' : '收藏'}</span>
          </button>
          <label className="surface-card flex cursor-pointer flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold" style={{ color: 'var(--text-sub)' }}>
            <Camera size={16} />
            <span>拍立得</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
          <button
            type="button"
            onClick={handleToggleBlacklist}
            className="surface-card flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold text-rose-400"
          >
            <Ban size={16} />
            <span>排除踩雷</span>
          </button>
        </div>

        {/* 私房筆記 */}
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold">💬 私房點餐秘笈 / 備註</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例：必點半熟蛋魯肉飯、加辣更讚..."
              className="surface-card flex-1 rounded-xl px-3 py-2 text-xs outline-none"
            />
            <button type="button" onClick={handleSaveNote} className="brand-btn rounded-xl px-3.5 text-xs font-bold">
              儲存
            </button>
          </div>
        </div>

        {/* 菜單與智慧文字拆解器 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold">📋 菜單品項 ({store.menuItems.length})</span>
            <button
              type="button"
              onClick={() => setShowParser((v) => !v)}
              className="flex items-center gap-1 text-xs font-bold"
              style={{ color: 'var(--brand-primary)' }}
            >
              <Sparkles size={12} />
              <span>{showParser ? '收合拆解器' : '智慧貼上菜單'}</span>
            </button>
          </div>

          {showParser && (
            <div className="surface-card space-y-2 rounded-2xl p-3">
              <textarea
                rows={3}
                value={rawMenuText}
                onChange={(e) => setRawMenuText(e.target.value)}
                placeholder="貼上評論或外送文字，例：招牌牛肉麵 $180、燙青菜 40、酸梅湯 50元"
                className="w-full rounded-xl bg-transparent text-xs outline-none"
              />
              <button type="button" onClick={handleParseMenu} className="brand-btn w-full rounded-xl py-2 text-xs font-bold">
                ✨ 自動拆解品項、分類並推算價位
              </button>
            </div>
          )}

          {store.menuItems.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5">
              {store.menuItems.map((m) => (
                <div key={m.id} className="surface-card flex items-center justify-between rounded-xl px-2.5 py-2 text-xs">
                  <span className="truncate font-semibold">{m.name}</span>
                  {m.price ? <span className="shrink-0 font-bold text-amber-400">${m.price}</span> : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
              尚無菜單紀錄，可點擊右上「智慧貼上菜單」快速建檔。
            </p>
          )}
        </div>

        {/* 底部主按鈕 */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={() => openGoogleMapsNavigation(store)}
            className="surface-card flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold"
          >
            <Navigation size={14} />
            <span>開啟導航</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onDecide(store);
              onClose();
            }}
            className="brand-btn rounded-2xl py-3 text-xs font-extrabold"
          >
            👍 就吃這家！
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};
