import QRCode from 'qrcode';
import type { Store } from '@/shared/types';
import type { ExplorerProfile } from '@/features/footprint/footprintEngine';
import type { FoodiePersona } from '@/features/footprint/foodiePersona';

const W = 1080;
const H = 1920;

function drawRoundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function drawQrFooter(
  ctx: CanvasRenderingContext2D,
  shareUrl: string,
  subtitle: string,
  accentColor: string
) {
  drawRoundRect(ctx, 72, 1590, W - 144, 246, 42);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.font = '900 40px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText('🍽️ 吃啥? EatWhat 2.0', 118, 1678);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 28px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(subtitle, 118, 1732);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 24px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText('長按或掃描右側 QR Code 3秒解決吃什麼', 118, 1782);

  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    margin: 1,
    width: 186,
    color: { dark: '#0f172a', light: '#ffffff' },
  });
  const qrImg = await loadImage(qrDataUrl);
  drawRoundRect(ctx, W - 294, 1620, 186, 186, 24);
  ctx.save();
  ctx.clip();
  ctx.drawImage(qrImg, W - 294, 1620, 186, 186);
  ctx.restore();
}

function createBaseCanvas(primaryColor = '#ff6433', secondaryColor = '#f59e0b') {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#0b0e17');
  bgGrad.addColorStop(0.5, '#151928');
  bgGrad.addColorStop(1, '#090b12');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 頂部與右下角柔和品牌光暈
  const glow1 = ctx.createRadialGradient(200, 220, 20, 200, 220, 560);
  glow1.addColorStop(0, `${primaryColor}44`);
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 1450, 20, 880, 1450, 520);
  glow2.addColorStop(0, `${secondaryColor}33`);
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  return { canvas, ctx };
}

/**
 * 1. 🧬 味蕾 DNA 鑑定報告 (9:16 IG / LINE 限動海報)
 */
export async function renderTasteDnaPoster(params: {
  persona: FoodiePersona;
  profile: ExplorerProfile;
  worldIcon: string;
  primaryColor: string;
  secondaryColor: string;
  shareUrl: string;
}): Promise<string> {
  const { persona, profile, worldIcon, primaryColor, secondaryColor, shareUrl } = params;
  const { canvas, ctx } = createBaseCanvas(primaryColor, secondaryColor);

  // 頂部膠囊標籤
  drawRoundRect(ctx, 72, 92, 420, 66, 33);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 28px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(`${worldIcon} 味蕾 DNA 鑑定報告`, 108, 136);

  // 主人格卡片
  const cardGrad = ctx.createLinearGradient(72, 200, W - 72, 650);
  cardGrad.addColorStop(0, primaryColor);
  cardGrad.addColorStop(1, secondaryColor);
  drawRoundRect(ctx, 72, 200, W - 144, 430, 48);
  ctx.fillStyle = cardGrad;
  ctx.fill();

  ctx.font = '120px sans-serif';
  ctx.fillText(persona.badgeEmoji, 118, 360);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '800 30px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(`Lv.${profile.level} · ${profile.title}`, 118, 435);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(persona.personaTitle, 118, 520);

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '600 28px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(persona.tagline.slice(0, 26), 118, 578);

  // 料理偏好能量條區
  drawRoundRect(ctx, 72, 680, W - 144, 560, 42);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 38px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText('🧬 專屬料理偏好圖譜', 118, 756);

  persona.topCuisines.slice(0, 4).forEach((item, idx) => {
    const baseY = 835 + idx * 102;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 32px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(item.cuisine, 118, baseY);

    ctx.fillStyle = primaryColor;
    ctx.textAlign = 'right';
    ctx.fillText(`${item.pct}%`, W - 118, baseY);
    ctx.textAlign = 'left';

    drawRoundRect(ctx, 118, baseY + 18, W - 236, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();

    const barW = Math.max(48, ((W - 236) * item.pct) / 100);
    drawRoundRect(ctx, 118, baseY + 18, barW, 24, 12);
    ctx.fillStyle = primaryColor;
    ctx.fill();
  });

  // 數據統計雙格
  const unlockedCount = profile.badges.filter((b) => b.unlocked).length;
  const stats = [
    { label: '累計踩點打卡', val: `${persona.visitedCount} 間` },
    { label: '解鎖美食徽章', val: `${unlockedCount} / ${profile.badges.length}` },
    { label: '吃貨經驗值', val: `${profile.exp} EXP` },
  ];
  stats.forEach((st, idx) => {
    const boxW = (W - 144 - 40) / 3;
    const x = 72 + idx * (boxW + 20);
    drawRoundRect(ctx, x, 1285, boxW, 255, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 26px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(st.label, x + 32, 1365);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(st.val, x + 32, 1465);
  });

  await drawQrFooter(ctx, shareUrl, '快來測測你的專屬吃貨人格與周邊神店！', primaryColor);
  return canvas.toDataURL('image/png');
}

/**
 * 2. 🎞️ 拍立得精選四宮格海報 (9:16 IG / LINE 限動海報)
 */
export async function renderPolaroidPoster(params: {
  stores: Store[];
  primaryColor: string;
  secondaryColor: string;
  shareUrl: string;
}): Promise<string> {
  const { stores, primaryColor, secondaryColor, shareUrl } = params;
  const { canvas, ctx } = createBaseCanvas(primaryColor, secondaryColor);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText('🎞️ 我的拍立得美食手札', 72, 155);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 28px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(`精選 ${Math.min(4, stores.length)} 間私房必吃回憶 · ${new Date().toLocaleDateString('zh-TW')}`, 72, 210);

  const items = stores.slice(0, 4);
  const cardW = 446;
  const cardH = 610;

  for (let i = 0; i < items.length; i++) {
    const s = items[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 72 + col * (cardW + 44);
    const y = 270 + row * (cardH + 44);

    // 拍立得白相紙外框
    drawRoundRect(ctx, x, y, cardW, cardH, 24);
    ctx.fillStyle = '#f8f5f0';
    ctx.fill();

    // 照片框
    drawRoundRect(ctx, x + 26, y + 26, cardW - 52, cardW - 52, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();

    if (s.photos?.[0]) {
      try {
        const img = await loadImage(s.photos[0]);
        ctx.save();
        drawRoundRect(ctx, x + 26, y + 26, cardW - 52, cardW - 52, 16);
        ctx.clip();
        // cover 裁切
        const scale = Math.max((cardW - 52) / img.width, (cardW - 52) / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, x + 26 + (cardW - 52 - dw) / 2, y + 26 + (cardW - 52 - dh) / 2, dw, dh);
        ctx.restore();
      } catch {
        // fallback icon
      }
    } else {
      ctx.font = '96px sans-serif';
      ctx.fillText('🍽️', x + 165, y + 255);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 32px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(s.name.slice(0, 11), x + 28, y + cardW + 32);

    ctx.fillStyle = '#d97706';
    ctx.font = '800 25px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(`⭐ ${s.rating.toFixed(1)} · ${s.cuisineTypes[0] || '私房推薦'}`, x + 28, y + cardW + 76);

    ctx.fillStyle = '#475569';
    ctx.font = '600 22px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText((s.userNote || s.address || '必吃口袋名單').slice(0, 16), x + 28, y + cardW + 116);
  }

  await drawQrFooter(ctx, shareUrl, '把每一餐的美好都收進拍立得手札！', primaryColor);
  return canvas.toDataURL('image/png');
}

/**
 * 3. 🏆 多人共決冠軍召集海報 (9:16 IG / LINE 限動海報)
 */
export async function renderChampionPoster(params: {
  winner: Store;
  voterNames: string[];
  loveCount?: number;
  vetoCount?: number;
  modeLabel: string;
  primaryColor: string;
  secondaryColor: string;
  shareUrl: string;
}): Promise<string> {
  const { winner, voterNames, loveCount, vetoCount, modeLabel, primaryColor, secondaryColor, shareUrl } = params;
  const { canvas, ctx } = createBaseCanvas(primaryColor, secondaryColor);

  ctx.textAlign = 'center';
  ctx.font = '150px sans-serif';
  ctx.fillText('👑', W / 2, 290);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 38px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(`⚔️ ${modeLabel}・最終決議`, W / 2, 380);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 74px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText('今天全員決定吃這家！', W / 2, 480);

  // 冠軍大卡
  drawRoundRect(ctx, 84, 560, W - 168, 680, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(winner.name.slice(0, 12), W / 2, 710);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 42px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText(`⭐ ${winner.rating.toFixed(1)}  ·  ${winner.cuisineTypes.join(' / ')}`, W / 2, 800);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 32px "Outfit", "Noto Sans TC", sans-serif';
  ctx.fillText((winner.address || '周邊人氣精選').slice(0, 24), W / 2, 875);

  if (loveCount !== undefined) {
    drawRoundRect(ctx, 210, 940, W - 420, 92, 46);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.font = '800 34px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(`👍 ${loveCount} 票想吃 · ❌ ${vetoCount ?? 0} 票否決`, W / 2, 998);
  }

  if (voterNames.length > 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 28px "Outfit", "Noto Sans TC", sans-serif';
    ctx.fillText(`共同見證食客：${voterNames.slice(0, 6).join(' · ')}`, W / 2, 1145);
  }

  ctx.textAlign = 'left';
  await drawQrFooter(ctx, shareUrl, '聚餐別再說隨便！30 秒連線盲投選出冠軍', primaryColor);
  return canvas.toDataURL('image/png');
}

/**
 * 喚起手機原生圖片分享 (IG 限動 / LINE / Threads) 或電腦版直接下載高清 PNG
 */
export async function shareOrDownloadPoster(
  dataUrl: string,
  filename: string,
  title: string,
  text: string
): Promise<'shared' | 'downloaded'> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const file = new File([blob], filename, { type: 'image/png' });

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({ title, text, files: [file] });
    return 'shared';
  }

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return 'downloaded';
}
