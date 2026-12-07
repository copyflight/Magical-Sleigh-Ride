import {
  getNodeImagePlate,
  KEEPSAKES,
  STORY_NODES,
  StoryNode,
} from '../data/storyData';

export interface PostcardOptions {
  endingNode: StoryNode;
  history: string[];
  collectedKeepsakes: string[];
  unlockedEndings: string[];
  theme?: 'cream' | 'midnight';
  familyReaders?: string[];
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderKeepsakePostcard({
  endingNode,
  history,
  collectedKeepsakes,
  unlockedEndings,
  theme = 'cream',
  familyReaders,
}: PostcardOptions): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font-readiness issues
    }
  }

  const width = 1400;
  const height = 940;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context for postcard');
  }

  const isDark = theme === 'midnight';
  const bg = isDark ? '#0E141B' : '#FBF9F5';
  const cardBg = isDark ? '#141C25' : '#FFFFFF';
  const textPrimary = isDark ? '#F5F2EB' : '#1C1917';
  const textSecondary = isDark ? '#CBD5E1' : '#44403C';
  const textMuted = isDark ? '#94A3B8' : '#78716C';
  const borderCol = isDark ? '#273445' : '#E7E0D4';
  const crimson = isDark ? '#F87171' : '#991B1B';
  const pine = isDark ? '#4ADE80' : '#166534';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle airmail holiday perimeter stripe (crimson & pine dashes)
  const stripeInset = 18;
  const dashW = 28;
  const gapW = 14;
  ctx.save();
  for (let x = stripeInset; x < width - stripeInset; x += dashW + gapW) {
    const isRed = Math.floor(x / (dashW + gapW)) % 2 === 0;
    ctx.fillStyle = isRed ? crimson : pine;
    ctx.globalAlpha = isDark ? 0.55 : 0.7;
    const segW = Math.min(dashW, width - stripeInset - x);
    ctx.fillRect(x, stripeInset, segW, 5);
    ctx.fillRect(x, height - stripeInset - 5, segW, 5);
  }
  for (let y = stripeInset; y < height - stripeInset; y += dashW + gapW) {
    const isRed = Math.floor(y / (dashW + gapW)) % 2 === 0;
    ctx.fillStyle = isRed ? pine : crimson;
    ctx.globalAlpha = isDark ? 0.55 : 0.7;
    const segH = Math.min(dashW, height - stripeInset - y);
    ctx.fillRect(stripeInset, y, 5, segH);
    ctx.fillRect(width - stripeInset - 5, y, 5, segH);
  }
  ctx.restore();

  // Inner Postcard Surface
  const pad = 42;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 18);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = borderCol;
  ctx.stroke();

  // Left Illustration Panel
  const innerPad = 36;
  const imgX = cardX + innerPad;
  const imgY = cardY + innerPad;
  const imgW = 636;
  const imgH = cardH - innerPad * 2;

  const plate = getNodeImagePlate(endingNode);
  const loadedImg = await loadImage(plate.src);

  ctx.save();
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 12);
  ctx.clip();

  if (loadedImg) {
    // Cover crop
    const imgRatio = loadedImg.width / loadedImg.height;
    const boxRatio = imgW / imgH;
    let drawW = imgW;
    let drawH = imgH;
    let drawX = imgX;
    let drawY = imgY;

    if (imgRatio > boxRatio) {
      drawH = imgH;
      drawW = imgH * imgRatio;
      drawX = imgX - (drawW - imgW) / 2;
    } else {
      drawW = imgW;
      drawH = imgW / imgRatio;
      drawY = imgY - (drawH - imgH) / 2;
    }
    ctx.drawImage(loadedImg, drawX, drawY, drawW, drawH);
  } else {
    const grad = ctx.createLinearGradient(imgX, imgY, imgX, imgY + imgH);
    grad.addColorStop(0, '#1C2534');
    grad.addColorStop(1, '#0E141B');
    ctx.fillStyle = grad;
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }

  // Scrim overlay at bottom of plate
  const scrim = ctx.createLinearGradient(imgX, imgY + imgH - 220, imgX, imgY + imgH);
  scrim.addColorStop(0, 'rgba(0,0,0,0)');
  scrim.addColorStop(1, 'rgba(0,0,0,0.82)');
  ctx.fillStyle = scrim;
  ctx.fillRect(imgX, imgY + imgH - 220, imgW, 220);

  ctx.fillStyle = 'rgba(245, 242, 235, 0.78)';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${endingNode.chapterNumber.toUpperCase()}  ·  ${endingNode.location.toUpperCase()}`,
    imgX + 26,
    imgY + imgH - 64
  );

  ctx.fillStyle = '#FBF9F5';
  ctx.font = 'italic 19px "Lora", Georgia, serif';
  const captionLines = wrapText(ctx, plate.caption, imgW - 52).slice(0, 2);
  captionLines.forEach((line, idx) => {
    ctx.fillText(line, imgX + 26, imgY + imgH - 34 + idx * 24);
  });
  ctx.restore();

  // Frame stroke around image
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 12);
  ctx.lineWidth = 1;
  ctx.strokeStyle = borderCol;
  ctx.stroke();

  // Vertical Hairline Divider (classic postcard back/front hybrid split)
  const rightX = imgX + imgW + 42;
  const rightW = cardX + cardW - innerPad - rightX;

  ctx.beginPath();
  ctx.moveTo(imgX + imgW + 21, cardY + innerPad);
  ctx.lineTo(imgX + imgW + 21, cardY + cardH - innerPad);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Postage Stamp Top-Right
  const stampW = 122;
  const stampH = 86;
  const stampX = rightX + rightW - stampW;
  const stampY = cardY + innerPad;

  ctx.save();
  ctx.strokeStyle = crimson;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(stampX, stampY, stampW, stampH);
  ctx.setLineDash([]);
  ctx.strokeRect(stampX + 6, stampY + 6, stampW - 12, stampH - 12);

  ctx.fillStyle = crimson;
  ctx.textAlign = 'center';
  ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SLEIGH POST', stampX + stampW / 2, stampY + 27);
  ctx.font = '600 14px "Fraunces", Georgia, serif';
  ctx.fillText('30,000 FT', stampX + stampW / 2, stampY + 48);
  ctx.fillStyle = textMuted;
  ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('CONWAY → NUR', stampX + stampW / 2, stampY + 68);
  ctx.restore();

  // Right Column Content
  ctx.textAlign = 'left';
  let cursorY = cardY + innerPad + 16;

  // Kicker
  ctx.fillStyle = crimson;
  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${(endingNode.endingNumber ?? 'ENDING').toUpperCase()}  ·  KEEPSAKE POSTCARD`,
    rightX,
    cursorY
  );
  cursorY += 42;

  // Ending Title
  ctx.fillStyle = textPrimary;
  ctx.font = '600 34px "Fraunces", Georgia, serif';
  const titleText = endingNode.endingTitle ?? endingNode.title;
  const titleLines = wrapText(ctx, titleText, rightW - stampW - 20);
  titleLines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, rightX, cursorY);
    cursorY += 42;
  });

  cursorY = Math.max(cursorY + 6, stampY + stampH + 26);

  // Summary
  ctx.fillStyle = textSecondary;
  ctx.font = '17px "Lora", Georgia, serif';
  const summaryLines = wrapText(
    ctx,
    endingNode.endingSummary ?? endingNode.sceneCaption,
    rightW
  );
  summaryLines.slice(0, 4).forEach((line) => {
    ctx.fillText(line, rightX, cursorY);
    cursorY += 26;
  });

  // Divider
  cursorY += 14;
  ctx.beginPath();
  ctx.moveTo(rightX, cursorY);
  ctx.lineTo(rightX + rightW, cursorY);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1;
  ctx.stroke();
  cursorY += 26;

  // Journey Route Section
  ctx.fillStyle = textMuted;
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('JOURNEY ROUTE TAKEN', rightX, cursorY);
  cursorY += 24;

  const routeTitles = history
    .map((id) => STORY_NODES[id]?.title)
    .filter((t): t is string => Boolean(t));
  const routeString =
    routeTitles.length > 0 ? routeTitles.join('  →  ') : endingNode.title;

  ctx.fillStyle = textPrimary;
  ctx.font = '14px "Plus Jakarta Sans", system-ui, sans-serif';
  const routeLines = wrapText(ctx, routeString, rightW).slice(0, 4);
  routeLines.forEach((line) => {
    ctx.fillText(line, rightX, cursorY);
    cursorY += 22;
  });

  // Divider
  cursorY += 14;
  ctx.beginPath();
  ctx.moveTo(rightX, cursorY);
  ctx.lineTo(rightX + rightW, cursorY);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1;
  ctx.stroke();
  cursorY += 26;

  // Keepsakes Collected Section
  ctx.fillStyle = textMuted;
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `KEEPSAKES COLLECTED (${collectedKeepsakes.length} / ${KEEPSAKES.length})`,
    rightX,
    cursorY
  );
  cursorY += 24;

  const collectedObjects = KEEPSAKES.filter((k) =>
    collectedKeepsakes.includes(k.id)
  );

  if (collectedObjects.length === 0) {
    ctx.fillStyle = textMuted;
    ctx.font = 'italic 14px "Lora", Georgia, serif';
    ctx.fillText(
      'No keepsakes tucked into your coat pocket on this route yet.',
      rightX,
      cursorY
    );
    cursorY += 24;
  } else {
    const names = collectedObjects.map((k) => k.name).join('  ·  ');
    ctx.fillStyle = textSecondary;
    ctx.font = '14px "Plus Jakarta Sans", system-ui, sans-serif';
    const keepsakeLines = wrapText(ctx, names, rightW).slice(0, 4);
    keepsakeLines.forEach((line) => {
      ctx.fillText(line, rightX, cursorY);
      cursorY += 22;
    });
  }

  // Bottom Colophon
  const footerY = cardY + cardH - innerPad;
  ctx.beginPath();
  ctx.moveTo(rightX, footerY - 36);
  ctx.lineTo(rightX + rightW, footerY - 36);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = textPrimary;
  ctx.font = '600 14px "Fraunces", Georgia, serif';
  ctx.fillText('The Magical Ride to the Christmas Market', rightX, footerY - 12);

  ctx.fillStyle = textMuted;
  ctx.font = '12px "Plus Jakarta Sans", system-ui, sans-serif';
  const colophonSub =
    familyReaders && familyReaders.length >= 2
      ? `Read together by ${familyReaders.join(', ')} · ${unlockedEndings.length}/5 Endings`
      : `${unlockedEndings.length} of 5 Endings Discovered · StoryVault by Todd E. Jones`;
  ctx.fillText(colophonSub, rightX, footerY + 8);

  return canvas;
}
