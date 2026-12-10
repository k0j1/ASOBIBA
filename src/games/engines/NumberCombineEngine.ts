/**
 * 数字合成（NUMBER COMBINE）ゲームエンジン
 * 4×4マス上で同じ数字パネルを合体させて高得点を目指すパズルロジックを提供します。
 * スライド・合体・新規出現のアニメーションを滑らかに描画するため、各タイルに固有IDを付与して移動を追跡します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type MoveDirection = 'up' | 'down' | 'left' | 'right';

export interface CombineTile {
  readonly id: number;
  readonly value: number;
  readonly row: number;
  readonly col: number;
  /** このターンで新しく出現したタイルか */
  readonly isNew: boolean;
  /** このターンで合体して生成されたタイルか */
  readonly isMerged: boolean;
  /** 合体先へスライドした直後に消滅する旧タイルか */
  readonly isDying: boolean;
}

export interface NumberCombineState {
  readonly grid: readonly (readonly number[])[];
  readonly tiles: readonly CombineTile[];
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

  private nextTileId: number = 1;

  constructor() {
    super({
      grid: NumberCombineEngine.createEmptyGrid(),
      tiles: [],
      score: 0,
      highestTile: 0,
      isGameOver: false,
      reached2048: false,
    });
    this.state = this.createInitialState();
  }

  private allocateId(): number {
    const id = this.nextTileId;
    this.nextTileId += 1;
    return id;
  }

  private static createEmptyGrid(): number[][] {
    return Array.from({ length: NumberCombineEngine.GRID_SIZE }, () =>
      Array.from({ length: NumberCombineEngine.GRID_SIZE }, () => 0)
    );
  }

  private static buildGridFromTiles(tiles: readonly CombineTile[]): number[][] {
    const grid = NumberCombineEngine.createEmptyGrid();
    for (const tile of tiles) {
      if (!tile.isDying) {
        grid[tile.row][tile.col] = tile.value;
      }
    }
    return grid;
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

  private spawnRandomTile(tiles: CombineTile[]): CombineTile | null {
    const occupied = new Set<string>();
    for (const tile of tiles) {
      if (!tile.isDying) {
        occupied.add(`${tile.row}-${tile.col}`);
      }
    }

    const emptyCells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < NumberCombineEngine.GRID_SIZE; r++) {
      for (let c = 0; c < NumberCombineEngine.GRID_SIZE; c++) {
        if (!occupied.has(`${r}-${c}`)) {
          emptyCells.push({ r, c });
        }
      }
    }

    if (emptyCells.length === 0) return null;
    const chosen = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const spawned: CombineTile = {
      id: this.allocateId(),
      value: Math.random() < 0.9 ? 2 : 4,
      row: chosen.r,
      col: chosen.c,
      isNew: true,
      isMerged: false,
      isDying: false,
    };
    tiles.push(spawned);
    return spawned;
  }

  private createInitialState(): NumberCombineState {
    const tiles: CombineTile[] = [];
    this.spawnRandomTile(tiles);
    this.spawnRandomTile(tiles);
    const grid = NumberCombineEngine.buildGridFromTiles(tiles);
    const highest = NumberCombineEngine.computeHighest(grid);
    return {
      grid,
      tiles,
      score: 0,
      highestTile: highest,
      isGameOver: false,
      reached2048: highest >= 2048,
    };
  }

  /**
   * 1行（または1列）のタイルを先頭方向へスライド・合体させ、移動後の座標と消滅タイルを返却します。
   */
  private slideTileLine(
    lineTiles: CombineTile[],
    mapTargetCoord: (slotIdx: number) => { row: number; col: number }
  ): {
    resultTiles: CombineTile[];
    moved: boolean;
    gained: number;
    mergedMax: number;
  } {
    const resultTiles: CombineTile[] = [];
    let moved = false;
    let gained = 0;
    let mergedMax = 0;
    let targetSlot = 0;

    for (let i = 0; i < lineTiles.length; i++) {
      const current = lineTiles[i];
      const next = lineTiles[i + 1];
      const target = mapTargetCoord(targetSlot);

      if (next && current.value === next.value) {
        const mergedValue = current.value * 2;
        gained += mergedValue;
        if (mergedValue > mergedMax) mergedMax = mergedValue;

        // 合体元の2枚を合体先座標へスライドさせる（アニメーション後に消去）
        resultTiles.push(
          {
            ...current,
            row: target.row,
            col: target.col,
            isNew: false,
            isMerged: false,
            isDying: true,
          },
          {
            ...next,
            row: target.row,
            col: target.col,
            isNew: false,
            isMerged: false,
            isDying: true,
          },
          {
            id: this.allocateId(),
            value: mergedValue,
            row: target.row,
            col: target.col,
            isNew: false,
            isMerged: true,
            isDying: false,
          }
        );

        moved = true;
        targetSlot += 1;
        i += 1;
      } else {
        if (current.row !== target.row || current.col !== target.col) {
          moved = true;
        }
        resultTiles.push({
          ...current,
          row: target.row,
          col: target.col,
          isNew: false,
          isMerged: false,
          isDying: false,
        });
        targetSlot += 1;
      }
    }

    return { resultTiles, moved, gained, mergedMax };
  }

  public move(direction: MoveDirection): MoveResult {
    if (this.state.isGameOver) {
      return { moved: false, mergedMaxValue: 0, state: this.state };
    }

    const size = NumberCombineEngine.GRID_SIZE;
    // 前ターンの消滅待ちタイルを除外した生存タイル盤面を構築
    const activeGrid: Array<Array<CombineTile | null>> = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => null)
    );
    for (const tile of this.state.tiles) {
      if (!tile.isDying) {
        activeGrid[tile.row][tile.col] = tile;
      }
    }

    const nextTiles: CombineTile[] = [];
    let moved = false;
    let totalGained = 0;
    let mergedMax = 0;

    for (let i = 0; i < size; i++) {
      const lineTiles: CombineTile[] = [];
      let mapTargetCoord: (slotIdx: number) => { row: number; col: number };

      if (direction === 'left') {
        for (let c = 0; c < size; c++) {
          const t = activeGrid[i][c];
          if (t) lineTiles.push(t);
        }
        mapTargetCoord = (slot) => ({ row: i, col: slot });
      } else if (direction === 'right') {
        for (let c = size - 1; c >= 0; c--) {
          const t = activeGrid[i][c];
          if (t) lineTiles.push(t);
        }
        mapTargetCoord = (slot) => ({ row: i, col: size - 1 - slot });
      } else if (direction === 'up') {
        for (let r = 0; r < size; r++) {
          const t = activeGrid[r][i];
          if (t) lineTiles.push(t);
        }
        mapTargetCoord = (slot) => ({ row: slot, col: i });
      } else {
        for (let r = size - 1; r >= 0; r--) {
          const t = activeGrid[r][i];
          if (t) lineTiles.push(t);
        }
        mapTargetCoord = (slot) => ({ row: size - 1 - slot, col: i });
      }

      const lineResult = this.slideTileLine(lineTiles, mapTargetCoord);
      if (lineResult.moved) moved = true;
      totalGained += lineResult.gained;
      if (lineResult.mergedMax > mergedMax) mergedMax = lineResult.mergedMax;
      nextTiles.push(...lineResult.resultTiles);
    }

    if (!moved) {
      return { moved: false, mergedMaxValue: 0, state: this.state };
    }

    this.spawnRandomTile(nextTiles);
    const nextGrid = NumberCombineEngine.buildGridFromTiles(nextTiles);
    const highestTile = NumberCombineEngine.computeHighest(nextGrid);
    const isGameOver = NumberCombineEngine.checkGameOver(nextGrid);

    this.state = {
      grid: nextGrid,
      tiles: nextTiles,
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

  /**
   * スライドアニメーション完了後に合体元の消滅タイルをDOMから掃除します。
   */
  public pruneDyingTiles(): NumberCombineState {
    if (!this.state.tiles.some((t) => t.isDying)) {
      return this.state;
    }
    this.state = {
      ...this.state,
      tiles: this.state.tiles.filter((t) => !t.isDying),
    };
    return this.state;
  }

  public reset(): NumberCombineState {
    this.state = this.createInitialState();
    return this.state;
  }
}
