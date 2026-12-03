import { useEffect, useMemo, useRef, useState } from "react";
import { createGame } from "../game/engine";

export function useGameLoop() {
  const game = useMemo(() => createGame(), []);
  const [renderSerial, bump] = useState(0);
  const lastFrame = useRef(performance.now());

  useEffect(() => {
    let frameId = 0;
    const loop = (now: number) => {
      const delta = Math.min(48, now - lastFrame.current);
      lastFrame.current = now;
      game.tick(delta, now);
      const celebrating = game.snapshot.waveTransitionEndsAt > now;
      if (game.snapshot.phase === "playing" || celebrating) bump((n) => n + 1);
      frameId = requestAnimationFrame(loop);
    };
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [game]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Tab") return;
      const phase = game.snapshot.phase;
      if (["playing", "paused", "menu", "gameover", "victory"].includes(phase)) {
        if (ev.key === " " && phase === "menu") ev.preventDefault();
        if (phase === "playing") {
          ev.preventDefault();
          game.handleKey(ev.key, performance.now());
          bump((n) => n + 1);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game]);

  return {
    snapshot: game.snapshot,
    renderSerial,
    actions: {
      start: () => {
        game.start();
        bump((n) => n + 1);
      },
      pause: () => {
        game.pause();
        bump((n) => n + 1);
      },
      resume: () => {
        game.resume();
        bump((n) => n + 1);
      },
      reset: () => {
        game.reset();
        bump((n) => n + 1);
      },
    },
  };
}