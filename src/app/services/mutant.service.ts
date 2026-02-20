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
    let sequenceCount = 0;
    const found: SequenceFound[] = [];
    const highlights = new Set<string>();
    const grid = dna.map(r => r.split(''));

    const checkSequence = (cells: [number, number][]): [number, number][] | null => {
      const letters = cells.map(([r, c]) => grid[r][c]);
      for (let i = 0; i <= letters.length - 4; i++) {
        if (letters[i] === letters[i+1] && letters[i+1] === letters[i+2] && letters[i+2] === letters[i+3]) {
          return cells.slice(i, i + 4);
        }
      }
      return null;
    };

    const addSequence = (type: SequenceFound['type'], cells: [number, number][]) => {
      sequenceCount++;
      const letter = grid[cells[0][0]][cells[0][1]];
      found.push({ type, cells, letter });
      cells.forEach(([r, c]) => highlights.add(`${r},${c}:${type[0]}`));
    };

    // Horizontal
    for (let r = 0; r < n; r++) {
      const cells: [number, number][] = Array.from({ length: n }, (_, c) => [r, c]);
      const seq = checkSequence(cells);
      if (seq) addSequence('horizontal', seq);
    }

    // Vertical
    for (let c = 0; c < n; c++) {
      const cells: [number, number][] = Array.from({ length: n }, (_, r) => [r, c]);
      const seq = checkSequence(cells);
      if (seq) addSequence('vertical', seq);
    }

    // Diagonal top-left → bottom-right
    for (let startR = 0; startR <= n - 4; startR++) {
      for (let startC = 0; startC <= n - 4; startC++) {
        const maxLen = Math.min(n - startR, n - startC);
        const cells: [number, number][] = Array.from({ length: maxLen }, (_, i) => [startR + i, startC + i]);
        const seq = checkSequence(cells);
        if (seq) addSequence('diagonal', seq);
      }
    }

    // Diagonal top-right → bottom-left
    for (let startR = 0; startR <= n - 4; startR++) {
      for (let startC = 3; startC < n; startC++) {
        const maxLen = Math.min(n - startR, startC + 1);
        const cells: [number, number][] = Array.from({ length: maxLen }, (_, i) => [startR + i, startC - i]);
        const seq = checkSequence(cells);
        if (seq) addSequence('diagonal', seq);
      }
    }

    return { mutant: sequenceCount > 1, sequences: found, count: sequenceCount, highlights };
  }
}
