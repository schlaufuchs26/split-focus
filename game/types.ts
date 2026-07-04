export interface Position {
  x: number;
  y: number;
}

export interface Obstacle {
  x: number;
  y: number;
  radius: number;
  speed: number;
}

export interface DodgeState {
  player: Position;
  obstacles: Obstacle[];
  level: number;
  dodged: number;
}

export interface TypingState {
  targetWord: string;
  currentInput: string;
  timerProgress: number; // 0 to 1, depletes
  completedWords: number;
}

export type GamePhase = "idle" | "playing" | "gameover";

export interface GameState {
  phase: GamePhase;
  lives: number;
  score: number;
  elapsed: number;
  dodge: DodgeState;
  typing: TypingState;
}

export const PLAYER_SIZE = 20;
export const PLAYER_SPEED = 200; // pixels per second
export const GAME_DURATION = 60; // seconds
export const MAX_LIVES = 3;
export const CANVAS_WIDTH = 380;
export const CANVAS_HEIGHT = 500;
