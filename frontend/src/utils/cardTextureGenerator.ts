import { PublicMember } from '../types';
import { TierConfig, formatDomainName } from './memberTiers';

const CARD_WIDTH = 1024;
const CARD_HEIGHT = 1440; // Exact 1:1 match with Lanyard FACE_WIDTH (1024) & portrait aspect (1.6 : 2.25)

function loadImage(src: string, crossOrigin = false): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (crossOrigin) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCardBackground(ctx: CanvasRenderingContext2D, tier: TierConfig) {
  // Base dark emerald gradient matching --bg-glass (deep, high-contrast)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT);
  bgGrad.addColorStop(0, '#040d08');
  bgGrad.addColorStop(0.5, '#07170f');
  bgGrad.addColorStop(1, '#040c08');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Subtle tier ambient radial glow
  const glowGrad = ctx.createRadialGradient(
    CARD_WIDTH / 2,
    370,
    24,
    CARD_WIDTH / 2,
    370,
    520
  );
  glowGrad.addColorStop(0, tier.bgSubtle);
  glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Topographic dot & wave pattern matching .mc-bg / .card-bg in index.css
  const tile = 160;
  for (let ox = 0; ox < CARD_WIDTH; ox += tile) {
    for (let oy = 0; oy < CARD_HEIGHT; oy += tile) {
      ctx.fillStyle = 'rgba(110, 231, 183, 0.08)';
      for (const [dx, dy] of [
        [0, 0],
        [80, 0],
        [0, 80],
        [80, 80],
      ]) {
        ctx.beginPath();
        ctx.arc(ox + dx, oy + dy, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(110, 231, 183, 0.07)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox, oy + 40);
      ctx.bezierCurveTo(ox + 25, oy + 28, ox + 55, oy + 28, ox + 80, oy + 40);
      ctx.bezierCurveTo(ox + 105, oy + 52, ox + 135, oy + 52, ox + 160, oy + 40);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(110, 231, 183, 0.05)';
      ctx.beginPath();
      ctx.moveTo(ox, oy + 85);
      ctx.bezierCurveTo(ox + 25, oy + 95, ox + 55, oy + 95, ox + 80, oy + 85);
      ctx.bezierCurveTo(ox + 105, oy + 75, ox + 135, oy + 75, ox + 160, oy + 85);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ox, oy + 125);
      ctx.bezierCurveTo(ox + 25, oy + 111, ox + 55, oy + 111, ox + 80, oy + 125);
      ctx.bezierCurveTo(ox + 105, oy + 139, ox + 135, oy + 139, ox + 160, oy + 125);
      ctx.stroke();
    }
  }

  // Subtle inner frame border in tier color
  ctx.strokeStyle = tier.borderColor;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 22, 22, CARD_WIDTH - 44, CARD_HEIGHT - 44, 44);
  ctx.stroke();
}

function drawHeaderIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isFic: boolean,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isFic) {
    // Graduation cap silhouette
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + 13, y + 2);
    ctx.lineTo(x + 26, y + 8);
    ctx.lineTo(x + 13, y + 14);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 11);
    ctx.lineTo(x + 5, y + 18);
    ctx.quadraticCurveTo(x + 13, y + 22, x + 21, y + 18);
    ctx.lineTo(x + 21, y + 11);
    ctx.stroke();
  } else {
    // Shield check silhouette
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 1);
    ctx.lineTo(x + 22, y + 5);
    ctx.lineTo(x + 22, y + 12);
    ctx.quadraticCurveTo(x + 22, y + 20, x + 12, y + 23);
    ctx.quadraticCurveTo(x + 2, y + 20, x + 2, y + 12);
    ctx.lineTo(x + 2, y + 5);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 12);
    ctx.lineTo(x + 11, y + 15);
    ctx.lineTo(x + 16.5, y + 9.5);
    ctx.stroke();
  }
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -3)}...` : `${last}...`;
  }
  return lines;
}

export async function generateLanyardFrontDataUrl(
  member: PublicMember,
  tier: TierConfig
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawCardBackground(ctx, tier);

  // Header row (kept below the lanyard punch slot)
  const headerY = 156;
  drawHeaderIcon(ctx, 68, headerY - 14, tier.type === 'fic', tier.accentColor);

  ctx.font = '700 28px "JetBrains Mono", "Fira Code", monospace';
  ctx.fillStyle = tier.accentColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    tier.type === 'fic' ? 'LeetVerse Faculty In Charge' : 'LeetVerse Member',
    112,
    headerY
  );

  // Tier pill on top-right
  ctx.font = '700 24px "JetBrains Mono", "Fira Code", monospace';
  const badgeText = tier.badge;
  const badgeW = ctx.measureText(badgeText).width + 42;
  const badgeX = CARD_WIDTH - 64 - badgeW;
  ctx.fillStyle = tier.bgSubtle;
  drawRoundedRect(ctx, badgeX, headerY - 25, badgeW, 50, 25);
  ctx.fill();
  ctx.strokeStyle = tier.borderColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tier.accentColor;
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, badgeX + badgeW / 2, headerY + 1);

  // Avatar
  const avatarX = CARD_WIDTH / 2;
  const avatarY = 374;
  const avatarRadius = 144;

  const photo = member.photoUrl ? await loadImage(member.photoUrl, true) : null;

  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (photo && photo.naturalWidth > 0) {
    // Cover fit inside circle
    const size = avatarRadius * 2;
    const scale = Math.max(size / photo.naturalWidth, size / photo.naturalHeight);
    const drawW = photo.naturalWidth * scale;
    const drawH = photo.naturalHeight * scale;
    ctx.drawImage(photo, avatarX - drawW / 2, avatarY - drawH / 2, drawW, drawH);
  } else {
    const avatarGrad = ctx.createLinearGradient(
      avatarX - avatarRadius,
      avatarY - avatarRadius,
      avatarX + avatarRadius,
      avatarY + avatarRadius
    );
    avatarGrad.addColorStop(0, '#0e2218');
    avatarGrad.addColorStop(1, '#173826');
    ctx.fillStyle = avatarGrad;
    ctx.fillRect(
      avatarX - avatarRadius,
      avatarY - avatarRadius,
      avatarRadius * 2,
      avatarRadius * 2
    );

    ctx.font = '800 112px "Inter", system-ui, sans-serif';
    ctx.fillStyle = tier.accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((member.name?.[0] || '?').toUpperCase(), avatarX, avatarY + 6);
  }
  ctx.restore();

  // Avatar tier ring
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRadius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = tier.ringColor;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Member Name (auto-fit width)
  let cursorY = 595;
  let nameFontSize = 74;
  ctx.font = `800 ${nameFontSize}px "Inter", system-ui, sans-serif`;
  while (ctx.measureText(member.name).width > CARD_WIDTH - 108 && nameFontSize > 44) {
    nameFontSize -= 2;
    ctx.font = `800 ${nameFontSize}px "Inter", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(member.name, CARD_WIDTH / 2, cursorY);

  // Position
  cursorY += 70;
  ctx.font = '600 42px "Inter", system-ui, sans-serif';
  ctx.fillStyle = tier.accentColor;
  ctx.fillText(member.position, CARD_WIDTH / 2, cursorY);

  cursorY += 62;

  // Domain pills
  if (member.domains && member.domains.length > 0 && member.domains[0] !== 'executive') {
    const pills = member.domains.map((d) => {
      const roleInD =
        member.domainRoles?.[d] || (d === member.domain ? member.position : 'Member');
      const isLead = roleInD.toLowerCase().includes('lead');
      return {
        label: `${formatDomainName(d)} (${roleInD})`,
        isLead,
      };
    });

    ctx.font = '600 26px "JetBrains Mono", "Fira Code", monospace';
    const gap = 14;
    const pillH = 52;
    const maxRowW = CARD_WIDTH - 108;

    // Group into centered rows
    const rows: Array<Array<{ label: string; isLead: boolean; w: number }>> = [];
    let currentRow: Array<{ label: string; isLead: boolean; w: number }> = [];
    let currentRowW = 0;

    for (const p of pills) {
      const w = ctx.measureText(p.label).width + 28;
      if (currentRow.length > 0 && currentRowW + gap + w > maxRowW) {
        rows.push(currentRow);
        currentRow = [{ ...p, w }];
        currentRowW = w;
      } else {
        currentRow.push({ ...p, w });
        currentRowW += (currentRow.length > 1 ? gap : 0) + w;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    for (const row of rows.slice(0, 3)) {
      const totalW = row.reduce((acc, item) => acc + item.w, 0) + gap * (row.length - 1);
      let rx = (CARD_WIDTH - totalW) / 2;
      for (const item of row) {
        ctx.fillStyle = item.isLead
          ? 'rgba(52, 211, 153, 0.14)'
          : 'rgba(255, 255, 255, 0.06)';
        drawRoundedRect(ctx, rx, cursorY, item.w, pillH, 26);
        ctx.fill();
        ctx.strokeStyle = item.isLead
          ? 'rgba(52, 211, 153, 0.45)'
          : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = item.isLead ? '#a7f3d0' : '#cbd5e1';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, rx + item.w / 2, cursorY + pillH / 2 + 1);
        rx += item.w + gap;
      }
      cursorY += pillH + 14;
    }
    cursorY += 16;
  }

  // @username • status
  ctx.font = '500 33px "JetBrains Mono", "Fira Code", monospace';
  ctx.fillStyle = 'rgba(167, 243, 208, 0.82)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`@${member.username} • ${member.status}`, CARD_WIDTH / 2, cursorY);

  cursorY += 58;

  // Bio section
  if (member.bio && member.bio.trim()) {
    const bioTop = cursorY;
    ctx.strokeStyle = '#1e3d28';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(72, bioTop);
    ctx.lineTo(CARD_WIDTH - 72, bioTop);
    ctx.stroke();

    ctx.font = '400 38px "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#e2fbe8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxBioLines = Math.max(2, Math.min(5, Math.floor((CARD_HEIGHT - 140 - bioTop) / 56)));
    const lines = wrapTextLines(ctx, member.bio, CARD_WIDTH - 140, maxBioLines);
    let lineY = bioTop + 56;
    for (const line of lines) {
      ctx.fillText(line, CARD_WIDTH / 2, lineY);
      lineY += 54;
    }

    const bioBottom = lineY + 6;
    ctx.beginPath();
    ctx.moveTo(72, bioBottom);
    ctx.lineTo(CARD_WIDTH - 72, bioBottom);
    ctx.stroke();
  }

  // Footer watermark
  ctx.font = '600 26px "JetBrains Mono", "Fira Code", monospace';
  ctx.fillStyle = 'rgba(110, 231, 183, 0.55)';
  ctx.textAlign = 'center';
  ctx.fillText('LEETVERSE • KIIT UNIVERSITY', CARD_WIDTH / 2, CARD_HEIGHT - 64);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

export async function generateLanyardBackDataUrl(
  member: PublicMember,
  tier: TierConfig
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  drawCardBackground(ctx, tier);

  const logo = await loadImage('/logo.png', false);
  const centerX = CARD_WIDTH / 2;
  const centerY = CARD_HEIGHT / 2 - 80;

  if (logo && logo.naturalWidth > 0) {
    const targetW = 240;
    const targetH = (logo.naturalHeight / logo.naturalWidth) * targetW;
    ctx.drawImage(logo, centerX - targetW / 2, centerY - targetH / 2, targetW, targetH);
  } else {
    ctx.font = '800 108px "JetBrains Mono", "Fira Code", monospace';
    ctx.fillStyle = tier.accentColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('<LV/>', centerX, centerY);
  }

  ctx.font = '800 60px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LEETVERSE', centerX, centerY + 184);

  ctx.font = '600 34px "JetBrains Mono", "Fira Code", monospace';
  ctx.fillStyle = tier.accentColor;
  ctx.fillText(`@${member.username}`, centerX, centerY + 252);

  // Tier pill
  ctx.font = '700 26px "JetBrains Mono", "Fira Code", monospace';
  const pillW = ctx.measureText(tier.badge).width + 56;
  ctx.fillStyle = tier.bgSubtle;
  drawRoundedRect(ctx, centerX - pillW / 2, centerY + 306, pillW, 56, 28);
  ctx.fill();
  ctx.strokeStyle = tier.borderColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = tier.accentColor;
  ctx.fillText(tier.badge, centerX, centerY + 335);

  ctx.font = '500 21px "JetBrains Mono", "Fira Code", monospace';
  ctx.fillStyle = 'rgba(110, 231, 183, 0.52)';
  // ctx.fillText('OFFICIAL DIGITAL PASS • CLICK TO FLIP', centerX, CARD_HEIGHT - 72);

  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}
