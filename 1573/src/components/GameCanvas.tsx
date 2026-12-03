import { useEffect, useRef } from "react";
import type { GameSnapshot } from "../game/engine";
import { primaryTarget } from "../game/engine";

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

function drawSnake(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  snake: GameSnapshot["snakes"][0],
  focused: boolean,
  typed: string,
) {
  const z = snake.z;
  const displayScale = 0.35 + z * 0.85;
  const labelBoost = z < 0.55 ? 0.75 / Math.max(displayScale, 0.35) : 1;
  const groundY = height * (0.22 + snake.y * 0.35);
  const x = width * snake.x + Math.sin(snake.wobble * 3) * 12 * z;
  const y = groundY + height * 0.42 * z;
  const bodyR = (snake.isBoss ? 48 : 36) * displayScale;

  const grad = ctx.createLinearGradient(x - bodyR, y, x + bodyR, y);
  grad.addColorStop(0, `hsl(${snake.hue} 75% 35%)`);
  grad.addColorStop(1, `hsl(${snake.hue + 40} 85% 55%)`);

  ctx.save();
  ctx.translate(x, y);
  for (let seg = 4; seg >= 0; seg--) {
    const ox = -seg * bodyR * 0.35;
    ctx.beginPath();
    ctx.ellipse(
      ox,
      Math.sin(seg + snake.wobble) * 4,
      bodyR * 0.45,
      bodyR * 0.38,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(bodyR * 0.35, -bodyR * 0.1, bodyR * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(bodyR * 0.45, -bodyR * 0.18, bodyR * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.arc(bodyR * 0.48, -bodyR * 0.18, bodyR * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.moveTo(bodyR * 0.7, -bodyR * 0.05);
  ctx.lineTo(bodyR * 0.95, 0);
  ctx.lineTo(bodyR * 0.7, bodyR * 0.05);
  ctx.fill();

  const word = snake.word;
  const wordLower = word.toLowerCase();
  const typedLower = typed.toLowerCase();
  const partial = focused && wordLower.startsWith(typedLower);
  const fontPx = Math.round((14 * displayScale + 10) * labelBoost);
  ctx.font = `bold ${fontPx}px "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  const labelW = Math.max(ctx.measureText(word.toUpperCase()).width, 80) + 28;
  const labelH = 28 * displayScale * labelBoost + 20;
  const labelY = -bodyR * 1.1;
  ctx.fillStyle = partial ? "rgba(34,197,94,0.92)" : "rgba(15,23,42,0.88)";
  roundRect(ctx, -labelW / 2, labelY, labelW, labelH, 10);
  ctx.fill();
  ctx.strokeStyle = partial ? "#bbf7d0" : "rgba(148,163,184,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const upper = word.toUpperCase();
  if (partial && typedLower.length > 0) {
    const done = upper.slice(0, typedLower.length);
    const rest = upper.slice(typedLower.length);
    let tx = -ctx.measureText(upper).width / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(done, tx, labelY + labelH * 0.65);
    tx += ctx.measureText(done).width;
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(rest, tx, labelY + labelH * 0.65);
  } else {
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(upper, 0, labelY + labelH * 0.65);
  }
  if (snake.isBoss) {
    ctx.font = `bold ${10 * displayScale + 8}px sans-serif`;
    ctx.fillStyle = "#fde047";
    ctx.fillText("BOSS", 0, labelY - 6);
  }
  ctx.restore();
}

type Props = {
  snapshot: GameSnapshot;
  showHud: boolean;
  /** Bumps each frame while playing so canvas redraws (engine mutates snapshot in place). */
  renderSerial: number;
};

export function GameCanvas({ snapshot, showHud, renderSerial }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1e3a5f");
    sky.addColorStop(0.45, "#3b82f6");
    sky.addColorStop(1, "#86efac");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.15)";
    for (let i = 0; i < 8; i++) {
      const px = ((i * 137) % 100) / 100;
      const py = ((i * 61) % 40) / 100;
      ctx.beginPath();
      ctx.arc(px * w, py * h * 0.5, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    const ground = h * 0.78;
    ctx.fillStyle = "#166534";
    ctx.fillRect(0, ground, w, h - ground);
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(w / 2, ground, w * 0.55, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    const lanes = [
      { x: w * 0.2, color: "#fbbf24" },
      { x: w * 0.5, color: "#f472b6" },
      { x: w * 0.8, color: "#38bdf8" },
    ];
    for (const lane of lanes) {
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(lane.x, h * 0.3);
      ctx.lineTo(lane.x, ground);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const focusId = snapshot.snakes.find((s) =>
      s.word.toLowerCase().startsWith(snapshot.typed.toLowerCase()),
    )?.id;
    const sorted = [...snapshot.snakes].sort((a, b) => a.z - b.z);
    for (const snake of sorted) {
      drawSnake(
        ctx,
        w,
        h,
        snake,
        snake.id === focusId,
        snapshot.typed,
      );
    }

    const heroX = w / 2;
    const heroY = ground - 20;
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(heroX, heroY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", heroX, heroY + 8);

    const dangerY = h * 0.72;
    ctx.strokeStyle = "rgba(239,68,68,0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(0, dangerY);
    ctx.lineTo(w, dangerY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(254,226,226,0.95)";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DANGER LINE — type before snakes cross!", w / 2, dangerY - 10);

    if (showHud && snapshot.phase === "playing") {
      const target = primaryTarget(snapshot.snakes, snapshot.typed);
      const label = target ? target.word.toUpperCase() : "…";
      const display = snapshot.typed
        ? `Type: ${label}  (${snapshot.typed})`
        : `Type: ${label}`;
      ctx.fillStyle = "rgba(15,23,42,0.82)";
      roundRect(ctx, w * 0.06, 12, w * 0.88, 44, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(52,211,153,0.6)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.font = 'bold 18px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(display, w / 2, 42);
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