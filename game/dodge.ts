import type { DodgeState, Obstacle } from "./types";
import { CANVAS_WIDTH, PLAYER_SIZE } from "./types";

export function createObstacle(level: number): Obstacle {
  const minRadius = 8;
  const maxRadius = 14 + level;
  const radius = minRadius + Math.random() * (maxRadius - minRadius);
  const x = radius + Math.random() * (CANVAS_WIDTH - radius * 2);
  const baseSpeed = 80 + level * 15;
  const speed = baseSpeed + Math.random() * 40;
  return { x, y: -radius, radius, speed };
}

export function updateObstacles(obstacles: Obstacle[], dt: number): Obstacle[] {
  return obstacles.map((o) => ({
    ...o,
    y: o.y + o.speed * dt,
  }));
}

export function checkCollision(
  playerX: number,
  playerY: number,
  obstacles: Obstacle[],
): boolean {
  const halfSize = PLAYER_SIZE / 2;
  for (const o of obstacles) {
    // Circle-rect collision
    const closestX = Math.max(
      playerX - halfSize,
      Math.min(o.x, playerX + halfSize),
    );
    const closestY = Math.max(
      playerY - halfSize,
      Math.min(o.y, playerY + halfSize),
    );
    const dx = o.x - closestX;
    const dy = o.y - closestY;
    if (dx * dx + dy * dy < o.radius * o.radius) {
      return true;
    }
  }
  return false;
}

export function removeOffscreen(
  obstacles: Obstacle[],
  height: number,
): { kept: Obstacle[]; dodged: number } {
  const kept: Obstacle[] = [];
  let dodged = 0;
  for (const o of obstacles) {
    if (o.y - o.radius > height) {
      dodged++;
    } else {
      kept.push(o);
    }
  }
  return { kept, dodged };
}

export function updateDodge(
  state: DodgeState,
  dt: number,
  canvasHeight: number,
): DodgeState {
  const obstacles = updateObstacles(state.obstacles, dt);
  const { kept, dodged } = removeOffscreen(obstacles, canvasHeight);
  return {
    ...state,
    obstacles: kept,
    dodged: state.dodged + dodged,
  };
}

export function initialDodgeState(): DodgeState {
  return {
    player: { x: CANVAS_WIDTH / 2, y: 450 },
    obstacles: [],
    level: 1,
    dodged: 0,
  };
}
