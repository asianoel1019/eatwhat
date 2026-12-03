import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Heart, Ban, Check, Navigation, Sparkles, Camera } from 'lucide-react';
import { BottomSheet } from '@/shared/ui/BottomSheet';
import { db } from '@/shared/db';
import { parseMessyMenuText } from '@/shared/utils/menuParser';
import { compressImageFile } from '@/shared/utils/imageCompressor';
import { openGoogleMapsNavigation } from '@/shared/services/geoService';
import { triggerNativeHaptic } from '@/shared/native/bridge';
import type { Store } from '@/shared/types';

interface StoreDetailSheetProps {
  store: Store | null;
  onClose: () => void;
  onDecide: (store: Store) => void;
}

export const StoreDetailSheet: React.FC<StoreDetailSheetProps> = ({ store, onClose, onDecide }) => {
  // 即時訂閱 Dexie，確保點收藏/打卡/新增菜單/上傳拍立得當下立即刷新 UI！
  const liveDbStore = useLiveQuery(
    () => (store ? db.stores.get(store.id) : undefined),
    [store?.id]
  );
  const current = liveDbStore ? { ...store!, ...liveDbStore } : store;

  const [note, setNote] = useState('');
  const [rawMenuText, setRawMenuText] = useState('');
  const [showParser, setShowParser] = useState(false);
  const [toast, setToast] = useState('');

  // 切換不同店家時正確同步筆記輸入框，防止 A 店筆記串台到 B 店
  useEffect(() => {
    setNote(current?.userNote || '');
    setRawMenuText('');
    setShowParser(false);
    setToast('');
  }, [current?.id]);

  if (!current) return null;

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const ensurePersisted = async (patch: Partial<Store>) => {
    const exists = await db.stores.get(current.id);
    const now = Date.now();
    if (exists) {
      await db.stores.update(current.id, { ...patch, updatedAt: now });
    } else {
      await db.stores.put({ ...current, ...patch, updatedAt: now });
    }
  };

  const handleToggleFav = async () => {
    const next = !current.isFavorite;
    triggerNativeHaptic('light');
    await ensurePersisted({ isFavorite: next });
    flashToast(next ? '❤️ 已加入最愛口袋名單' : '已取消收藏');
  };

  const handleToggleVisited = async () => {
    const next = !current.isVisited;
    triggerNativeHaptic(next ? 'success' : 'light');
    await ensurePersisted({
      isVisited: next,
      visitedAt: next ? Date.now() : undefined,
    });
    flashToast(next ? '✅ 已標記為吃過打卡！' : '已取消打卡');
  };

  const handleToggleBlacklist = async () => {
    await ensurePersisted({ isBlacklisted: !current.isBlacklisted });
    onClose();
  };

  const handleSaveNote = async () => {
    triggerNativeHaptic('light');
    await ensurePersisted({ userNote: note.trim() });
    flashToast('💬 私房筆記已儲存！');
  };

  const handleParseMenu = async () => {
    const { items, inferredPriceLevel } = parseMessyMenuText(rawMenuText);
    if (items.length === 0) {
      flashToast('⚠️ 無法辨識菜單品項，請貼上包含菜名的文字');
      return;
    }
    const merged = [...current.menuItems, ...items];
    await ensurePersisted({
      menuItems: merged,
      ...(inferredPriceLevel ? { priceLevel: inferredPriceLevel } : {}),
    });
    setRawMenuText('');
    setShowParser(false);
    flashToast(`✨ 成功拆解並匯入 ${items.length} 道菜單品項！`);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressedDataUrl = await compressImageFile(file, 800, 0.78);
      if (!compressedDataUrl) return;
      const nextPhotos = [compressedDataUrl, ...(current.photos || [])].slice(0, 6);
      await ensurePersisted({
        photos: nextPhotos,
        isVisited: true,
        visitedAt: Date.now(),
      });
      triggerNativeHaptic('success');
      flashToast('📸 拍立得照片已壓縮並收入美食手札！');
    } catch {
      flashToast('❌ 圖片處理失敗，請換一張試試');
    }
  };

  return (
    <BottomSheet isOpen={Boolean(current)} onClose={onClose} title={current.name}>
      <div className="space-y-4">
        {toast && (
          <div className="rounded-xl bg-emerald-500/20 px-3 py-2 text-center text-xs font-extrabold text-emerald-400">
            {toast}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-sub)' }}>
          <span>⭐ {current.rating.toFixed(1)}</span>
          <span>•</span>
          <span>{'$'.repeat(current.priceLevel || 2)}</span>
          <span>•</span>
          <span>{current.address || '無詳細地址'}</span>
        </div>

        {/* 若有拍立得照片，直接預覽 */}
        {current.photos && current.photos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {current.photos.map((src, idx) => (
              <img key={idx} src={src} alt={current.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
            ))}
          </div>
        )}

        {/* 快速互動動作列 */}
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={handleToggleVisited}
            className="surface-card flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold"
            style={{ color: current.isVisited ? '#10b981' : 'var(--text-sub)' }}
          >
            <Check size={16} />
            <span>{current.isVisited ? '已打卡 ✓' : '打卡'}</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFav}
            className="surface-card flex flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold"
            style={{ color: current.isFavorite ? '#f43f5e' : 'var(--text-sub)' }}
          >
            <Heart size={16} fill={current.isFavorite ? 'currentColor' : 'none'} />
            <span>{current.isFavorite ? '已收藏' : '收藏'}</span>
          </button>
          <label
            className="surface-card flex cursor-pointer flex-col items-center gap-1 rounded-xl py-2.5 text-[11px] font-bold"
            style={{ color: 'var(--text-sub)' }}
          >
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
            <span className="text-xs font-extrabold">📋 菜單品項 ({current.menuItems.length})</span>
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

          {current.menuItems.length > 0 ? (
            <div className="grid grid-cols-2 gap-1.5">
              {current.menuItems.map((m) => (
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
            onClick={() => openGoogleMapsNavigation(current)}
            className="surface-card flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold"
          >
            <Navigation size={14} />
            <span>開啟導航</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onDecide(current);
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
