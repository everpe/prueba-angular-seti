import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MutantService, MutantResult } from '../../services/mutant.service';

const BASES = ['A', 'T', 'C', 'G'];

@Component({
  selector: 'app-mutant-detector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mutant-detector.component.html',
  styleUrls: ['./mutant-detector.component.scss']
})
export class MutantDetectorComponent implements OnInit {
  gridSize = 6;
  flatCells: { value: string; invalid: boolean }[] = [];
  result: MutantResult | null = null;

  readonly PRESETS: Record<string, string[]> = {
    mutant: ['ATGCGA','CAGTGC','TTATGT','AGAAGG','CCCCTA','TCACTG'],
    human:  ['ATGCGA','CAGTGC','TTATTT','AGACGG','GCGTCA','TCACTG'],
  };

  constructor(private mutantService: MutantService) {}

  ngOnInit() {
    this.buildGrid();
    this.loadPreset('mutant');
  }

  buildGrid() {
    this.flatCells = Array.from({ length: this.gridSize * this.gridSize }, () => ({
      value: '',
      invalid: false
    }));
  }

  changeSize(delta: number) {
    const next = this.gridSize + delta;
    if (next < 4 || next > 10) return;
    this.gridSize = next;
    this.buildGrid();
    this.result = null;
  }

  loadPreset(type: string) {
    let data: string[];
    if (type === 'random') {
      data = Array.from({ length: this.gridSize }, () =>
        Array.from({ length: this.gridSize }, () => BASES[Math.floor(Math.random() * 4)]).join('')
      );
    } else {
      data = this.PRESETS[type];
      this.gridSize = data[0].length;
      this.buildGrid();
    }
    data.forEach((row, r) => {
      [...row].forEach((letter, c) => {
        this.flatCells[r * this.gridSize + c].value = letter;
      });
    });
    this.result = null;
  }

  clearGrid() {
    this.flatCells.forEach(c => { c.value = ''; c.invalid = false; });
    this.result = null;
  }

  onCellInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const val = input.value.toUpperCase();
    if (/^[ATCG]$/.test(val)) {
      this.flatCells[index].value = val;
      this.flatCells[index].invalid = false;
      if (index + 1 < this.flatCells.length) {
        setTimeout(() => {
          const inputs = document.querySelectorAll<HTMLInputElement>('.dna-cell');
          inputs[index + 1]?.focus();
        });
      }
    } else {
      this.flatCells[index].value = '';
      if (val) this.flatCells[index].invalid = true;
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace' && !this.flatCells[index].value && index > 0) {
      setTimeout(() => {
        const inputs = document.querySelectorAll<HTMLInputElement>('.dna-cell');
        inputs[index - 1]?.focus();
      });
    }
  }

  getDNA(): string[] {
    return Array.from({ length: this.gridSize }, (_, r) =>
      this.flatCells
        .slice(r * this.gridSize, (r + 1) * this.gridSize)
        .map(c => c.value.toUpperCase())
        .join('')
    );
  }

  analyze() {
    const dna = this.getDNA();
    const valid = dna.every(row => /^[ATCG]+$/.test(row) && row.length === this.gridSize);
    if (!valid) {
      this.flatCells.forEach(c => {
        if (!/^[ATCG]$/.test(c.value)) c.invalid = true;
      });
      return;
    }
    this.result = this.mutantService.isMutant(dna);
  }

  isHighlighted(index: number, type: string): boolean {
    if (!this.result) return false;
    const r = Math.floor(index / this.gridSize);
    const c = index % this.gridSize;
    return this.result.highlights.has(`${r},${c}:${type}`);
  }

  countByType(type: string): number {
    return this.result?.sequences.filter(s => s.type === type).length ?? 0;
  }

  formatCells(cells: [number, number][]): string {
    return cells.map(([r, c]) => `${r},${c}`).join(' → ');
  }
}
