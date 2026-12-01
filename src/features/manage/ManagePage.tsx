import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Heart, Check, Ban, Share2, Download, Search, Copy, Plus } from 'lucide-react';
import { db, dbService } from '@/shared/db';
import { generatePocketShareCode, parsePocketShareCode } from '@/shared/utils/pocketShare';
import { StoreDetailSheet } from '@/features/store-detail/StoreDetailSheet';
import { AddStoreSheet } from './AddStoreSheet';
import { useSessionStore } from '@/stores/useSessionStore';
import { useNavigate } from 'react-router-dom';
import type { Store } from '@/shared/types';

export const ManagePage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const stores = useLiveQuery(() => db.stores.toArray(), []) ?? [];

  const [tab, setTab] = useState<'all' | 'favorite' | 'visited' | 'blacklist'>('all');
  const [keyword, setKeyword] = useState('');
  const [showPackPanel, setShowPackPanel] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [packMsg, setPackMsg] = useState('');
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return stores
      .filter((s) => {
        if (tab === 'favorite') return s.isFavorite && !s.isBlacklisted;
        if (tab === 'visited') return s.isVisited && !s.isBlacklisted;
        if (tab === 'blacklist') return s.isBlacklisted;
        return !s.isBlacklisted;
      })
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q))
      .slice(0, 80);
  }, [stores, tab, keyword]);

  const handleExportPack = () => {
    const targets = stores.filter((s) => s.isFavorite || s.isVisited);
    if (targets.length === 0) {
      setPackMsg('⚠️ 請先收藏或打卡至少 1 間愛店再打包分享！');
      return;
    }
    const code = generatePocketShareCode(targets, '我的吃啥 2.0 私房口袋名單');
    navigator.clipboard.writeText(code).catch(() => {});
    setPackMsg(`✅ 已複製 ${targets.length} 間私房愛店分享口令（EATWHAT_PACK:...），直接貼給 LINE 朋友即可匯入！`);
  };

  const handleImportPack = async () => {
    try {
      const { packName, stores: incoming } = parsePocketShareCode(importCode);
      const count = await dbService.upsertStoresFromTiles(incoming);
      setImportCode('');
      setPackMsg(`🎉 成功匯入「${packName}」共 ${count} 間私房愛店！`);
    } catch (err) {
      setPackMsg(`❌ ${(err as Error).message}`);
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-black">🗂️ 口袋名單 ({stores.filter((s) => !s.isBlacklisted).length})</h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="surface-card flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold"
          >
            <Plus size={13} />
            <span>新增私房</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPackPanel((v) => !v)}
            className="brand-btn flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold"
          >
            <Share2 size={13} />
            <span>口令交換</span>
          </button>
        </div>
      </div>

      {/* 私房愛店懶人包交換面板 */}
      {showPackPanel && (
        <div className="surface-card space-y-2.5 rounded-2xl p-4">
          <div className="text-xs font-extrabold">🎁 私房愛店懶人包（EATWHAT_PACK）</div>
          <button
            type="button"
            onClick={handleExportPack}
            className="brand-btn flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold"
          >
            <Copy size={13} />
            <span>打包並複製我的私房愛店口令</span>
          </button>
          <textarea
            rows={2}
            value={importCode}
            onChange={(e) => setImportCode(e.target.value)}
            placeholder="貼上朋友傳來的 EATWHAT_PACK:... 口令"
            className="surface-card w-full rounded-xl p-2.5 text-xs outline-none"
          />
          <button
            type="button"
            onClick={handleImportPack}
            className="surface-card flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold"
          >
            <Download size={13} />
            <span>一鍵無損合併朋友名單</span>
          </button>
          {packMsg && <p className="text-xs font-bold text-emerald-400">{packMsg}</p>}
        </div>
      )}

      {/* 搜尋框與分頁 */}
      <div className="surface-card flex items-center gap-2 rounded-xl px-3 py-2">
        <Search size={14} style={{ color: 'var(--text-sub)' }} />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="搜尋店名或路名..."
          className="flex-1 bg-transparent text-xs outline-none"
        />
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {(
          [
            { id: 'all', label: '全部' },
            { id: 'favorite', label: '❤️ 最愛' },
            { id: 'visited', label: '✅ 吃過' },
            { id: 'blacklist', label: '🚫 黑名單' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="rounded-xl py-2 text-xs font-bold"
            style={{
              backgroundColor: tab === t.id ? 'var(--brand-primary)' : 'var(--bg-card)',
              color: tab === t.id ? '#fff' : 'var(--text-sub)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 店家清單 */}
      <div className="space-y-2">
        {filtered.map((s) => (
          <div
            key={s.id}
            onClick={() => setSelectedStore(s)}
            className="surface-card flex cursor-pointer items-center justify-between gap-2 rounded-2xl p-3"
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold">{s.name}</div>
              <div className="truncate text-[11px]" style={{ color: 'var(--text-sub)' }}>
                ⭐ {s.rating.toFixed(1)} · {s.cuisineTypes[0]} · {s.address}
              </div>
            </div>
            <div className="flex shrink-0 gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => dbService.toggleVisited(s.id, !!s.isVisited)}
                className="rounded-lg p-1.5"
                style={{ color: s.isVisited ? '#10b981' : 'var(--text-muted)' }}
              >
                <Check size={15} />
              </button>
              <button
                type="button"
                onClick={() => dbService.toggleFavorite(s.id, s.isFavorite)}
                className="rounded-lg p-1.5"
                style={{ color: s.isFavorite ? '#f43f5e' : 'var(--text-muted)' }}
              >
                <Heart size={15} fill={s.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                type="button"
                onClick={() => dbService.toggleBlacklist(s.id, s.isBlacklisted)}
                className="rounded-lg p-1.5 text-slate-400"
              >
                <Ban size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <StoreDetailSheet
        store={selectedStore}
        onClose={() => setSelectedStore(null)}
        onDecide={(store) => {
          setDecidedStore(store);
          navigate('/eat');
        }}
      />

      <AddStoreSheet isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
    </div>
  );
};

export default ManagePage;
