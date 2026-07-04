const WORD_POOL: string[][] = [
  // Easy (3-4 letters)
  ["cat", "dog", "sun", "run", "hat", "cup", "fox", "pen", "red", "big"],
  // Medium (5-6 letters)
  ["apple", "house", "light", "water", "plant", "stone", "cloud", "bread"],
  // Hard (7-8 letters)
  ["kitchen", "weather", "monster", "balance", "feather", "picture"],
  // Expert (9+ letters)
  ["adventure", "butterfly", "chocolate", "democracy", "wonderful"],
];

export function pickWord(difficulty: number): string {
  const tier = Math.min(difficulty, WORD_POOL.length - 1);
  const pool = WORD_POOL[tier] ?? WORD_POOL[0];
  if (!pool || pool.length === 0) return "fox";
  const word = pool[Math.floor(Math.random() * pool.length)];
  return word ?? "fox";
}

export function checkTyping(
  input: string,
  target: string,
): "match" | "partial" | "wrong" {
  if (input === target) return "match";
  if (target.startsWith(input)) return "partial";
  return "wrong";
}

export function typingDifficulty(elapsed: number): number {
  if (elapsed < 15) return 0;
  if (elapsed < 30) return 1;
  if (elapsed < 45) return 2;
  return 3;
}

export function dodgeDifficulty(elapsed: number): number {
  return Math.floor(elapsed / 10); // increases every 10 seconds
}
