import React, { useState, useMemo, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { Swords, Copy, Check, EyeOff, Share2, QrCode, Image as ImageIcon } from 'lucide-react';
import { db } from '@/shared/db';
import { useSessionStore } from '@/stores/useSessionStore';
import { useThemeStore } from '@/stores/useThemeStore';
import { formatShareDecisionText } from '@/shared/utils/pocketShare';
import { renderChampionPoster } from '@/shared/utils/storyCardRenderer';
import { SharePosterSheet } from '@/shared/ui/SharePosterSheet';
import {
  useBattleRoom,
  buildLineShareUrl,
  getRoomShareUrl,
} from '@/shared/sync/useBattleRoom';
import { computeBlindVoteRanking, type BlindVoteChoice } from './blindVoteEngine';
import type { Store } from '@/shared/types';

export const BattlePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlRoomCode = searchParams.get('room') || '';

  const { setDecidedStore } = useSessionStore();
  const { activePalette } = useThemeStore();
  const stores = useLiveQuery(() => db.stores.filter((s) => !s.isBlacklisted).limit(40).toArray(), []) ?? [];

  const {
    playerId,
    playerName,
    room,
    error: roomError,
    loading: roomLoading,
    isHost,
    createRoom,
    joinRoom,
    startRoomVoting,
    submitRoomVote,
    revealRoomNow,
    leaveRoom,
  } = useBattleRoom();

  const [mode, setMode] = useState<'live' | 'pk' | 'blind'>(urlRoomCode ? 'live' : 'live');
  const [joinCodeInput, setJoinCodeInput] = useState(urlRoomCode);
  const [nicknameInput, setNicknameInput] = useState(playerName || '');
  const [roomVotes, setRoomVotes] = useState<Record<string, BlindVoteChoice>>({});
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showQr, setShowQr] = useState(false);

  // 海報分享 Sheet 狀態
  const [isPosterOpen, setIsPosterOpen] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  useEffect(() => {
    if (urlRoomCode) {
      setMode('live');
      setJoinCodeInput(urlRoomCode);
    }
  }, [urlRoomCode]);

  useEffect(() => {
    if (!room?.roomCode) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(getRoomShareUrl(room.roomCode), { width: 220, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => { });
  }, [room?.roomCode]);

  // === 模式 B：8 強 1v1 PK 淘汰賽 ===
  const [roundStores, setRoundStores] = useState<Store[]>([]);
  const [nextRound, setNextRound] = useState<Store[]>([]);
  const [pairIdx, setPairIdx] = useState(0);
  const [champion, setChampion] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);

  // === 模式 C：2~5 人同機傳閱盲投 ===
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [blindStage, setBlindStage] = useState<'setup' | 'handoff' | 'voting' | 'result'>('setup');
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState(0);
  const [allVotes, setAllVotes] = useState<Array<Record<string, BlindVoteChoice>>>([]);
  const [currentVotes, setCurrentVotes] = useState<Record<string, BlindVoteChoice>>({});

  const initialEight = useMemo(() => [...stores].sort(() => Math.random() - 0.5).slice(0, 8), [stores]);
  const blindCandidates = useMemo(() => initialEight.slice(0, 6), [initialEight]);

  const startTournament = () => {
    setRoundStores(initialEight);
    setNextRound([]);
    setPairIdx(0);
    setChampion(null);
  };

  const activePool = roundStores.length > 0 ? roundStores : initialEight;
  const left = activePool[pairIdx * 2];
  const right = activePool[pairIdx * 2 + 1];

  const handlePick = (winner: Store) => {
    const updatedNext = [...nextRound, winner];
    if ((pairIdx + 1) * 2 >= activePool.length) {
      if (updatedNext.length === 1) setChampion(updatedNext[0]);
      else {
        setRoundStores(updatedNext);
        setNextRound([]);
        setPairIdx(0);
      }
    } else {
      setNextRound(updatedNext);
      setPairIdx(pairIdx + 1);
    }
  };

  const startBlindVoting = () => {
    setAllVotes([]);
    setCurrentVotes({});
    setCurrentPlayerIdx(0);
    setBlindStage('handoff');
  };

  const handleSubmitPlayerVote = () => {
    const updated = [...allVotes, currentVotes];
    setAllVotes(updated);
    setCurrentVotes({});
    if (currentPlayerIdx + 1 >= playerCount) setBlindStage('result');
    else {
      setCurrentPlayerIdx(currentPlayerIdx + 1);
      setBlindStage('handoff');
    }
  };

  const blindRanking = useMemo(() => {
    if (blindStage !== 'result') return [];
    return computeBlindVoteRanking(blindCandidates, allVotes);
  }, [blindStage, blindCandidates, allVotes]);

  const handleCopyChampion = (store: Store, label: string) => {
    navigator.clipboard.writeText(formatShareDecisionText(store, label)).catch(() => { });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenChampionPoster = async (
    winner: Store,
    voterNames: string[],
    modeLabel: string,
    loveCount?: number,
    vetoCount?: number
  ) => {
    setPosterUrl(null);
    setIsPosterOpen(true);
    const url = await renderChampionPoster({
      winner,
      voterNames,
      loveCount,
      vetoCount,
      modeLabel,
      primaryColor: activePalette.primary,
      secondaryColor: activePalette.secondary,
      shareUrl: window.location.origin,
    });
    setPosterUrl(url);
  };

  const meInRoom = room?.players.find((p) => p.id === playerId);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-base font-black">
        <Swords size={18} style={{ color: 'var(--brand-primary)' }} />
        <span>多人美食共決擂台</span>
      </div>

      {/* 三大共決模式切換 */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'live', label: '🌐 跨手機連線' },
            { id: 'pk', label: '⚔️ 8 強 PK' },
            { id: 'blind', label: '🤝 同機傳閱' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className="rounded-xl py-2.5 text-[11px] font-extrabold"
            style={{
              backgroundColor: mode === t.id ? 'var(--brand-primary)' : 'var(--bg-card)',
              color: mode === t.id ? '#fff' : 'var(--text-sub)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ================= 模式 1：跨手機即時連線共決房間 ================= */}
      {mode === 'live' ? (
        !room ? (
          <div className="space-y-3">
            <div className="surface-card space-y-3 rounded-3xl p-5">
              <div className="text-sm font-black">👑 我當房主：一鍵開局揪朋友投票</div>
              <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
                自動挑選周邊 {blindCandidates.length} 間餐廳建立即時房間，丟連結到 LINE 群組或現場掃 QR Code 各自手機同步盲投！
              </p>
              <input
                type="text"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder="輸入你的暱稱（例：Noel）"
                className="surface-card w-full rounded-xl px-3 py-2.5 text-xs outline-none"
              />
              <button
                type="button"
                disabled={roomLoading || blindCandidates.length < 2}
                onClick={async () => {
                  const created = await createRoom(blindCandidates, nicknameInput || '揪團房主');
                  if (created) setSearchParams({ room: created.roomCode });
                }}
                className="brand-btn w-full rounded-2xl py-3 text-xs font-black disabled:opacity-50"
              >
                {roomLoading ? '建立房間中...' : '🚀 立即開房產生 4 碼房號'}
              </button>
            </div>

            <div className="surface-card space-y-3 rounded-3xl p-5">
              <div className="text-sm font-black">🙋 加入朋友的房間</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value)}
                  placeholder="4 碼房號 (例 8842)"
                  className="surface-card rounded-xl px-3 py-2.5 text-xs font-bold outline-none"
                />
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="你的暱稱"
                  className="surface-card rounded-xl px-3 py-2.5 text-xs outline-none"
                />
              </div>
              <button
                type="button"
                disabled={roomLoading || !joinCodeInput.trim()}
                onClick={async () => {
                  const ok = await joinRoom(joinCodeInput, nicknameInput || '吃貨夥伴');
                  if (ok) setSearchParams({ room: joinCodeInput.trim() });
                }}
                className="surface-card w-full rounded-2xl py-3 text-xs font-extrabold"
                style={{ borderColor: 'var(--brand-primary)', color: 'var(--brand-primary)' }}
              >
                ⚡ 進入房間一起投票
              </button>
            </div>

            {roomError && <p className="text-center text-xs font-bold text-rose-400">⚠️ {roomError}</p>}
          </div>
        ) : room.status === 'waiting' ? (
          <div className="surface-card space-y-4 rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold" style={{ color: 'var(--text-sub)' }}>
                  即時共決房號
                </div>
                <div className="text-3xl font-black tracking-wider" style={{ color: 'var(--brand-primary)' }}>
                  #{room.roomCode}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQr((v) => !v)}
                className="surface-card flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
              >
                <QrCode size={15} />
                <span>{showQr ? '隱藏 QR' : '進房 QR'}</span>
              </button>
            </div>

            {showQr && qrDataUrl && (
              <div className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 text-slate-900">
                <img src={qrDataUrl} alt="Room QR" className="h-44 w-44" />
                <span className="text-[11px] font-bold">同桌朋友打開相機掃描秒進房</span>
              </div>
            )}

            {/* 一鍵丟 LINE 群組邀請 */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={buildLineShareUrl(room.roomCode, room.candidates.length)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#06C755] py-2.5 text-xs font-black text-white"
              >
                <Share2 size={14} />
                <span>丟 LINE 群組揪人</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(getRoomShareUrl(room.roomCode)).catch(() => { });
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="surface-card flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-bold"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? '已複製連結' : '複製房間連結'}</span>
              </button>
            </div>

            {/* 線上等候成員列表 */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold">👥 大廳已就緒食客（{room.players.length} 人）</div>
              <div className="flex flex-wrap gap-2">
                {room.players.map((p) => (
                  <span key={p.id} className="surface-card flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold">
                    <span>{p.avatar}</span>
                    <span>{p.name}</span>
                  </span>
                ))}
              </div>
            </div>

            {isHost ? (
              <button type="button" onClick={startRoomVoting} className="brand-btn w-full rounded-2xl py-3.5 text-sm font-black">
                🚀 人齊了！全員開始同步盲投
              </button>
            ) : (
              <p className="text-center text-xs font-bold text-amber-400">⏳ 等待房主按下開始投票...</p>
            )}

            <button
              type="button"
              onClick={() => {
                leaveRoom();
                setSearchParams({});
              }}
              className="w-full text-center text-xs underline"
              style={{ color: 'var(--text-sub)' }}
            >
              離開房間
            </button>
          </div>
        ) : room.status === 'voting' ? (
          <div className="space-y-3">
            <div className="surface-card flex items-center justify-between rounded-2xl p-3.5">
              <div className="text-xs font-extrabold">
                🔒 房號 #{room.roomCode} · 已交卷 {room.votedCount}/{room.players.length} 人
              </div>
              <div className="flex gap-1">
                {room.players.map((p) => (
                  <span
                    key={p.id}
                    title={`${p.name} ${p.hasVoted ? '已交卷' : '思考中'}`}
                    className="rounded-full px-2 py-0.5 text-xs"
                    style={{
                      backgroundColor: p.hasVoted ? 'rgba(16,185,129,0.25)' : 'var(--bg-surface)',
                    }}
                  >
                    {p.avatar}
                    {p.hasVoted ? '✓' : ''}
                  </span>
                ))}
              </div>
            </div>

            {meInRoom?.hasVoted ? (
              <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
                <div className="text-3xl">🙌</div>
                <div className="text-base font-black">你已完成秘密投票！</div>
                <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
                  正在等待其他夥伴交卷（全員投完將自動同步揭曉冠軍）...
                </p>
                {isHost && (
                  <button
                    type="button"
                    onClick={revealRoomNow}
                    className="surface-card w-full rounded-xl py-2.5 text-xs font-extrabold text-amber-400"
                  >
                    ⚡ 不等了！房主直接提前開獎
                  </button>
                )}
              </div>
            ) : (
              <>
                {room.candidates.map((store) => {
                  const picked = roomVotes[store.id];
                  return (
                    <div key={store.id} className="surface-card space-y-2 rounded-2xl p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black">{store.name}</span>
                        <span className="text-xs font-bold text-amber-400">⭐ {store.rating.toFixed(1)}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'love', label: '👍 想吃', bg: '#10b981' },
                            { id: 'ok', label: '😐 還行', bg: '#3b82f6' },
                            { id: 'veto', label: '❌ 絕不', bg: '#ef4444' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setRoomVotes((prev) => ({ ...prev, [store.id]: opt.id }))}
                            className="rounded-xl py-2 text-xs font-bold transition"
                            style={{
                              backgroundColor: picked === opt.id ? opt.bg : 'var(--bg-surface)',
                              color: picked === opt.id ? '#fff' : 'var(--text-sub)',
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => submitRoomVote(roomVotes)}
                  className="brand-btn w-full rounded-2xl py-3.5 text-sm font-black"
                >
                  ✅ 送出我的秘密選票！
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {room.ranking?.[0] && (
              <div className="surface-card space-y-3 rounded-3xl p-5 text-center">
                <div className="text-4xl">👑</div>
                <div className="text-xs font-bold text-emerald-400">
                  房號 #{room.roomCode} · {room.players.length} 人連線共識冠軍
                </div>
                <div className="text-2xl font-black">{room.ranking[0].store.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-sub)' }}>
                  👍 {room.ranking[0].loveCount} 想吃 · 😐 {room.ranking[0].okCount} 還行 · ❌ {room.ranking[0].vetoCount} 否決
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenChampionPoster(
                        room.ranking![0].store,
                        room.players.map((p) => `${p.avatar}${p.name}`),
                        `${room.players.length}人連線盲投`,
                        room.ranking![0].loveCount,
                        room.ranking![0].vetoCount
                      )
                    }
                    className="surface-card flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-extrabold text-amber-400"
                  >
                    <ImageIcon size={14} />
                    <span>IG 冠軍限動卡</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDecidedStore(room.ranking![0].store);
                      navigate('/eat');
                    }}
                    className="brand-btn rounded-xl py-2.5 text-xs font-extrabold"
                  >
                    👍 就吃這家！
                  </button>
                </div>
              </div>
            )}

            {room.ranking && (
              <div className="surface-card space-y-2 rounded-2xl p-4">
                <div className="text-xs font-extrabold">📊 全房完整票數榜</div>
                {room.ranking.map((r, i) => (
                  <div key={r.store.id} className="flex items-center justify-between text-xs">
                    <span className="truncate font-bold">
                      #{i + 1} {r.store.name}
                    </span>
                    <span className="shrink-0 text-[11px]" style={{ color: 'var(--text-sub)' }}>
                      👍{r.loveCount} 😐{r.okCount} ❌{r.vetoCount}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                leaveRoom();
                setSearchParams({});
              }}
              className="surface-card w-full rounded-xl py-2.5 text-xs font-bold"
            >
              🔄 開啟新房間
            </button>
          </div>
        )
      ) : mode === 'pk' ? (
        /* ================= 模式 2：8 強 1v1 PK 淘汰賽 ================= */
        champion ? (
          <div className="surface-card space-y-3 rounded-3xl p-6 text-center">
            <div className="text-4xl">🏆</div>
            <div className="text-xs font-bold text-amber-400">最終共決霸主</div>
            <div className="text-xl font-black">{champion.name}</div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleOpenChampionPoster(champion, [playerName || '美食決鬥者'], '8強PK淘汰賽')}
                className="surface-card flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold text-amber-400"
              >
                <ImageIcon size={13} />
                <span>IG 冠軍限動卡</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecidedStore(champion);
                  navigate('/eat');
                }}
                className="brand-btn rounded-xl py-2.5 text-xs font-extrabold"
              >
                👍 就吃冠軍！
              </button>
            </div>
            <button type="button" onClick={startTournament} className="text-xs underline" style={{ color: 'var(--text-sub)' }}>
              再來一局 8 強賽
            </button>
          </div>
        ) : left && right ? (
          <div className="space-y-3">
            <div className="text-center text-xs font-bold" style={{ color: 'var(--text-sub)' }}>
              {activePool.length} 強賽 · 第 {pairIdx + 1} / {Math.floor(activePool.length / 2)} 場（二選一！）
            </div>
            <div className="grid grid-cols-1 gap-3">
              {[left, right].map((candidate, i) => (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => handlePick(candidate)}
                  className="surface-card space-y-1.5 rounded-2xl p-5 text-left transition active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-black text-white"
                      style={{ backgroundColor: i === 0 ? '#f97316' : '#ec4899' }}
                    >
                      {i === 0 ? '紅方選手' : '藍方選手'}
                    </span>
                    <span className="text-xs font-bold text-amber-400">⭐ {candidate.rating.toFixed(1)}</span>
                  </div>
                  <div className="text-lg font-black">{candidate.name}</div>
                  <div className="text-xs" style={{ color: 'var(--text-sub)' }}>
                    {candidate.cuisineTypes.join(' · ')} · {candidate.address}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
            請先在「吃啥推薦」載入周邊店家即可開啟 8 強共決擂台！
          </div>
        )
      ) : /* ================= 模式 3：2~5 人同機傳閱盲投 ================= */
        blindCandidates.length < 3 ? (
          <div className="surface-card rounded-2xl p-6 text-center text-xs" style={{ color: 'var(--text-sub)' }}>
            請先在「吃啥推薦」載入至少 3 間周邊店家即可開啟傳閱盲投！
          </div>
        ) : blindStage === 'setup' ? (
          <div className="surface-card space-y-4 rounded-3xl p-5 text-center">
            <div className="text-3xl">🤝</div>
            <h3 className="text-base font-black">同機傳閱盲投・找出大家最大公約數</h3>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold">參與人數：{playerCount} 人</div>
              <div className="grid grid-cols-4 gap-2">
                {[2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPlayerCount(n)}
                    className="surface-card rounded-xl py-2 text-xs font-black"
                    style={{
                      borderColor: playerCount === n ? 'var(--brand-primary)' : 'var(--border-subtle)',
                      color: playerCount === n ? 'var(--brand-primary)' : 'var(--text-sub)',
                    }}
                  >
                    {n} 人
                  </button>
                ))}
              </div>
            </div>
            <button type="button" onClick={startBlindVoting} className="brand-btn w-full rounded-2xl py-3 text-xs font-black">
              🚀 開始 {playerCount} 人保密盲投
            </button>
          </div>
        ) : blindStage === 'handoff' ? (
          <div className="surface-card space-y-4 rounded-3xl p-6 text-center">
            <EyeOff size={36} className="mx-auto text-amber-400" />
            <div className="text-lg font-black">請把手機交給「第 {currentPlayerIdx + 1} 位」食客</div>
            <button
              type="button"
              onClick={() => setBlindStage('voting')}
              className="brand-btn w-full rounded-2xl py-3 text-xs font-black"
            >
              ✋ 我是第 {currentPlayerIdx + 1} 位，開始秘密投票
            </button>
          </div>
        ) : blindStage === 'voting' ? (
          <div className="space-y-3">
            {blindCandidates.map((store) => {
              const picked = currentVotes[store.id];
              return (
                <div key={store.id} className="surface-card space-y-2 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black">{store.name}</span>
                    <span className="text-xs font-bold text-amber-400">⭐ {store.rating.toFixed(1)}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'love', label: '👍 想吃', bg: '#10b981' },
                        { id: 'ok', label: '😐 還行', bg: '#3b82f6' },
                        { id: 'veto', label: '❌ 絕不', bg: '#ef4444' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCurrentVotes((prev) => ({ ...prev, [store.id]: opt.id }))}
                        className="rounded-xl py-2 text-xs font-bold transition"
                        style={{
                          backgroundColor: picked === opt.id ? opt.bg : 'var(--bg-surface)',
                          color: picked === opt.id ? '#fff' : 'var(--text-sub)',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleSubmitPlayerVote}
              className="brand-btn w-full rounded-2xl py-3 text-xs font-black"
            >
              {currentPlayerIdx + 1 >= playerCount ? '🎉 送出並揭曉大家共識！' : '✅ 鎖定投票，交給下一位'}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {blindRanking[0] && (
              <div className="surface-card space-y-2.5 rounded-3xl p-5 text-center">
                <div className="text-3xl">👑</div>
                <div className="text-xl font-black">{blindRanking[0].store.name}</div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenChampionPoster(
                        blindRanking[0].store,
                        [`${playerCount}位好友同桌盲投`],
                        `${playerCount}人同機盲投`,
                        blindRanking[0].loveCount,
                        blindRanking[0].vetoCount
                      )
                    }
                    className="surface-card flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold text-amber-400"
                  >
                    <ImageIcon size={13} />
                    <span>IG 冠軍限動卡</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyChampion(blindRanking[0].store, `${playerCount}人盲投冠軍`)}
                    className="brand-btn flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-extrabold"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? '已複製' : '複製召集令'}</span>
                  </button>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={() => setBlindStage('setup')}
              className="surface-card w-full rounded-xl py-2.5 text-xs font-bold"
            >
              🔄 重新開啟一局盲投
            </button>
          </div>
        )}

      <SharePosterSheet
        isOpen={isPosterOpen}
        onClose={() => setIsPosterOpen(false)}
        title="🏆 聚餐共決冠軍 9:16 限動海報"
        posterDataUrl={posterUrl}
        filename={`eatwhat-champion-${Date.now()}.png`}
        shareText="今天聚餐全員一致通過吃這家！"
      />
    </div>
  );
};

export default BattlePage;
