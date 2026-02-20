import { Injectable } from '@angular/core';

export interface MutantResult {
  mutant: boolean;
  sequences: SequenceFound[];
  count: number;
  highlights: Set<string>;
}

export interface SequenceFound {
  type: 'horizontal' | 'vertical' | 'diagonal';
  cells: [number, number][];
  letter: string;
}

@Injectable({ providedIn: 'root' })
export class MutantService {

  isMutant(dna: string[]): MutantResult {
    const n = dna.length;
    const found: SequenceFound[] = [];
    const highlights = new Set<string>();
    const grid = dna.map(r => r.split(''));
    // Track unique cell-sets to avoid duplicate sequences
    const seenKeys = new Set<string>();

    const checkLine = (cells: [number, number][], type: SequenceFound['type']) => {
      const letters = cells.map(([r, c]) => grid[r][c]);
      for (let i = 0; i <= letters.length - 4; i++) {
        if (
          letters[i] === letters[i+1] &&
          letters[i+1] === letters[i+2] &&
          letters[i+2] === letters[i+3]
        ) {
          const seq = cells.slice(i, i + 4);
          const key = seq.map(([r, c]) => `${r},${c}`).join('|');
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            const letter = grid[seq[0][0]][seq[0][1]];
            found.push({ type, cells: seq, letter });
            seq.forEach(([r, c]) => highlights.add(`${r},${c}:${type[0]}`));
          }
          // Only find the FIRST sequence per line (one per direction per row/col/diag)
          break;
        }
      }
    };

    // Horizontal — n lines
    for (let r = 0; r < n; r++) {
      const cells: [number, number][] = Array.from({ length: n }, (_, c) => [r, c]);
      checkLine(cells, 'horizontal');
    }

    // Vertical — n lines
    for (let c = 0; c < n; c++) {
      const cells: [number, number][] = Array.from({ length: n }, (_, r) => [r, c]);
      checkLine(cells, 'vertical');
    }

    // Diagonal ↘ (top-left → bottom-right)
    // Each unique diagonal is identified by (r - c), ranging from -(n-1) to (n-1)
    for (let d = -(n - 1); d <= n - 1; d++) {
      const cells: [number, number][] = [];
      for (let r = 0; r < n; r++) {
        const c = r - d;
        if (c >= 0 && c < n) cells.push([r, c]);
      }
      if (cells.length >= 4) checkLine(cells, 'diagonal');
    }

    // Diagonal ↙ (top-right → bottom-left)
    // Each unique diagonal is identified by (r + c), ranging from 0 to 2*(n-1)
    for (let d = 0; d <= 2 * (n - 1); d++) {
      const cells: [number, number][] = [];
      for (let r = 0; r < n; r++) {
        const c = d - r;
        if (c >= 0 && c < n) cells.push([r, c]);
      }
      if (cells.length >= 4) checkLine(cells, 'diagonal');
    }

    const count = found.length;
    return { mutant: count > 1, sequences: found, count, highlights };
  }
}