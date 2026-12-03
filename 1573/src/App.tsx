import { GameCanvas } from "./components/GameCanvas";
import { tierForWave, tierLabel } from "./game/words";
import { useGameLoop } from "./hooks/useGameLoop";

const POIDH_URL = "https://poidh.xyz/base/bounty/1573";

function Heart({ filled }: { filled: boolean }) {
  return (
    <span
      className={filled ? "text-rose-400" : "text-slate-600"}
      aria-hidden
    >
      ♥
    </span>
  );
}

function HowToIllustration() {
  return (
    <svg
      viewBox="0 0 320 120"
      className="mx-auto w-full max-w-xs"
      role="img"
      aria-label="Green snake with a big letter A — type A on your keyboard"
    >
      <defs>
        <linearGradient id="snakeGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#4ade80" />
        </linearGradient>
      </defs>
      <ellipse cx="95" cy="78" rx="42" ry="22" fill="url(#snakeGrad)" />
      <ellipse cx="55" cy="82" rx="36" ry="18" fill="url(#snakeGrad)" />
      <circle cx="128" cy="68" r="28" fill="url(#snakeGrad)" stroke="#14532d" />
      <circle cx="136" cy="62" r="6" fill="#fff" />
      <circle cx="138" cy="62" r="3" fill="#111" />
      <rect x="150" y="28" width="100" height="64" rx="12" fill="#0f172a" stroke="#94a3b8" />
      <text
        x="200"
        y="78"
        textAnchor="middle"
        fontSize="48"
        fontWeight="bold"
        fill="#fef08a"
        fontFamily="Segoe UI, sans-serif"
      >
        A
      </text>
      <text
        x="200"
        y="108"
        textAnchor="middle"
        fontSize="11"
        fill="#cbd5e1"
        fontFamily="Segoe UI, sans-serif"
      >
        on the snake
      </text>
      <path
        d="M 255 60 L 285 60"
        stroke="#38bdf8"
        strokeWidth="3"
        markerEnd="url(#arrow)"
      />
      <defs>
        <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
        </marker>
      </defs>
      <rect x="245" y="34" width="58" height="52" rx="8" fill="#1e293b" stroke="#34d399" />
      <text
        x="274"
        y="68"
        textAnchor="middle"
        fontSize="28"
        fontWeight="bold"
        fill="#a7f3d0"
        fontFamily="Segoe UI, sans-serif"
      >
        A
      </text>
    </svg>
  );
}

export default function App() {
  const { snapshot, actions, renderSerial } = useGameLoop();
  const tier = tierForWave(snapshot.wave);

  return (
    <div className="flex min-h-full flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-emerald-300 sm:text-xl">
              Snake Type Battle
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Rail-shooter typing adventure for young learners
            </p>
          </div>
          <a
            href={POIDH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-400/20 sm:text-sm"
          >
            poidh bounty #1573
          </a>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 px-4 py-2">
          <div className="flex flex-wrap gap-3 text-sm sm:gap-4">
            <span>
              Score:{" "}
              <strong className="text-emerald-300">{snapshot.score}</strong>
            </span>
            <span>
              Wave:{" "}
              <strong className="text-sky-300">{snapshot.wave}</strong>
            </span>
            <span>
              Combo:{" "}
              <strong className="text-fuchsia-300">×{snapshot.combo}</strong>
            </span>
            <span className="text-slate-400">{tierLabel(tier)}</span>
          </div>
          <div
            className="flex items-center gap-1 text-xl"
            aria-label={`${snapshot.lives} lives remaining`}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <Heart key={i} filled={i < snapshot.lives} />
            ))}
          </div>
        </div>

        <div className="relative aspect-[16/10] max-h-[min(58vh,560px)] w-full overflow-hidden rounded-2xl border-4 border-emerald-500/30 bg-slate-800 shadow-lg shadow-emerald-900/20">
          <GameCanvas snapshot={snapshot} showHud renderSerial={renderSerial} />

          {snapshot.phase === "menu" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/88 px-4 py-4 text-center">
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                How to play
              </h2>
              <HowToIllustration />
              <p className="max-w-sm text-base font-medium text-emerald-200">
                Type <span className="text-amber-200">A</span> on your keyboard
                to match the letter on the snake!
              </p>
              <p className="max-w-md text-sm text-slate-300">
                Each snake shows a letter or word. Type it before the snake
                crosses the red danger line. We start with easy letters, then
                bigger words. Press Escape to pause.
              </p>
              <button
                type="button"
                onClick={actions.start}
                className="mt-1 rounded-2xl bg-emerald-500 px-10 py-3 text-lg font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400"
              >
                Start game
              </button>
            </div>
          )}

          {snapshot.phase === "paused" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80">
              <p className="text-xl font-semibold">Paused</p>
              <button
                type="button"
                onClick={actions.resume}
                className="rounded-xl bg-sky-500 px-6 py-2 font-semibold text-white hover:bg-sky-400"
              >
                Keep playing
              </button>
            </div>
          )}

          {(snapshot.phase === "gameover" || snapshot.phase === "victory") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/85 p-4 text-center">
              <h2 className="text-2xl font-bold text-white">
                {snapshot.phase === "victory" ? "You win!" : "Nice try!"}
              </h2>
              <p className="text-slate-300">
                Score {snapshot.score} · Best combo ×{snapshot.streakBest}
              </p>
              <button
                type="button"
                onClick={actions.start}
                className="rounded-xl bg-emerald-500 px-6 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Play again
              </button>
            </div>
          )}
        </div>

        {snapshot.phase === "playing" && (
          <motionBar
            typed={snapshot.typed}
            message={snapshot.message}
            onPause={actions.pause}
          />
        )}
      </main>

      <footer className="border-t border-slate-800 px-4 py-3 text-center text-xs text-slate-500">
        Open-source typing game · Built for{" "}
        <a
          href={POIDH_URL}
          className="text-amber-300 underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          poidh bounty #1573
        </a>{" "}
        on Base · MIT License
      </footer>
    </div>
  );
}

function motionBar({
  typed,
  message,
  onPause,
}: {
  typed: string;
  message: string | null;
  onPause: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 text-sm">
      <p className="text-slate-400">
        Keys you pressed:{" "}
        <span className="font-mono text-lg font-bold text-amber-200">
          {typed || "—"}
        </span>
      </p>
      {message && (
        <p className="text-emerald-300" role="status">
          {message}
        </p>
      )}
      <button
        type="button"
        onClick={onPause}
        className="rounded-lg border border-slate-600 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
      >
        Pause (Esc)
      </button>
    </div>
  );
}