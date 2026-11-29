// Hearth Ledger — charts.
//
// Two small canvas charts, drawn with the plain Canvas API and no
// library: a donut for "where the money went" and bars for the monthly
// trend. Both size themselves to their element and stay sharp on
// high-density screens. If a canvas has no 2d context, they leave it
// blank instead of throwing.

/** Fit a canvas to its CSS size, scaled for the screen's density. */
function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

/**
 * Draw a donut of slices [{label, value, color}] into a canvas.
 * The hole carries `centerTop` and `centerBottom` (two short lines),
 * so the chart says what it is without a legend beside it.
 */
export function drawDonut(canvas, slices, centerTop, centerBottom) {
  const { ctx, width, height } = fitCanvas(canvas);
  if (!ctx) return;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 6;
  const inner = radius * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#e8e0d2";
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    for (const slice of slices) {
      const sweep = (slice.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      angle += sweep;
    }
    // Thin white gaps between slices, so neighbours stay readable.
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    angle = -Math.PI / 2;
    for (const slice of slices) {
      const sweep = (slice.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.stroke();
      angle += sweep;
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = "#fffdf8";
    ctx.fill();
  }
  ctx.fillStyle = "#2b2620";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 22px Georgia, 'Times New Roman', serif";
  ctx.fillText(centerTop, cx, cy - 10);
  ctx.font = "12px -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.fillStyle = "#7a7268";
  ctx.fillText(centerBottom, cx, cy + 12);
}

/**
 * Draw grouped bars: `groups` is [{label, spent, saved}], spending in
 * a warm terracotta, savings in deep green, with the values on top.
 * The tallest bar sets the scale; a faint gridline marks each $1,000.
 */
export function drawBars(canvas, groups) {
  const { ctx, width, height } = fitCanvas(canvas);
  if (!ctx) return;
  const padLeft = 46;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxValue = Math.max(1000, ...groups.flatMap((g) => [g.spent, g.saved]));
  const scale = plotH / (Math.ceil(maxValue / 1000) * 1000);
  const niceMax = Math.ceil(maxValue / 1000) * 1000;

  // Gridlines and their labels, one per $1,000.
  ctx.font = "11px -apple-system, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let v = 0; v <= niceMax; v += 1000) {
    const y = padTop + plotH - v * scale;
    ctx.strokeStyle = "#e8e0d2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillStyle = "#7a7268";
    ctx.fillText("$" + (v / 1000) + "k", padLeft - 6, y);
  }

  const slot = plotW / groups.length;
  const barW = Math.min(26, slot * 0.28);
  groups.forEach((g, i) => {
    const slotX = padLeft + i * slot;
    const spentH = g.spent * scale;
    const savedH = g.saved * scale;
    const spentX = slotX + slot / 2 - barW - 3;
    const savedX = slotX + slot / 2 + 3;
    ctx.fillStyle = "#c96f3f";
    ctx.fillRect(spentX, padTop + plotH - spentH, barW, spentH);
    ctx.fillStyle = "#2f5d3a";
    ctx.fillRect(savedX, padTop + plotH - savedH, barW, savedH);
    ctx.fillStyle = "#2b2620";
    ctx.font = "11px -apple-system, 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("$" + Math.round(g.spent).toLocaleString("en-US"), spentX + barW / 2, padTop + plotH - spentH - 3);
    ctx.fillText("$" + Math.round(g.saved).toLocaleString("en-US"), savedX + barW / 2, padTop + plotH - savedH - 3);
    ctx.fillStyle = "#7a7268";
    ctx.textBaseline = "top";
    ctx.fillText(g.label, slotX + slot / 2, padTop + plotH + 6);
  });
}

/**
 * Draw a slim progress ring for a goal card: a grey track with a
 * coloured arc showing how far toward the target the pot has come.
 */
export function drawRing(canvas, fraction, color) {
  const { ctx, width, height } = fitCanvas(canvas);
  if (!ctx) return;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 5;
  const clamped = Math.max(0, Math.min(1, fraction));
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#e8e0d2";
  ctx.stroke();
  if (clamped > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + clamped * Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.fillStyle = "#2b2620";
  ctx.font = "700 15px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(Math.round(clamped * 100) + "%", cx, cy);
}
