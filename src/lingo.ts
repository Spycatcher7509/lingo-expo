// src/lingo.ts
import { wordsForLength } from "./words";

export type LetterResult = "correct" | "present" | "absent";

export type LetterFeedback = {
  ch: string;
  result: LetterResult;
};

export type GuessFeedback = {
  letters: LetterFeedback[];
};

export function sanitiseGuess(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z]/g, "");
}

export function chooseSecret(len: number): string {
  const list = wordsForLength(len);
  if (!list.length) throw new Error(`No words configured for length ${len}`);
  const idx = Math.floor(Math.random() * list.length);
  return list[idx];
}

/**
 * Build feedback with proper duplicate handling:
 * 1) Mark greens first (exact matches)
 * 2) Count remaining letters from secret that weren't matched
 * 3) Mark oranges only if remaining count > 0
 */
export function buildFeedback(secret: string, guess: string): GuessFeedback {
  const s = secret.split("");
  const g = guess.split("");
  const len = s.length;

  const results: LetterResult[] = Array(len).fill("absent");
  const remaining = new Map<string, number>();

  // Pass 1: greens + build remaining pool
  for (let i = 0; i < len; i++) {
    if (g[i] === s[i]) {
      results[i] = "correct";
    } else {
      remaining.set(s[i], (remaining.get(s[i]) ?? 0) + 1);
    }
  }

  // Pass 2: oranges
  for (let i = 0; i < len; i++) {
    if (results[i] === "correct") continue;
    const ch = g[i];
    const count = remaining.get(ch) ?? 0;
    if (count > 0) {
      results[i] = "present";
      remaining.set(ch, count - 1);
    }
  }

  return {
    letters: g.map((ch, i) => ({ ch, result: results[i] }))
  };
}
