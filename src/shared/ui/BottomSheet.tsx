import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/**
 * 2.0 原生手感底部抽屜原子元件：
 * - 支援 240ms 彈性滑入動畫
 * - 頂部拖曳把手支援手指下拉 > 80px 直接關閉
 * - 支援遮罩點擊與 ESC 關閉
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, children }) => {
  const startYRef = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setDragY(0);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDragStart = (e: React.TouchEvent) => {
    startYRef.current = e.touches[0].clientY;
  };

  const handleDragMove = (e: React.TouchEvent) => {
    if (startYRef.current === null) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) setDragY(dy);
  };

  const handleDragEnd = () => {
    if (dragY > 80) {
      onClose();
    }
    startYRef.current = null;
    setDragY(0);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="sheet-slide-up w-full max-w-[480px] max-h-[86vh] overflow-y-auto rounded-t-3xl border-t px-5 pb-7 pt-2 transition-transform"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 可下拉拖曳關閉的原生拉桿區 */}
        <div
          className="cursor-grab py-2"
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-500/40" />
        </div>

        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-sub)' }}
              aria-label="關閉"
            >
              <X size={16} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
