import { useEffect, useRef } from "react";
import type { GameSnapshot } from "../game/engine";
import { isWaveCelebrating, primaryTarget } from "../game/engine";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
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

function drawArenaBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#0c1a3d");
  sky.addColorStop(0.35, "#2563eb");
  sky.addColorStop(0.72, "#7dd3fc");
  sky.addColorStop(1, "#86efac");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(253,224,71,0.85)";
  ctx.beginPath();
  ctx.arc(w * 0.88, h * 0.14, 28, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 5; i++) {
    const cx = ((i * 83 + 17) % 90) / 100;
    const cy = ((i * 41 + 5) % 35) / 100;
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(w * cx, h * cy, 46, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const ground = h * 0.76;
  const hill = ctx.createLinearGradient(0, ground - 40, 0, h);
  hill.addColorStop(0, "#15803d");
  hill.addColorStop(1, "#14532d");
  ctx.fillStyle = hill;
  ctx.fillRect(0, ground, w, h - ground);
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.ellipse(w / 2, ground, w * 0.58, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(134,239,172,0.45)";
  ctx.beginPath();
  ctx.ellipse(w * 0.25, ground + 8, w * 0.18, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.72, ground + 6, w * 0.16, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  const lanes = [
    { x: 0.2, color: "#fbbf24", glow: "rgba(251,191,36,0.35)" },
    { x: 0.5, color: "#f472b6", glow: "rgba(244,114,182,0.35)" },
    { x: 0.8, color: "#38bdf8", glow: "rgba(56,189,248,0.35)" },
  ];
  for (const lane of lanes) {
    const lx = w * lane.x;
    ctx.strokeStyle = lane.glow;
    ctx.lineWidth = 12;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(lx, h * 0.22);
    ctx.lineTo(lx, ground);
    ctx.stroke();
    ctx.strokeStyle = lane.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(lx, h * 0.22);
    ctx.lineTo(lx, ground);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const dangerY = h * 0.7;
  ctx.strokeStyle = "rgba(239,68,68,0.65)";
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath();
  ctx.moveTo(0, dangerY);
  ctx.lineTo(w, dangerY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#fecaca";
  ctx.font = 'bold 14px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("⚠ DANGER LINE — type before snakes cross!", w / 2, dangerY - 12);

  return { ground, dangerY };
}

function drawHero(ctx: CanvasRenderingContext2D, w: number, ground: number) {
  const x = w / 2;
  const y = ground - 8;
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(x, y, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ca8a04";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("⌨", x, y + 9);
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snake: GameSnapshot["snakes"][0],
  focused: boolean,
  typed: string,
) {
  const z = snake.z;
  const displayScale = Math.max(0.58, 0.38 + z * 0.9);
  const labelBoost = z < 0.55 ? 1.05 : 1;
  const groundY = height * (0.22 + snake.y * 0.35);
  const x = width * snake.x + Math.sin(snake.wobble * 3) * 10 * z;
  const y = groundY + height * 0.4 * z;
  const bodyR = (snake.isBoss ? 52 : 40) * displayScale;

  const grad = ctx.createLinearGradient(x - bodyR, y, x + bodyR, y);
  grad.addColorStop(0, `hsl(${snake.hue} 80% 32%)`);
  grad.addColorStop(0.5, `hsl(${snake.hue + 20} 85% 48%)`);
  grad.addColorStop(1, `hsl(${snake.hue + 50} 90% 58%)`);

  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath();
  ctx.ellipse(x, y + bodyR * 0.35, bodyR * 0.9, bodyR * 0.25, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y);
  for (let seg = 4; seg >= 0; seg--) {
    const ox = -seg * bodyR * 0.36;
    ctx.beginPath();
    ctx.ellipse(
      ox,
      Math.sin(seg + snake.wobble) * 5,
      bodyR * 0.48,
      bodyR * 0.4,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(bodyR * 0.38, -bodyR * 0.08, bodyR * 0.44, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#14532d";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(bodyR * 0.48, -bodyR * 0.2, bodyR * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(bodyR * 0.51, -bodyR * 0.2, bodyR * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(bodyR * 0.42, -bodyR * 0.24, bodyR * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.moveTo(bodyR * 0.72, -bodyR * 0.06);
  ctx.lineTo(bodyR * 1.02, 0);
  ctx.lineTo(bodyR * 0.72, bodyR * 0.06);
  ctx.fill();

  const word = snake.word;
  const wordLower = word.toLowerCase();
  const typedLower = typed.toLowerCase();
  const partial = focused && wordLower.startsWith(typedLower);
  const fontPx = Math.round((18 * displayScale + 14) * labelBoost);
  ctx.font = `bold ${fontPx}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  const labelW = Math.max(ctx.measureText(word.toUpperCase()).width, 96) + 36;
  const labelH = 32 * displayScale * labelBoost + 24;
  const labelY = -bodyR * 1.35;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 8;
  ctx.fillStyle = partial ? "rgba(34,197,94,0.95)" : "rgba(15,23,42,0.92)";
  roundRect(ctx, -labelW / 2, labelY, labelW, labelH, 14);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = partial ? "#bbf7d0" : focused ? "#a5f3fc" : "#94a3b8";
  ctx.lineWidth = 3;
  ctx.stroke();

  const upper = word.toUpperCase();
  if (partial && typedLower.length > 0) {
    const done = upper.slice(0, typedLower.length);
    const rest = upper.slice(typedLower.length);
    let tx = -ctx.measureText(upper).width / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(done, tx, labelY + labelH * 0.62);
    tx += ctx.measureText(done).width;
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(rest, tx, labelY + labelH * 0.62);
  } else {
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(upper, 0, labelY + labelH * 0.62);
  }
  if (snake.isBoss) {
    ctx.font = `bold ${11 * displayScale + 10}px sans-serif`;
    ctx.fillStyle = "#fde047";
    ctx.fillText("★ BOSS ★", 0, labelY - 8);
  }
  ctx.restore();
}

function drawCelebration(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  snapshot: GameSnapshot,
  now: number,
) {
  const cleared = snapshot.waveTransitionCleared;
  const next = cleared + 1;
  const t = 1 - (snapshot.waveTransitionEndsAt - now) / 850;

  ctx.fillStyle = "rgba(15,23,42,0.55)";
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + t * 2;
    const r = 60 + t * 40;
    const sx = w / 2 + Math.cos(angle) * r;
    const sy = h * 0.42 + Math.sin(angle) * r * 0.5;
    ctx.font = "24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(i % 3 === 0 ? "⭐" : "✨", sx, sy);
  }

  const panelW = Math.min(w * 0.88, 420);
  const panelH = 150;
  const px = (w - panelW) / 2;
  const py = h * 0.34;
  ctx.fillStyle = "rgba(15,23,42,0.92)";
  roundRect(ctx, px, py, panelW, panelH, 20);
  ctx.fill();
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#6ee7b7";
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(`Wave ${cleared} clear!`, w / 2, py + 52);
  ctx.fillStyle = "#fef08a";
  ctx.font = 'bold 22px "Segoe UI", sans-serif';
  ctx.fillText(`Get ready for Wave ${next}…`, w / 2, py + 92);
  ctx.fillStyle = "#94a3b8";
  ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillText("New snakes coming!", w / 2, py + 122);
}

function drawHitFlash(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  snapshot: GameSnapshot,
  now: number,
) {
  if (snapshot.hitFlashUntil <= now) return;
  const pulse = (snapshot.hitFlashUntil - now) / 420;
  ctx.fillStyle = `rgba(74,222,128,${0.25 * pulse})`;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#86efac";
  ctx.font = `bold ${26 + (1 - pulse) * 12}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(`+${snapshot.lastDefeatPoints} Great!`, w / 2, h * 0.18);
}

type Props = {
  snapshot: GameSnapshot;
  showHud: boolean;
  renderSerial: number;
};

export function GameCanvas({ snapshot, showHud, renderSerial }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const now = performance.now();
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    const { ground } = drawArenaBackground(ctx, w, h);

    const focusId = snapshot.snakes.find((s) =>
      s.word.toLowerCase().startsWith(snapshot.typed.toLowerCase()),
    )?.id;
    const sorted = [...snapshot.snakes].sort((a, b) => a.z - b.z);
    for (const snake of sorted) {
      drawSnake(ctx, w, h, snake, snake.id === focusId, snapshot.typed);
    }

    drawHero(ctx, w, ground);
    drawHitFlash(ctx, w, h, snapshot, now);

    const celebrating = isWaveCelebrating(snapshot, now);
    if (celebrating) {
      drawCelebration(ctx, w, h, snapshot, now);
    } else if (showHud && snapshot.phase === "playing" && snapshot.snakes.length > 0) {
      const target = primaryTarget(snapshot.snakes, snapshot.typed);
      if (target) {
        const label = target.word.toUpperCase();
        const display = snapshot.typed
          ? `Type: ${label}  (${snapshot.typed})`
          : `Type: ${label}`;
        ctx.fillStyle = "rgba(15,23,42,0.88)";
        roundRect(ctx, w * 0.05, 10, w * 0.9, 48, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(52,211,153,0.75)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.font = 'bold 20px "Segoe UI", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(display, w / 2, 42);
      }
    } else if (
      showHud &&
      snapshot.phase === "playing" &&
      snapshot.snakes.length === 0 &&
      !celebrating
    ) {
      ctx.fillStyle = "rgba(15,23,42,0.75)";
      roundRect(ctx, w * 0.12, 14, w * 0.76, 40, 12);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '600 16px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("Snakes on the way…", w / 2, 40);
    }
  }, [snapshot, showHud, renderSerial]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full rounded-2xl"
      aria-label="Snake battle typing arena"
    />
  );
}