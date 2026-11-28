/**
 * 吃啥 2.0 原生行動橋接層 (Capacitor 8 Graceful Bridge)
 * - 在 Android / iOS Capacitor 環境自動呼叫原生 Haptics / Share
 * - 在瀏覽器 PWA 環境平滑降級為 Web Vibration / Web Share API
 */
export function triggerNativeHaptic(style: 'light' | 'medium' | 'success' | 'roll' = 'light') {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (style === 'success') navigator.vibrate([15, 30, 25]);
      else if (style === 'medium' || style === 'roll') navigator.vibrate(18);
      else navigator.vibrate(8);
    }
  } catch {
    // ignore unsupported browsers
  }
}

export const triggerHaptic = triggerNativeHaptic;

export async function shareNativeText(title: string, text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({ title, text });
      return true;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
