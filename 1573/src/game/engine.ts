import {
  isBossWave,
  pickWord,
  snakeSpeed,
  spawnIntervalMs,
  tierForWave,
} from "./words";

export const maxLives = 5;
export const dangerZ = 0.92;

/** First snake appears partway down the lane so kids see it right away. */
export const firstSnakeProgress = 0.52;

const waveCelebrateMs = 850;

let nextSnakeId = 1;

export type GamePhase = "menu" | "playing" | "paused" | "gameover" | "victory";

export type Snake = {
  id: number;
  word: string;
  progress: number;
  x: number;
  y: number;
  z: number;
  hue: number;
  isBoss: boolean;
  wobble: number;
};

export type GameSnapshot = {
  phase: GamePhase;
  wave: number;
  score: number;
  lives: number;
  combo: number;
  snakes: Snake[];
  typed: string;
  lastHitId: number | null;
  message: string | null;
  powerFreezeUntil: number;
  streakBest: number;
  /** Kid-friendly wave-clear overlay until this timestamp (ms). */
  waveTransitionEndsAt: number;
  waveTransitionCleared: number;
  /** Brief "+pts" / sparkles after defeating a snake. */
  hitFlashUntil: number;
  lastDefeatPoints: number;
};

export type GameActions = {
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  tick: (deltaMs: number, now: number) => void;
  handleKey: (key: string, now: number) => void;
};

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function snakesNeeded(wave: number): number {
  return 4 + Math.floor(wave * 1.5);
}

export function createGame(seed = Date.now()): { snapshot: GameSnapshot } & GameActions {
  const random = mulberry32(seed);
  let spawnTimer = 0;
  let spawnedThisWave = 0;
  let defeatedThisWave = 0;

  const snapshot: GameSnapshot = {
    phase: "menu",
    wave: 1,
    score: 0,
    lives: maxLives,
    combo: 0,
    snakes: [],
    typed: "",
    lastHitId: null,
    message: null,
    powerFreezeUntil: 0,
    streakBest: 0,
    waveTransitionEndsAt: 0,
    waveTransitionCleared: 0,
    hitFlashUntil: 0,
    lastDefeatPoints: 0,
  };

  function spawnSnake(now: number, initialProgress = 0) {
    const word = pickWord(snapshot.wave, random);
    const progress =
      initialProgress > 0 ? initialProgress : random() * 0.08;
    const snake: Snake = {
      id: nextSnakeId++,
      word,
      progress,
      x: 0.15 + random() * 0.7,
      y: 0.1 + random() * 0.25,
      z: Math.min(1, progress),
      hue: 80 + random() * 200,
      isBoss: isBossWave(snapshot.wave) && word.includes(" "),
      wobble: random() * Math.PI * 2,
    };
    snapshot.snakes.push(snake);
    spawnedThisWave += 1;
    if (snake.isBoss) {
      snapshot.message = "Boss snake! Type the whole phrase!";
      snapshot.powerFreezeUntil = now + 900;
    }
  }

  function defeatSnake(id: number, now: number) {
    const index = snapshot.snakes.findIndex((s) => s.id === id);
    if (index === -1) return;
    const snake = snapshot.snakes[index]!;
    snapshot.snakes.splice(index, 1);
    const base =
      snake.word.replace(/\s/g, "").length * 10 + (snake.isBoss ? 80 : 0);
    const points = base + snapshot.combo * 5;
    snapshot.score += points;
    snapshot.combo += 1;
    snapshot.streakBest = Math.max(snapshot.streakBest, snapshot.combo);
    defeatedThisWave += 1;
    snapshot.lastHitId = id;
    snapshot.lastDefeatPoints = points;
    snapshot.hitFlashUntil = now + 420;
    snapshot.message = snake.isBoss
      ? "Boss defeated! You rock!"
      : "Nice typing!";
  }

  function snakeEscaped() {
    snapshot.lives -= 1;
    snapshot.combo = 0;
    snapshot.message = "The snake got too close! Keep typing!";
    if (snapshot.lives <= 0) {
      snapshot.phase = "gameover";
    }
  }

  function beginNextWave(now: number) {
    if (snapshot.wave >= 15) {
      snapshot.phase = "victory";
      snapshot.message = "You beat all the waves! Typing champion!";
      return;
    }
    const next = snapshot.wave + 1;
    snapshot.wave = next;
    defeatedThisWave = 0;
    spawnedThisWave = 0;
    spawnTimer = spawnIntervalMs(next) * 0.65;
    snapshot.typed = "";
    const tier = tierForWave(next);
    snapshot.message =
      tier === "letters"
        ? `Wave ${next}! Type the letters!`
        : `Wave ${next}! Words getting bigger!`;
    spawnSnake(now, firstSnakeProgress);
  }

  function startWaveCelebration(now: number) {
    snapshot.waveTransitionCleared = snapshot.wave;
    snapshot.waveTransitionEndsAt = now + waveCelebrateMs;
    snapshot.message = `Wave ${snapshot.wave} clear!`;
  }

  function maybeFinishCelebration(now: number) {
    if (snapshot.waveTransitionEndsAt <= 0) return false;
    if (now < snapshot.waveTransitionEndsAt) return true;
    snapshot.waveTransitionEndsAt = 0;
    beginNextWave(now);
    return false;
  }

  return {
    snapshot,
    start() {
      Object.assign(snapshot, {
        phase: "playing" as const,
        wave: 1,
        score: 0,
        lives: maxLives,
        combo: 0,
        snakes: [] as Snake[],
        typed: "",
        lastHitId: null,
        message: "Look at the snake — type the letter on your keyboard!",
        powerFreezeUntil: 0,
        streakBest: 0,
        waveTransitionEndsAt: 0,
        waveTransitionCleared: 0,
        hitFlashUntil: 0,
        lastDefeatPoints: 0,
      });
      spawnTimer = 0;
      spawnedThisWave = 0;
      defeatedThisWave = 0;
      const now = Date.now();
      spawnSnake(now, firstSnakeProgress);
    },
    pause() {
      if (snapshot.phase === "playing") snapshot.phase = "paused";
    },
    resume() {
      if (snapshot.phase === "paused") snapshot.phase = "playing";
    },
    reset() {
      snapshot.phase = "menu";
      snapshot.snakes = [];
      snapshot.typed = "";
      snapshot.waveTransitionEndsAt = 0;
    },
    tick(deltaMs: number, now: number) {
      if (snapshot.phase !== "playing") return;

      if (maybeFinishCelebration(now)) {
        return;
      }

      const frozen = now < snapshot.powerFreezeUntil;
      const speed = frozen ? 0 : snakeSpeed(snapshot.wave);

      for (const snake of snapshot.snakes) {
        snake.progress += (speed * deltaMs) / 1000;
        snake.wobble += deltaMs * 0.003;
        snake.z = Math.min(1, snake.progress);
      }

      const escaped = snapshot.snakes.filter((s) => s.z >= dangerZ);
      for (const snake of escaped) {
        snapshot.snakes = snapshot.snakes.filter((s) => s.id !== snake.id);
        snakeEscaped();
        if (snapshot.phase !== "playing") return;
      }

      if (!frozen) {
        spawnTimer += deltaMs;
        const interval = spawnIntervalMs(snapshot.wave);
        const cap = isBossWave(snapshot.wave) ? 2 : 4;
        const need = snakesNeeded(snapshot.wave);
        if (
          spawnTimer >= interval &&
          snapshot.snakes.length < cap &&
          spawnedThisWave < need
        ) {
          spawnSnake(now);
          spawnTimer = 0;
        }
      }

      const need = snakesNeeded(snapshot.wave);
      if (
        defeatedThisWave >= need &&
        snapshot.snakes.length === 0 &&
        snapshot.waveTransitionEndsAt === 0
      ) {
        startWaveCelebration(now);
      }
    },
    handleKey(key: string, now: number) {
      if (snapshot.phase !== "playing") return;
      if (snapshot.waveTransitionEndsAt > now) return;
      if (key === "Escape") {
        snapshot.phase = "paused";
        return;
      }
      if (key === "Backspace") {
        snapshot.typed = snapshot.typed.slice(0, -1);
        return;
      }
      if (key.length !== 1) return;
      const ch = key === " " ? " " : key.toLowerCase();
      if (!/^[a-z ]$/.test(ch)) return;

      snapshot.typed += ch;
      let match: Snake | undefined;
      for (const snake of snapshot.snakes) {
        if (snake.word.toLowerCase().startsWith(snapshot.typed)) {
          match = snake;
          break;
        }
      }
      if (match) {
        if (snapshot.typed === match.word.toLowerCase()) {
          defeatSnake(match.id, now);
          snapshot.typed = "";
        }
      } else {
        snapshot.typed = ch;
        snapshot.combo = 0;
        snapshot.message = "Oops! Try again — match the word on a snake.";
        let retry: Snake | undefined;
        for (const snake of snapshot.snakes) {
          if (snake.word.toLowerCase().startsWith(snapshot.typed)) {
            retry = snake;
            break;
          }
        }
        if (!retry) snapshot.typed = "";
      }
    },
  };
}

/** Closest snake the player should aim for (for HUD). */
export function primaryTarget(
  snakes: Snake[],
  typed: string,
): Snake | undefined {
  const lower = typed.toLowerCase();
  const matching = snakes.filter((s) => s.word.toLowerCase().startsWith(lower));
  if (matching.length > 0) {
    return matching.reduce((a, b) => (a.z > b.z ? a : b));
  }
  if (snakes.length === 0) return undefined;
  return snakes.reduce((a, b) => (a.z > b.z ? a : b));
}

export function isWaveCelebrating(snapshot: GameSnapshot, now = Date.now()): boolean {
  return snapshot.waveTransitionEndsAt > now;
}