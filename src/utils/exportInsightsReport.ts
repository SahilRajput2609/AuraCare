import type { JournalEntry, MoodEntry, MoodType } from '../types/auracare';

export interface ChartPoint {
  day: string;
  score: number;
  mood: MoodType;
}

export interface ReportPayload {
  dominantMood: MoodType;
  totalCheckIns: number;
  streakDays: number;
  chartData: ChartPoint[];
  moods: MoodEntry[];
  journalEntries: JournalEntry[];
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

function renderReportCanvas(payload: ReportPayload): HTMLCanvasElement {
  const width = 1200;
  const padding = 56;
  const innerWidth = width - padding * 2;
  const visibleEntries = payload.journalEntries.slice(0, 5);

  // Measure dynamic height needed for journal entries
  const probeCanvas = document.createElement('canvas');
  const probeCtx = probeCanvas.getContext('2d');
  let journalHeight = 96;
  const wrappedEntries: { entry: JournalEntry; lines: string[] }[] = [];

  if (probeCtx) {
    probeCtx.font = '400 20px "DM Sans", system-ui, sans-serif';
    for (const entry of visibleEntries) {
      const lines = wrapText(probeCtx, entry.content, innerWidth - 64).slice(0, 4);
      wrappedEntries.push({ entry, lines });
      journalHeight += 74 + lines.length * 28 + 22;
    }
  }
  if (visibleEntries.length === 0) {
    journalHeight += 56;
  }

  const height = Math.max(1180, 740 + journalHeight + 80);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context');
  }

  // Background
  ctx.fillStyle = '#F8F7FF';
  ctx.fillRect(0, 0, width, height);

  // Header Banner
  drawRoundedRect(ctx, padding, 48, innerWidth, 148, 28);
  ctx.fillStyle = '#7C3AED';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 36px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('AuraCare Wellbeing Report', padding + 36, 112);

  ctx.fillStyle = '#EDE9FE';
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillText(
    `Personal Mood & Journal Summary  ·  Generated ${dateStr}`,
    padding + 36,
    154
  );

  // 3 Summary Cards
  const cardY = 224;
  const cardGap = 20;
  const cardW = (innerWidth - cardGap * 2) / 3;
  const stats = [
    { label: 'Dominant Mood', value: payload.dominantMood },
    { label: 'Mood Check-Ins', value: `${payload.totalCheckIns} logged` },
    { label: 'Active Streak', value: `${payload.streakDays}-day streak` },
  ];

  stats.forEach((stat, idx) => {
    const cx = padding + idx * (cardW + cardGap);
    drawRoundedRect(ctx, cx, cardY, cardW, 118, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#EDE9FE';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#6B7280';
    ctx.font = '600 17px "DM Sans", system-ui, sans-serif';
    ctx.fillText(stat.label, cx + 26, cardY + 44);

    ctx.fillStyle = '#1E1B4B';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(stat.value, cx + 26, cardY + 86);
  });

  // Mood Trend Bar Chart Card
  const chartCardY = 368;
  const chartCardH = 310;
  drawRoundedRect(ctx, padding, chartCardY, innerWidth, chartCardH, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#EDE9FE';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#1E1B4B';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Mood This Week', padding + 32, chartCardY + 48);

  ctx.fillStyle = '#6B7280';
  ctx.font = '500 17px "DM Sans", system-ui, sans-serif';
  ctx.fillText('7-day emotional trend', padding + 32, chartCardY + 76);

  const barAreaLeft = padding + 54;
  const barAreaWidth = innerWidth - 108;
  const colW = barAreaWidth / payload.chartData.length;
  const barW = 54;
  const baseLineY = chartCardY + 244;
  const maxBarH = 132;

  payload.chartData.forEach((pt, idx) => {
    const centerX = barAreaLeft + colW * idx + colW / 2;
    const barX = centerX - barW / 2;
    const barH = Math.max(26, (Math.min(100, pt.score) / 100) * maxBarH);
    const barY = baseLineY - barH;

    drawRoundedRect(ctx, barX, barY, barW, barH, 12);
    ctx.fillStyle = idx === payload.chartData.length - 1 ? '#7C3AED' : '#C4B5FD';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7C3AED';
    ctx.font = '600 14px "DM Sans", system-ui, sans-serif';
    ctx.fillText(pt.mood, centerX, barY - 10);

    ctx.fillStyle = '#4B5563';
    ctx.font = '600 17px "DM Sans", system-ui, sans-serif';
    ctx.fillText(pt.day, centerX, baseLineY + 30);
  });
  ctx.textAlign = 'left';

  // Journal Entries Card
  const journalCardY = chartCardY + chartCardH + 26;
  drawRoundedRect(ctx, padding, journalCardY, innerWidth, journalHeight, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#EDE9FE';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#1E1B4B';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Journal Reflections', padding + 32, journalCardY + 48);

  let cursorY = journalCardY + 90;

  if (wrappedEntries.length === 0) {
    ctx.fillStyle = '#6B7280';
    ctx.font = '400 19px "DM Sans", system-ui, sans-serif';
    ctx.fillText('No journal reflections recorded yet.', padding + 32, cursorY + 12);
  } else {
    wrappedEntries.forEach(({ entry, lines }, idx) => {
      if (idx > 0) {
        ctx.strokeStyle = '#F3F0FF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding + 32, cursorY - 14);
        ctx.lineTo(padding + innerWidth - 32, cursorY - 14);
        ctx.stroke();
      }

      const formattedDate = new Date(entry.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      ctx.fillStyle = '#7C3AED';
      ctx.font = '600 16px "DM Sans", system-ui, sans-serif';
      ctx.fillText(`${entry.mood}  ·  ${formattedDate}`, padding + 32, cursorY + 10);

      ctx.fillStyle = '#1E1B4B';
      ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(entry.title, padding + 32, cursorY + 42);

      ctx.fillStyle = '#4B5563';
      ctx.font = '400 19px "DM Sans", system-ui, sans-serif';
      lines.forEach((line, lIdx) => {
        ctx.fillText(line, padding + 32, cursorY + 74 + lIdx * 28);
      });

      cursorY += 74 + lines.length * 28 + 22;
    });
  }

  // Footer
  ctx.fillStyle = '#6B7280';
  ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
  ctx.fillText(
    'Private personal summary · Generated on-device by AuraCare',
    padding,
    height - 28
  );

  return canvas;
}

function buildPdfFromCanvas(canvas: HTMLCanvasElement): Blob {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1];
  const binaryStr = atob(base64);
  const jpegBytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    jpegBytes[i] = binaryStr.charCodeAt(i);
  }

  // A4-proportioned PDF page points matching canvas aspect ratio
  const pageWidth = 595.28;
  const pageHeight = Number(((canvas.height / canvas.width) * pageWidth).toFixed(2));

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLength += b.length;
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  offsets.push(byteLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(byteLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(byteLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  offsets.push(byteLength);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const contentStream = `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Im0 Do Q\n`;
  offsets.push(byteLength);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefOffset = byteLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i++) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const total = new Uint8Array(byteLength);
  let cursor = 0;
  for (const part of chunks) {
    total.set(part, cursor);
    cursor += part.length;
  }

  return new Blob([total], { type: 'application/pdf' });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadInsightsReport(
  payload: ReportPayload,
  format: 'pdf' | 'png' = 'pdf'
): Promise<void> {
  const canvas = renderReportCanvas(payload);
  const stamp = new Date().toISOString().slice(0, 10);

  if (format === 'png') {
    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!pngBlob) throw new Error('Failed to create report image');
    triggerDownload(pngBlob, `auracare-insights-${stamp}.png`);
    return;
  }

  const pdfBlob = buildPdfFromCanvas(canvas);
  triggerDownload(pdfBlob, `auracare-insights-${stamp}.pdf`);
}
