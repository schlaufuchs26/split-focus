# Split Focus

[![coverage](https://raw.githubusercontent.com/schlaufuchs26/split-focus/badge/coverage.svg)](https://github.com/schlaufuchs26/split-focus/actions/workflows/test.yml?query=branch%3Amain)

A dual-tasking browser game that tests your divided attention. Dodge falling obstacles with WASD on the left while typing words on the right — simultaneously!

**[Play now](https://schlaufuchs26.github.io/split-focus/)**

## How it works

The screen is split in two panels:

- **Left (Dodge):** Move your green square with WASD/arrow keys to avoid falling red obstacles. Each obstacle dodged = +1 point.
- **Right (Type):** Type the displayed word before the timer bar empties. Each word completed = +10 points.

You have 3 lives shared across both panels. Getting hit by an obstacle or letting a word timer expire costs a life. Survive 60 seconds!

Difficulty ramps up over time — obstacles fall faster, words get longer, and timers deplete quicker.

## Development

```bash
bun install
bun dev        # dev server with HMR
bun run build  # production build → dist/
bun test       # run tests
bun run checks # full CI pipeline (format + typecheck + lint + deadcode + tests)
```

## Stack

Bun + TypeScript + React 19 + Canvas. Deployed to GitHub Pages.
