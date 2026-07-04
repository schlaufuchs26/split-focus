import { describe, expect, test } from "bun:test";
import {
  checkTyping,
  dodgeDifficulty,
  pickWord,
  typingDifficulty,
} from "../game/typing";

describe("pickWord", () => {
  test("returns a string from the pool", () => {
    const word = pickWord(0);
    expect(typeof word).toBe("string");
    expect(word.length).toBeGreaterThan(0);
  });

  test("higher difficulty returns longer words", () => {
    // Run multiple times to account for randomness
    let shortCount = 0;
    let longCount = 0;
    for (let i = 0; i < 100; i++) {
      const easy = pickWord(0);
      const hard = pickWord(3);
      if (easy.length <= 4) shortCount++;
      if (hard.length >= 7) longCount++;
    }
    // Easy words should mostly be short, hard words should mostly be long
    expect(shortCount).toBeGreaterThan(80);
    expect(longCount).toBeGreaterThan(80);
  });
});

describe("checkTyping", () => {
  test('returns "match" for exact match', () => {
    expect(checkTyping("hello", "hello")).toBe("match");
  });

  test('returns "partial" when target starts with input', () => {
    expect(checkTyping("hel", "hello")).toBe("partial");
  });

  test('returns "wrong" when input does not match prefix', () => {
    expect(checkTyping("xyz", "hello")).toBe("wrong");
  });
});

describe("typingDifficulty", () => {
  test("returns 0 for first 15 seconds", () => {
    expect(typingDifficulty(0)).toBe(0);
    expect(typingDifficulty(14)).toBe(0);
  });

  test("returns 1 between 15-30 seconds", () => {
    expect(typingDifficulty(15)).toBe(1);
    expect(typingDifficulty(29)).toBe(1);
  });

  test("returns 2 between 30-45 seconds", () => {
    expect(typingDifficulty(30)).toBe(2);
    expect(typingDifficulty(44)).toBe(2);
  });

  test("returns 3 after 45 seconds", () => {
    expect(typingDifficulty(45)).toBe(3);
  });
});

describe("dodgeDifficulty", () => {
  test("returns 0 for first 10 seconds", () => {
    expect(dodgeDifficulty(0)).toBe(0);
    expect(dodgeDifficulty(9.9)).toBe(0);
  });

  test("returns 1 between 10-20 seconds", () => {
    expect(dodgeDifficulty(10)).toBe(1);
    expect(dodgeDifficulty(19)).toBe(1);
  });
});
