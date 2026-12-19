export interface ClueInput {
  answer: string;
  clue: string;
  funFact?: string;
}

export interface PlacedWord {
  id: number;
  number: number;
  answer: string;
  clue: string;
  funFact?: string;
  direction: "across" | "down";
  row: number;
  col: number;
}

export interface CrosswordGrid {
  rows: number;
  cols: number;
  cells: Array<Array<{
    letter: string | null;
    number?: number;
    wordIds: number[];
  }>>;
  words: PlacedWord[];
}

export function normalizeWord(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z]/g, "");
}

/**
 * Simple deterministic greedy crossword layout engine.
 * Places the longest word horizontally in the center, then intersects
 * subsequent words wherever a matching letter is found without colliding.
 */
export function buildCrossword(rawInputs: ClueInput[]): CrosswordGrid {
  const cleaned = rawInputs
    .map((item) => ({
      answer: normalizeWord(item.answer),
      clue: item.clue.trim(),
      funFact: item.funFact?.trim(),
    }))
    .filter((item) => item.answer.length >= 3 && item.answer.length <= 14)
    .sort((a, b) => b.answer.length - a.answer.length);

  // Deduplicate answers
  const unique: ClueInput[] = [];
  const seen = new Set<string>();
  for (const item of cleaned) {
    if (!seen.has(item.answer)) {
      seen.add(item.answer);
      unique.push(item);
    }
  }

  const SIZE = 25;
  const board: Array<Array<string | null>> = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => null)
  );

  interface TempPlacement {
    answer: string;
    clue: string;
    funFact?: string;
    direction: "across" | "down";
    row: number;
    col: number;
  }

  const placed: TempPlacement[] = [];

  function canPlace(word: string, row: number, col: number, dir: "across" | "down"): boolean {
    if (dir === "across") {
      if (col < 1 || col + word.length >= SIZE - 1 || row < 1 || row >= SIZE - 1) return false;
      if (board[row][col - 1] !== null || board[row][col + word.length] !== null) return false;
    } else {
      if (row < 1 || row + word.length >= SIZE - 1 || col < 1 || col >= SIZE - 1) return false;
      if (board[row - 1][col] !== null || board[row + word.length][col] !== null) return false;
    }

    let intersections = 0;
    for (let i = 0; i < word.length; i++) {
      const r = dir === "across" ? row : row + i;
      const c = dir === "across" ? col + i : col;
      const current = board[r][c];

      if (current !== null) {
        if (current !== word[i]) return false;
        intersections++;
      } else {
        // Ensure no parallel touching neighbors
        if (dir === "across") {
          if (board[r - 1][c] !== null || board[r + 1][c] !== null) return false;
        } else {
          if (board[r][c - 1] !== null || board[r][c + 1] !== null) return false;
        }
      }
    }
    return placed.length === 0 ? true : intersections >= 1;
  }

  function placeWord(item: ClueInput, row: number, col: number, dir: "across" | "down") {
    for (let i = 0; i < item.answer.length; i++) {
      const r = dir === "across" ? row : row + i;
      const c = dir === "across" ? col + i : col;
      board[r][c] = item.answer[i];
    }
    placed.push({
      answer: item.answer,
      clue: item.clue,
      funFact: item.funFact,
      direction: dir,
      row,
      col,
    });
  }

  // Place first word horizontally in center
  if (unique.length > 0) {
    const first = unique[0];
    const startCol = Math.floor((SIZE - first.answer.length) / 2);
    placeWord(first, Math.floor(SIZE / 2), startCol, "across");
  }

  // Try to place remaining words by intersecting existing letters
  for (let wIdx = 1; wIdx < unique.length; wIdx++) {
    const item = unique[wIdx];
    let didPlace = false;

    for (const existing of placed) {
      if (didPlace) break;
      const tryDir: "across" | "down" = existing.direction === "across" ? "down" : "across";

      for (let i = 0; i < existing.answer.length; i++) {
        if (didPlace) break;
        const exR = existing.direction === "across" ? existing.row : existing.row + i;
        const exC = existing.direction === "across" ? existing.col + i : existing.col;
        const ch = existing.answer[i];

        for (let j = 0; j < item.answer.length; j++) {
          if (item.answer[j] !== ch) continue;
          const r = tryDir === "across" ? exR : exR - j;
          const c = tryDir === "across" ? exC - j : exC;
          if (canPlace(item.answer, r, c, tryDir)) {
            placeWord(item, r, c, tryDir);
            didPlace = true;
            break;
          }
        }
      }
    }
  }

  // Compute tight bounding box
  let minR = SIZE, maxR = 0, minC = SIZE, maxC = 0;
  for (const p of placed) {
    minR = Math.min(minR, p.row);
    minC = Math.min(minC, p.col);
    maxR = Math.max(maxR, p.direction === "down" ? p.row + p.answer.length - 1 : p.row);
    maxC = Math.max(maxC, p.direction === "across" ? p.col + p.answer.length - 1 : p.col);
  }

  const rows = placed.length > 0 ? maxR - minR + 1 : 0;
  const cols = placed.length > 0 ? maxC - minC + 1 : 0;

  // Normalize positions & assign clue numbers
  const sorted = [...placed].sort((a, b) => a.row - b.row || a.col - b.col);
  const startNumbers = new Map<string, number>();
  let nextNum = 1;

  const words: PlacedWord[] = sorted.map((p, idx) => {
    const r = p.row - minR;
    const c = p.col - minC;
    const key = `${r},${c}`;
    if (!startNumbers.has(key)) {
      startNumbers.set(key, nextNum++);
    }
    return {
      id: idx + 1,
      number: startNumbers.get(key)!,
      answer: p.answer,
      clue: p.clue,
      funFact: p.funFact,
      direction: p.direction,
      row: r,
      col: c,
    };
  });

  const cells: CrosswordGrid["cells"] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ letter: null, wordIds: [] }))
  );

  for (const w of words) {
    for (let i = 0; i < w.answer.length; i++) {
      const r = w.direction === "across" ? w.row : w.row + i;
      const c = w.direction === "across" ? w.col + i : w.col;
      cells[r][c].letter = w.answer[i];
      if (!cells[r][c].wordIds.includes(w.id)) {
        cells[r][c].wordIds.push(w.id);
      }
      if (i === 0) {
        cells[r][c].number = w.number;
      }
    }
  }

  return { rows, cols, cells, words };
}
