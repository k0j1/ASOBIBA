/**
 * 数字合成（NUMBER COMBINE）ゲームエンジン
 * 4×4マス上で同じ数字パネルを合体させて高得点を目指すパズルロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type MoveDirection = 'up' | 'down' | 'left' | 'right';

export interface NumberCombineState {
  readonly grid: readonly (readonly number[])[];
  readonly score: number;
  readonly highestTile: number;
  readonly isGameOver: boolean;
  readonly reached2048: boolean;
}

export interface MoveResult {
  readonly moved: boolean;
  readonly mergedMaxValue: number;
  readonly state: NumberCombineState;
}

export class NumberCombineEngine extends BaseGameEngine<NumberCombineState> {
  public static readonly GRID_SIZE = 4;

  constructor() {
    super(NumberCombineEngine.createInitialState());
  }

  private static createEmptyGrid(): number[][] {
    return Array.from({ length: NumberCombineEngine.GRID_SIZE }, () =>
      Array.from({ length: NumberCombineEngine.GRID_SIZE }, () => 0)
    );
  }

  private static spawnRandomTile(grid: number[][]): void {
    const emptyCells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < NumberCombineEngine.GRID_SIZE; r++) {
      for (let c = 0; c < NumberCombineEngine.GRID_SIZE; c++) {
        if (grid[r][c] === 0) {
          emptyCells.push({ r, c });
        }
      }
    }
    if (emptyCells.length === 0) return;
    const chosen = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    grid[chosen.r][chosen.c] = Math.random() < 0.9 ? 2 : 4;
  }

  private static computeHighest(grid: number[][]): number {
    let maxVal = 0;
    for (const row of grid) {
      for (const cell of row) {
        if (cell > maxVal) maxVal = cell;
      }
    }
    return maxVal;
  }

  private static checkGameOver(grid: number[][]): boolean {
    const size = NumberCombineEngine.GRID_SIZE;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const val = grid[r][c];
        if (val === 0) return false;
        if (c + 1 < size && grid[r][c + 1] === val) return false;
        if (r + 1 < size && grid[r + 1][c] === val) return false;
      }
    }
    return true;
  }

  private static createInitialState(): NumberCombineState {
    const grid = NumberCombineEngine.createEmptyGrid();
    NumberCombineEngine.spawnRandomTile(grid);
    NumberCombineEngine.spawnRandomTile(grid);
    const highest = NumberCombineEngine.computeHighest(grid);
    return {
      grid,
      score: 0,
      highestTile: highest,
      isGameOver: false,
      reached2048: highest >= 2048,
    };
  }

  private slideLineLeft(line: number[]): { next: number[]; gained: number; mergedMax: number } {
    const filtered = line.filter((v) => v !== 0);
    const next: number[] = [];
    let gained = 0;
    let mergedMax = 0;

    for (let i = 0; i < filtered.length; i++) {
      if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
        const merged = filtered[i] * 2;
        next.push(merged);
        gained += merged;
        if (merged > mergedMax) mergedMax = merged;
        i++;
      } else {
        next.push(filtered[i]);
      }
    }

    while (next.length < NumberCombineEngine.GRID_SIZE) {
      next.push(0);
    }

    return { next, gained, mergedMax };
  }

  public move(direction: MoveDirection): MoveResult {
    if (this.state.isGameOver) {
      return { moved: false, mergedMaxValue: 0, state: this.state };
    }

    const size = NumberCombineEngine.GRID_SIZE;
    const nextGrid = this.state.grid.map((row) => [...row]);
    let moved = false;
    let totalGained = 0;
    let mergedMax = 0;

    for (let i = 0; i < size; i++) {
      let line: number[] = [];
      if (direction === 'left') {
        line = [...nextGrid[i]];
      } else if (direction === 'right') {
        line = [...nextGrid[i]].reverse();
      } else if (direction === 'up') {
        line = Array.from({ length: size }, (_, r) => nextGrid[r][i]);
      } else {
        line = Array.from({ length: size }, (_, r) => nextGrid[size - 1 - r][i]);
      }

      const { next, gained, mergedMax: lineMergedMax } = this.slideLineLeft(line);
      totalGained += gained;
      if (lineMergedMax > mergedMax) mergedMax = lineMergedMax;

      for (let j = 0; j < size; j++) {
        if (direction === 'left') {
          if (nextGrid[i][j] !== next[j]) moved = true;
          nextGrid[i][j] = next[j];
        } else if (direction === 'right') {
          const targetCol = size - 1 - j;
          if (nextGrid[i][targetCol] !== next[j]) moved = true;
          nextGrid[i][targetCol] = next[j];
        } else if (direction === 'up') {
          if (nextGrid[j][i] !== next[j]) moved = true;
          nextGrid[j][i] = next[j];
        } else {
          const targetRow = size - 1 - j;
          if (nextGrid[targetRow][i] !== next[j]) moved = true;
          nextGrid[targetRow][i] = next[j];
        }
      }
    }

    if (!moved) {
      return { moved: false, mergedMaxValue: 0, state: this.state };
    }

    NumberCombineEngine.spawnRandomTile(nextGrid);
    const highestTile = NumberCombineEngine.computeHighest(nextGrid);
    const isGameOver = NumberCombineEngine.checkGameOver(nextGrid);

    this.state = {
      grid: nextGrid,
      score: this.state.score + totalGained,
      highestTile,
      isGameOver,
      reached2048: this.state.reached2048 || highestTile >= 2048,
    };

    return {
      moved: true,
      mergedMaxValue: mergedMax,
      state: this.state,
    };
  }

  public reset(): NumberCombineState {
    this.state = NumberCombineEngine.createInitialState();
    return this.state;
  }
}
