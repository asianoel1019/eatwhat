import React, { useState } from 'react';
import { Share2, Download } from 'lucide-react';
import { BottomSheet } from './BottomSheet';
import { shareOrDownloadPoster } from '@/shared/utils/storyCardRenderer';

interface SharePosterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  posterDataUrl: string | null;
  filename: string;
  shareText: string;
}

export const SharePosterSheet: React.FC<SharePosterSheetProps> = ({
  isOpen,
  onClose,
  title,
  posterDataUrl,
  filename,
  shareText,
}) => {
  const [statusMsg, setStatusMsg] = useState('');

  const handleShare = async () => {
    if (!posterDataUrl) return;
    try {
      const mode = await shareOrDownloadPoster(posterDataUrl, filename, title, shareText);
      setStatusMsg(mode === 'shared' ? '✅ 已開啟系統分享面板！' : '✅ 已下載高清 9:16 限動海報 PNG！');
    } catch {
      // 使用者取消分享面版時不報錯
    }
  };

  const handleDownloadOnly = () => {
    if (!posterDataUrl) return;
    const a = document.createElement('a');
    a.href = posterDataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatusMsg('✅ 已儲存高清 PNG 圖卡至裝置！');
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-3.5">
        {posterDataUrl ? (
          <div className="mx-auto max-w-[250px] overflow-hidden rounded-2xl border shadow-xl" style={{ borderColor: 'var(--border-subtle)' }}>
            <img src={posterDataUrl} alt={title} className="block h-auto w-full" />
          </div>
        ) : (
          <div className="flex h-72 items-center justify-center text-xs font-bold" style={{ color: 'var(--text-sub)' }}>
            ✨ 正在繪製 1080×1920 高清限動海報...
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleDownloadOnly}
            disabled={!posterDataUrl}
            className="surface-card flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-bold disabled:opacity-50"
          >
            <Download size={14} />
            <span>下載高清 PNG</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={!posterDataUrl}
            className="brand-btn flex items-center justify-center gap-1.5 rounded-2xl py-3 text-xs font-black disabled:opacity-50"
          >
            <Share2 size={14} />
            <span>發 IG 限動 / LINE</span>
          </button>
        </div>

        {statusMsg && <p className="text-center text-xs font-bold text-emerald-400">{statusMsg}</p>}
      </div>
    </BottomSheet>
  );
};
