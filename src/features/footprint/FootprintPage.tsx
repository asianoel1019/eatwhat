import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { computeExplorerProfile } from './footprintEngine';
import { computeFoodiePersona } from './foodiePersona';
import { renderPolaroidPoster, renderTasteDnaPoster } from '@/shared/utils/storyCardRenderer';
import { SharePosterSheet } from '@/shared/ui/SharePosterSheet';

export const FootprintPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDecidedStore } = useSessionStore();
  const { activeWorldSkin, activePalette } = useThemeStore();
  const [subTab, setSubTab] = useState<'polaroid' | 'dna' | 'badges'>('polaroid');

  const [posterTitle, setPosterTitle] = useState('');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [isPosterOpen, setIsPosterOpen] = useState(false);

  const stores = useLiveQuery(() => db.stores.toArray(), []) ?? [];
  const logs = useLiveQuery(() => db.logs.orderBy('timestamp').reverse().limit(30).toArray(), []) ?? [];

  const visitedStores = useMemo(
    () =>
      stores
        .filter((s) => s.isVisited || (s.photos && s.photos.length > 0))
        .sort((a, b) => (b.visitedAt || 0) - (a.visitedAt || 0)),
    [stores]
  );

  const profile = useMemo(() => computeExplorerProfile(stores, logs), [stores, logs]);
  const persona = useMemo(() => computeFoodiePersona(stores, logs), [stores, logs]);

  const handleGenerateDnaPoster = async () => {
    setPosterTitle('🧬 味蕾 DNA 9:16 限動報告卡');
    setPosterUrl(null);
    setIsPosterOpen(true);
    const url = await renderTasteDnaPoster({
      persona,
      profile,
      worldIcon: activeWorldSkin.icon,
      primaryColor: activePalette.primary,
      secondaryColor: activePalette.secondary,
      shareUrl: window.location.origin,
    });
    setPosterUrl(url);
  };

  const handleGeneratePolaroidPoster = async () => {
    const source = visitedStores.length > 0 ? visitedStores : stores.slice(0, 4);
    setPosterTitle('🎞️ 拍立得精選 9:16 限動海報');
    setPosterUrl(null);
    setIsPosterOpen(true);
    const url = await renderPolaroidPoster({
      stores: source,
      primaryColor: activePalette.primary,
      secondaryColor: activePalette.secondary,
      shareUrl: window.location.origin,
    });
    setPosterUrl(url);
  };

  return (
    <div className="space-y-4">
      {/* 等級稱號 + 吃貨人格卡片 + 一鍵產出 IG 限動報告 */}
      <div
        className="space-y-3 rounded-2xl p-4 text-white"
        style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold opacity-90">
              Lv.{profile.level} · {profile.title}
            </div>
            <div className="mt-0.5 text-lg font-black">
              {persona.badgeEmoji} {persona.personaTitle}
            </div>
            <p className="text-[11px] opacity-90">{persona.tagline}</p>
          </div>
          <button
            type="button"
            onClick={handleGenerateDnaPoster}
            className="flex shrink-0 items-center gap-1 rounded-full bg-black/30 px-3 py-1.5 text-[11px] font-black text-white backdrop-blur-xs"
          >
            <Share2 size={12} />
            <span>IG 味蕾報告</span>
          </button>
        </div>

        <div>
          <div className="h-2 overflow-hidden rounded-full bg-black/25">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${profile.progressPct}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-[10px] font-bold opacity-90">
            <span>EXP {profile.exp}</span>
            <span>下一級目標 {profile.nextLevelExp}</span>
          </div>
        </div>
      </div>

      {/* 三分頁切換 */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'polaroid', label: `🎞️ 拍立得 (${visitedStores.length})` },
            { id: 'dna', label: '🧬 味蕾 DNA' },
            { id: 'badges', label: '🏆 成就徽章' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className="rounded-xl py-2.5 text-[11px] font-extrabold"
            style={{
              backgroundColor: subTab === t.id ? 'var(--brand-primary)' : 'var(--bg-card)',
              color: subTab === t.id ? '#fff' : 'var(--text-sub)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'polaroid' ? (
        visitedStores.length === 0 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
            尚未有拍立得打卡紀錄！點擊任一推薦店家 ➔「拍立得」或「打卡」即可建立你的專屬美食牆。
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGeneratePolaroidPoster}
              className="surface-card flex w-full items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-extrabold text-amber-400"
            >
              <Share2 size={14} />
              <span>🎞️ 將拍立得牆轉成 9:16 IG 限動拼貼卡</span>
            </button>
            <div className="grid grid-cols-2 gap-3">
              {visitedStores.map((s) => (
                <div key={s.id} className="rounded-2xl bg-stone-100 p-2.5 text-slate-800 shadow-lg">
                  <div className="aspect-square overflow-hidden rounded-xl bg-slate-200">
                    {s.photos?.[0] ? (
                      <img src={s.photos[0]} alt={s.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">🍽️</div>
                    )}
                  </div>
                  <div className="mt-2 truncate text-xs font-black">{s.name}</div>
                  <div className="truncate text-[10px] text-slate-500">{s.userNote || `⭐ ${s.rating.toFixed(1)} 美味打卡`}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setDecidedStore(s);
                      navigate('/eat');
                    }}
                    className="mt-2 w-full rounded-lg bg-slate-900 py-1.5 text-[10px] font-bold text-white"
                  >
                    🍽️ 今天再吃一次
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      ) : subTab === 'dna' ? (
        <div className="space-y-4">
          <div className="surface-card space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">🧬 專屬味蕾 DNA 圖譜</h3>
              <button
                type="button"
                onClick={handleGenerateDnaPoster}
                className="text-xs font-bold underline"
                style={{ color: 'var(--brand-primary)' }}
              >
                匯出限動圖卡
              </button>
            </div>
            {persona.topCuisines.map((item) => (
              <div key={item.cuisine} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span>{item.cuisine}</span>
                  <span>{item.pct}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-500/20">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.pct}%`, backgroundColor: 'var(--brand-primary)' }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="surface-card space-y-2 rounded-2xl p-4">
            <h3 className="text-sm font-black">📅 近期飲食決策時光軸</h3>
            {logs.slice(0, 12).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between border-b py-2 text-xs last:border-0"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <div className="font-bold">{log.chosenStoreName || '美味打卡'}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                    {(log.chosenCuisines || []).join(' · ')}
                  </div>
                </div>
                <span className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                  {new Date(log.timestamp).toLocaleDateString('zh-TW')}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {profile.badges.map((b) => (
            <div
              key={b.id}
              className="surface-card space-y-1.5 rounded-2xl p-3.5"
              style={{
                opacity: b.unlocked ? 1 : 0.65,
                borderColor: b.unlocked ? 'var(--brand-primary)' : 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{b.icon}</span>
                <span className="text-[10px] font-extrabold" style={{ color: b.unlocked ? '#10b981' : 'var(--text-sub)' }}>
                  {b.unlocked ? '已解鎖 ✓' : `${b.progress}/${b.max}`}
                </span>
              </div>
              <div className="text-xs font-black">{b.title}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-sub)' }}>
                {b.desc}
              </div>
            </div>
          ))}
        </div>
      )}

      <SharePosterSheet
        isOpen={isPosterOpen}
        onClose={() => setIsPosterOpen(false)}
        title={posterTitle}
        posterDataUrl={posterUrl}
        filename={`eatwhat-story-${Date.now()}.png`}
        shareText={`我的吃貨人格是「${persona.personaTitle}」！快來測測你的味蕾 DNA`}
      />
    </div>
  );
};

export default FootprintPage;
