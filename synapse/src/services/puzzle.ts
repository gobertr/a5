import { getNextWords, getAdjectivesStartingWith } from './datamuse';

// different modes
export type Difficulty = 'easy' | 'medium' | 'hard';

// number of hops per mode
export const HOPS: Record<Difficulty, number> = {
  easy: 3,
  medium: 5,
  hard: 7,
};

export interface Puzzle {
  start: string;
  goal: string;
  par: number;
}

// list of letters that starting word can start with (skips some letters)
const LETTERS = 'abcdefghilmnoprstw'.split('');

// turns date string into a number (for seeded runs)
function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return hash;
}

// mulberry32 seeded random number generator
function makeSeededRandom(seedText: string): () => number {
  let a = hashString(seedText);
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// todays date YYYY-MM-DD as a string
function getTodayString(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + month + '-' + day;
}

function pickRandom<T>(list: T[], random: () => number): T {
  return list[Math.floor(random() * list.length)];
}

// returns null if it hits a dead end
async function tryWalk(hops: number, random: () => number): Promise<Puzzle | null> {
  // pick a random letter, then a random adjective starting with it
  const letter = pickRandom(LETTERS, random);
  const startOptions = await getAdjectivesStartingWith(letter);
  if (startOptions.length === 0) {
    return null;
  }
  const start = pickRandom(startOptions, random);

  const visited = [start];
  let current = start;

  for (let i = 0; i < hops; i++) {
    const allOptions = await getNextWords(current);
    // never go back to a word weve already been to
    const options = allOptions.filter((w) => !visited.includes(w));
    if (options.length === 0) {
      return null; // dead end
    }
    current = pickRandom(options, random);
    visited.push(current);
  }

  return { start: start, goal: current, par: hops };
}

// keeps trying until a walk works
async function generatePuzzle(hops: number, random: () => number): Promise<Puzzle> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const puzzle = await tryWalk(hops, random);
    if (puzzle) {
      return puzzle;
    }
  }
  throw new Error('Could not generate a puzzle');
}

// daitly mode
export function getDailyPuzzle(difficulty: Difficulty): Promise<Puzzle> {
  const today = getTodayString();
  const key = 'dailyPuzzle-' + difficulty;

  const saved = localStorage.getItem(key);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (parsed.date === today) {
      return Promise.resolve(parsed.puzzle);
    }
  }

  return generatePuzzle(HOPS[difficulty], makeSeededRandom(today + difficulty)).then((puzzle) => {
    localStorage.setItem(key, JSON.stringify({ date: today, puzzle: puzzle }));
    return puzzle;
  });
}

// unlimited mode
export function getUnlimitedPuzzle(difficulty: Difficulty): Promise<Puzzle> {
  return generatePuzzle(HOPS[difficulty], Math.random);
}