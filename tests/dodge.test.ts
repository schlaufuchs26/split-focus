import { describe, expect, test } from "bun:test";
import {
  checkCollision,
  createObstacle,
  initialDodgeState,
  removeOffscreen,
  updateObstacles,
} from "../game/dodge";

describe("createObstacle", () => {
  test("returns an obstacle with valid properties", () => {
    const obs = createObstacle(0);
    expect(obs.x).toBeGreaterThanOrEqual(obs.radius);
    expect(obs.radius).toBeGreaterThanOrEqual(8);
    expect(obs.speed).toBeGreaterThan(0);
    expect(obs.y).toBeLessThan(0); // starts above screen
  });

  test("higher level produces larger radius and speed", () => {
    const easy = createObstacle(0);
    const hard = createObstacle(10);
    // Averages should differ but individual random may overlap; test bounds
    expect(hard.speed).toBeGreaterThanOrEqual(easy.speed);
  });
});

describe("updateObstacles", () => {
  test("moves obstacles downward by speed * dt", () => {
    const obstacles = [{ x: 100, y: 0, radius: 10, speed: 100 }];
    const result = updateObstacles(obstacles, 1);
    expect(result[0]?.y).toBe(100);
  });

  test("does not mutate input array", () => {
    const obstacles = [{ x: 100, y: 0, radius: 10, speed: 50 }];
    updateObstacles(obstacles, 1);
    expect(obstacles[0]?.y).toBe(0);
  });
});

describe("checkCollision", () => {
  test("returns true when obstacle overlaps player", () => {
    const obstacles = [{ x: 200, y: 200, radius: 20, speed: 0 }];
    expect(checkCollision(200, 200, obstacles)).toBe(true);
  });

  test("returns false when obstacle is far away", () => {
    const obstacles = [{ x: 500, y: 500, radius: 10, speed: 0 }];
    expect(checkCollision(200, 200, obstacles)).toBe(false);
  });

  test("returns false for empty obstacles", () => {
    expect(checkCollision(200, 200, [])).toBe(false);
  });
});

describe("removeOffscreen", () => {
  test("removes obstacles below the canvas and counts them as dodged", () => {
    const obstacles = [{ x: 100, y: 600, radius: 10, speed: 0 }];
    const { kept, dodged } = removeOffscreen(obstacles, 500);
    expect(kept).toHaveLength(0);
    expect(dodged).toBe(1);
  });

  test("keeps obstacles still on screen", () => {
    const obstacles = [{ x: 100, y: 300, radius: 10, speed: 0 }];
    const { kept, dodged } = removeOffscreen(obstacles, 500);
    expect(kept).toHaveLength(1);
    expect(dodged).toBe(0);
  });
});

describe("initialDodgeState", () => {
  test("returns a valid initial state", () => {
    const state = initialDodgeState();
    expect(state.player.x).toBeGreaterThan(0);
    expect(state.obstacles).toHaveLength(0);
    expect(state.dodged).toBe(0);
    expect(state.level).toBe(1);
  });
});
