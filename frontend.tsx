import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  checkCollision,
  createObstacle,
  initialDodgeState,
  updateDodge,
} from "./game/dodge";
import type { DodgeState, GameState, TypingState } from "./game/types";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GAME_DURATION,
  MAX_LIVES,
  PLAYER_SIZE,
  PLAYER_SPEED,
} from "./game/types";
import { dodgeDifficulty, pickWord, typingDifficulty } from "./game/typing";

const initialTypingState = (): TypingState => ({
  targetWord: pickWord(0),
  currentInput: "",
  timerProgress: 1,
  completedWords: 0,
});

const initialGameState = (): GameState => ({
  phase: "idle",
  lives: MAX_LIVES,
  score: 0,
  elapsed: 0,
  dodge: initialDodgeState(),
  typing: initialTypingState(),
});

const TYPING_TIMER_BASE = 5; // base seconds to deplete word timer

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<GameState>(initialGameState());
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const obstacleTimerRef = useRef<number>(0);

  const [, setRender] = useState(0);
  const forceRender = useCallback(() => setRender((n) => n + 1), []);

  const startGame = useCallback(() => {
    stateRef.current = {
      ...initialGameState(),
      phase: "playing",
    };
    lastTimeRef.current = 0;
    obstacleTimerRef.current = 0;
    forceRender();
    inputRef.current?.focus();
  }, [forceRender]);

  const gameLoop = useCallback(
    (timestamp: number) => {
      const state = stateRef.current;
      if (state.phase !== "playing") return;

      if (lastTimeRef.current === 0) lastTimeRef.current = timestamp;
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = timestamp;

      // Update elapsed
      state.elapsed += dt;
      if (state.elapsed >= GAME_DURATION) {
        state.phase = "gameover";
        forceRender();
        return;
      }

      // Update dodge difficulty level
      const dodgeLvl = dodgeDifficulty(state.elapsed);
      state.dodge.level = dodgeLvl;

      // Spawn obstacles
      obstacleTimerRef.current += dt;
      const spawnInterval = Math.max(0.3, 1.2 - dodgeLvl * 0.1);
      if (obstacleTimerRef.current >= spawnInterval) {
        obstacleTimerRef.current -= spawnInterval;
        state.dodge.obstacles.push(createObstacle(dodgeLvl));
      }

      // Update player position
      const keys = keysRef.current;
      let dx = 0;
      let dy = 0;
      if (keys.has("w") || keys.has("arrowup")) dy -= 1;
      if (keys.has("s") || keys.has("arrowdown")) dy += 1;
      if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
      if (keys.has("d") || keys.has("arrowright")) dx += 1;

      // Normalize diagonal movement
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0) {
        dx /= len;
        dy /= len;
      }

      const player = state.dodge.player;
      player.x += dx * PLAYER_SPEED * dt;
      player.y += dy * PLAYER_SPEED * dt;

      // Clamp to canvas bounds
      const half = PLAYER_SIZE / 2;
      player.x = Math.max(half, Math.min(CANVAS_WIDTH - half, player.x));
      player.y = Math.max(half, Math.min(CANVAS_HEIGHT - half, player.y));

      // Update obstacles
      state.dodge = updateDodge(state.dodge, dt, CANVAS_HEIGHT);

      // Check collisions
      if (checkCollision(player.x, player.y, state.dodge.obstacles)) {
        state.lives--;
        state.dodge.obstacles = [];
        if (state.lives <= 0) {
          state.phase = "gameover";
          forceRender();
          return;
        }
      }

      // Update typing timer
      const typing = state.typing;
      const td = typingDifficulty(state.elapsed);
      typing.timerProgress -= dt / (TYPING_TIMER_BASE + td * 2);
      if (typing.timerProgress <= 0) {
        state.lives--;
        typing.timerProgress = 1;
        typing.currentInput = "";
        typing.targetWord = pickWord(td);
        if (state.lives <= 0) {
          state.phase = "gameover";
          forceRender();
          return;
        }
      }

      // Update score
      state.score = state.dodge.dodged + state.typing.completedWords * 10;

      // Render canvas
      drawCanvas(canvasRef.current, state.dodge);

      rafRef.current = requestAnimationFrame(gameLoop);
    },
    [forceRender],
  );

  useEffect(() => {
    if (stateRef.current.phase === "playing") {
      rafRef.current = requestAnimationFrame(gameLoop);
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [gameLoop]);

  // Re-sync game loop when phase changes via forceRender
  useEffect(() => {
    if (stateRef.current.phase === "playing") {
      lastTimeRef.current = 0;
      rafRef.current = requestAnimationFrame(gameLoop);
    }
  });

  // Keyboard handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = stateRef.current;
      if (state.phase !== "playing") return;

      const key = e.key.toLowerCase();

      // Movement keys tracked in ref
      const movementKeys = [
        "w",
        "a",
        "s",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
      ];
      if (movementKeys.includes(key)) {
        keysRef.current.add(key);
        e.preventDefault();
        return;
      }

      // Typing input
      if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const typing = state.typing;
        if (typing.currentInput.length < typing.targetWord.length) {
          typing.currentInput += key;
          if (typing.currentInput === typing.targetWord) {
            typing.completedWords++;
            const td = typingDifficulty(state.elapsed);
            typing.targetWord = pickWord(td);
            typing.currentInput = "";
            typing.timerProgress = 1;
          }
        }
        e.preventDefault();
        forceRender();
        return;
      }

      // Backspace
      if (key === "backspace") {
        state.typing.currentInput = state.typing.currentInput.slice(0, -1);
        e.preventDefault();
        forceRender();
        return;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [forceRender]);

  const state = stateRef.current;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "12px",
        padding: "16px",
      }}
    >
      <h1 style={{ fontSize: "28px", color: "#ff6b6b", margin: 0 }}>
        Split Focus
      </h1>

      {/* Score bar */}
      <div
        style={{
          display: "flex",
          gap: "24px",
          fontSize: "18px",
          fontWeight: "bold",
        }}
      >
        <span>❤️ {state.lives}</span>
        <span>⭐ {state.score}</span>
        <span>⏱️ {Math.max(0, Math.ceil(GAME_DURATION - state.elapsed))}s</span>
      </div>

      {/* Game area */}
      <div style={{ display: "flex", gap: "12px", alignItems: "stretch" }}>
        {/* Left: Dodge game */}
        <div
          style={{
            border: "2px solid #444",
            borderRadius: "8px",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            style={{ display: "block" }}
          />
        </div>

        {/* Right: Typing game */}
        <div
          style={{
            border: "2px solid #444",
            borderRadius: "8px",
            width: "380px",
            height: `${CANVAS_HEIGHT}px`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            gap: "16px",
            padding: "24px",
            background: "#16213e",
          }}
        >
          {state.phase === "idle" && (
            <button
              type="button"
              onClick={startGame}
              style={{
                padding: "12px 32px",
                fontSize: "20px",
                background: "#ff6b6b",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Start Game
            </button>
          )}

          {state.phase === "gameover" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "24px", marginBottom: "12px" }}>
                Game Over!
              </div>
              <div style={{ fontSize: "18px", marginBottom: "16px" }}>
                Final Score: {state.score}
              </div>
              <button
                type="button"
                onClick={startGame}
                style={{
                  padding: "12px 32px",
                  fontSize: "20px",
                  background: "#ff6b6b",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Play Again
              </button>
            </div>
          )}

          {state.phase === "playing" && (
            <>
              <div style={{ fontSize: "14px", color: "#888" }}>
                Type the word:
              </div>
              <WordDisplay
                target={state.typing.targetWord}
                input={state.typing.currentInput}
              />

              {/* Timer bar */}
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  background: "#333",
                  borderRadius: "4px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${state.typing.timerProgress * 100}%`,
                    height: "100%",
                    background:
                      state.typing.timerProgress > 0.5
                        ? "#51cf66"
                        : state.typing.timerProgress > 0.25
                          ? "#ffd43b"
                          : "#ff6b6b",
                    transition: "width 50ms linear",
                  }}
                />
              </div>

              <div style={{ fontSize: "14px", color: "#888" }}>
                Words: {state.typing.completedWords}
              </div>
            </>
          )}

          {/* Hidden input for mobile keyboards */}
          <input
            ref={inputRef}
            type="text"
            style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
            readOnly
            tabIndex={-1}
          />
        </div>
      </div>

      {state.phase === "idle" && (
        <div
          style={{
            textAlign: "center",
            color: "#888",
            fontSize: "14px",
            maxWidth: "600px",
            lineHeight: 1.5,
          }}
        >
          <strong>How to play:</strong> The screen is split in two. On the left,
          dodge falling obstacles with <strong>WASD</strong>. On the right, type
          the displayed word before the timer runs out. Do both at the same
          time! Survive 60 seconds with your 3 lives.
        </div>
      )}
    </div>
  );
}

function WordDisplay({ target, input }: { target: string; input: string }) {
  const chars = target.split("");
  return (
    <div
      style={{
        fontSize: "32px",
        fontWeight: "bold",
        letterSpacing: "4px",
        fontFamily: "monospace",
      }}
    >
      {chars.map((char, i) => {
        const typed = input[i];
        const color = !typed ? "#555" : typed === char ? "#51cf66" : "#ff6b6b";
        return (
          <span key={i} style={{ color }}>
            {char}
          </span>
        );
      })}
    </div>
  );
}

function drawCanvas(canvas: HTMLCanvasElement | null, dodge: DodgeState) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Background
  ctx.fillStyle = "#16213e";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Obstacles
  for (const obs of dodge.obstacles) {
    ctx.beginPath();
    ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ff6b6b";
    ctx.fill();

    // Glow effect
    ctx.shadowColor = "#ff6b6b";
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Player
  const { x, y } = dodge.player;
  const half = PLAYER_SIZE / 2;
  ctx.fillStyle = "#51cf66";
  ctx.shadowColor = "#51cf66";
  ctx.shadowBlur = 8;
  ctx.fillRect(x - half, y - half, PLAYER_SIZE, PLAYER_SIZE);
  ctx.shadowBlur = 0;
}

const el = document.getElementById("root");
if (el) {
  const root = createRoot(el);
  root.render(<App />);
}
