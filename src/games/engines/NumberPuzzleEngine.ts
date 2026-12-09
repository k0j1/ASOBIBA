/**
 * 数字パズル（NUMBER PUZZLE）ゲームエンジン
 * 必ず解ける配置を生成する 3×3（8パズル）および 4×4（15パズル）のスライドパズルロジックを提供します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type PuzzleBoardSize = 3 | 4;

export interface NumberPuzzleState {
  readonly size: PuzzleBoardSize;
  /** 0 は空きマスを表します */
  readonly tiles: readonly number[];
  readonly moves: number;
  readonly isSolved: boolean;
}

export class NumberPuzzleEngine extends BaseGameEngine<NumberPuzzleState> {
  constructor(size: PuzzleBoardSize = 3) {
    super(NumberPuzzleEngine.createShuffledState(size));
  }

  private static isSolvedArray(tiles: readonly number[]): boolean {
    for (let i = 0; i < tiles.length - 1; i++) {
      if (tiles[i] !== i + 1) return false;
    }
    return tiles[tiles.length - 1] === 0;
  }

  /**
   * 転倒数の偶奇からスライドパズルが数学的に解けるか検証します。
   */
  private static isSolvable(tiles: readonly number[], size: PuzzleBoardSize): boolean {
    let inversions = 0;
    for (let i = 0; i < tiles.length; i++) {
      for (let j = i + 1; j < tiles.length; j++) {
        if (tiles[i] !== 0 && tiles[j] !== 0 && tiles[i] > tiles[j]) {
          inversions++;
        }
      }
    }
    if (size % 2 === 1) {
      return inversions % 2 === 0;
    }
    const emptyIdx = tiles.indexOf(0);
    const emptyRowFromBottom = size - Math.floor(emptyIdx / size);
    return (inversions + emptyRowFromBottom) % 2 === 1;
  }

  private static createShuffledState(size: PuzzleBoardSize): NumberPuzzleState {
    const total = size * size;
    const base = Array.from({ length: total }, (_, idx) => (idx === total - 1 ? 0 : idx + 1));

    let shuffled = [...base];
    let attempts = 0;
    do {
      shuffled = [...base];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = tmp;
      }
      attempts++;
    } while (
      (!NumberPuzzleEngine.isSolvable(shuffled, size) ||
        NumberPuzzleEngine.isSolvedArray(shuffled)) &&
      attempts < 200
    );

    // 万一ループ上限に達した場合は、正解盤面から合法な隣接スワップでシャッフルを保証
    if (
      !NumberPuzzleEngine.isSolvable(shuffled, size) ||
      NumberPuzzleEngine.isSolvedArray(shuffled)
    ) {
      shuffled = [...base];
      let emptyIdx = total - 1;
      for (let step = 0; step < size * 20; step++) {
        const neighbors = NumberPuzzleEngine.getAdjacentIndices(emptyIdx, size);
        const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
        shuffled[emptyIdx] = shuffled[pick];
        shuffled[pick] = 0;
        emptyIdx = pick;
      }
    }

    return {
      size,
      tiles: shuffled,
      moves: 0,
      isSolved: false,
    };
  }

  private static getAdjacentIndices(index: number, size: number): number[] {
    const r = Math.floor(index / size);
    const c = index % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push((r - 1) * size + c);
    if (r < size - 1) neighbors.push((r + 1) * size + c);
    if (c > 0) neighbors.push(r * size + (c - 1));
    if (c < size - 1) neighbors.push(r * size + (c + 1));
    return neighbors;
  }

  public setSize(size: PuzzleBoardSize): NumberPuzzleState {
    this.state = NumberPuzzleEngine.createShuffledState(size);
    return this.state;
  }

  public canMove(tileIndex: number): boolean {
    if (this.state.isSolved) return false;
    const emptyIdx = this.state.tiles.indexOf(0);
    if (emptyIdx < 0 || tileIndex === emptyIdx) return false;
    const r1 = Math.floor(tileIndex / this.state.size);
    const c1 = tileIndex % this.state.size;
    const r2 = Math.floor(emptyIdx / this.state.size);
    const c2 = emptyIdx % this.state.size;
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  }

  public slideTile(tileIndex: number): { moved: boolean; state: NumberPuzzleState } {
    if (!this.canMove(tileIndex)) {
      return { moved: false, state: this.state };
    }
    const emptyIdx = this.state.tiles.indexOf(0);
    const nextTiles = [...this.state.tiles];
    nextTiles[emptyIdx] = nextTiles[tileIndex];
    nextTiles[tileIndex] = 0;

    const isSolved = NumberPuzzleEngine.isSolvedArray(nextTiles);
    this.state = {
      ...this.state,
      tiles: nextTiles,
      moves: this.state.moves + 1,
      isSolved,
    };

    return { moved: true, state: this.state };
  }

  public reset(): NumberPuzzleState {
    this.state = NumberPuzzleEngine.createShuffledState(this.state.size);
    return this.state;
  }
}
