/**
 * ミニ数独（MINI SUDOKU）ゲームエンジン
 * 4×4（2×2ブロック）および 6×6（2×3ブロック）の小型数独をランダム生成し、
 * 必ず一意解が存在する問題のみを出題します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type SudokuBoardSize = 4 | 6;
export type SudokuDifficulty = 'easy' | 'medium' | 'hard';

export interface SudokuCell {
  readonly row: number;
  readonly col: number;
  readonly value: number; // 0 は空欄
  readonly fixed: boolean;
  readonly isError: boolean;
  readonly isHinted: boolean;
}

export interface MiniSudokuState {
  readonly size: SudokuBoardSize;
  readonly boxRows: number;
  readonly boxCols: number;
  readonly difficulty: SudokuDifficulty;
  readonly cells: readonly (readonly SudokuCell[])[];
  readonly solution: readonly (readonly number[])[];
  readonly selectedCell: { readonly row: number; readonly col: number } | null;
  readonly mistakes: number;
  readonly hintsUsed: number;
  readonly elapsedSeconds: number;
  readonly isCleared: boolean;
  readonly score: number;
  readonly statusMessage: string;
}

export const SUDOKU_DIFFICULTY_META: Readonly<
  Record<SudokuDifficulty, { readonly label: string; readonly baseScore: number }>
> = {
  easy: { label: '初級', baseScore: 1000 },
  medium: { label: '中級', baseScore: 1400 },
  hard: { label: '上級', baseScore: 1800 },
};

const CLUE_REMOVAL_COUNTS: Record<SudokuBoardSize, Record<SudokuDifficulty, number>> = {
  4: { easy: 6, medium: 9, hard: 11 },
  6: { easy: 14, medium: 20, hard: 24 },
};

export class MiniSudokuEngine extends BaseGameEngine<MiniSudokuState> {
  /** 直近に出題した盤面シグネチャを保持し、同じ問題の連続出題を防止します */
  private recentSignatures: string[] = [];

  constructor(size: SudokuBoardSize = 4, difficulty: SudokuDifficulty = 'easy') {
    super(MiniSudokuEngine.createInitialPlaceholder(size, difficulty));
    this.state = this.generateNewPuzzle(size, difficulty);
  }

  private static createInitialPlaceholder(
    size: SudokuBoardSize,
    difficulty: SudokuDifficulty
  ): MiniSudokuState {
    const { boxRows, boxCols } = MiniSudokuEngine.getBoxDimensions(size);
    return {
      size,
      boxRows,
      boxCols,
      difficulty,
      cells: [],
      solution: [],
      selectedCell: null,
      mistakes: 0,
      hintsUsed: 0,
      elapsedSeconds: 0,
      isCleared: false,
      score: 0,
      statusMessage: '空いているマスを選んで数字を入れよう！',
    };
  }

  private static getBoxDimensions(size: SudokuBoardSize): { boxRows: number; boxCols: number } {
    return size === 4 ? { boxRows: 2, boxCols: 2 } : { boxRows: 2, boxCols: 3 };
  }

  private static shuffle<T>(items: readonly T[]): T[] {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  private static canPlace(
    grid: number[][],
    size: SudokuBoardSize,
    boxRows: number,
    boxCols: number,
    row: number,
    col: number,
    num: number
  ): boolean {
    for (let i = 0; i < size; i += 1) {
      if (grid[row][i] === num || grid[i][col] === num) {
        return false;
      }
    }
    const startRow = Math.floor(row / boxRows) * boxRows;
    const startCol = Math.floor(col / boxCols) * boxCols;
    for (let r = startRow; r < startRow + boxRows; r += 1) {
      for (let c = startCol; c < startCol + boxCols; c += 1) {
        if (grid[r][c] === num) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * ランダムな完成盤面をバックトラッキングで生成します。
   */
  private static generateSolvedGrid(size: SudokuBoardSize): number[][] {
    const { boxRows, boxCols } = MiniSudokuEngine.getBoxDimensions(size);
    const grid: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
    const digits = Array.from({ length: size }, (_, i) => i + 1);

    const fill = (index: number): boolean => {
      if (index === size * size) {
        return true;
      }
      const row = Math.floor(index / size);
      const col = index % size;
      const candidates = MiniSudokuEngine.shuffle(digits);
      for (const num of candidates) {
        if (MiniSudokuEngine.canPlace(grid, size, boxRows, boxCols, row, col, num)) {
          grid[row][col] = num;
          if (fill(index + 1)) {
            return true;
          }
          grid[row][col] = 0;
        }
      }
      return false;
    };

    fill(0);
    return grid;
  }

  /**
   * 解の個数を最大 limit 件まで探索し、一意解であることを保証します。
   */
  private static countSolutions(
    board: number[][],
    size: SudokuBoardSize,
    limit: number = 2
  ): number {
    const { boxRows, boxCols } = MiniSudokuEngine.getBoxDimensions(size);
    const grid = board.map((row) => [...row]);
    let count = 0;

    const search = (): void => {
      if (count >= limit) {
        return;
      }
      // 最も候補が少ない空マスを選ぶ（MRVヒューリスティックで高速探索）
      let bestRow = -1;
      let bestCol = -1;
      let bestCandidates: number[] = [];

      for (let r = 0; r < size; r += 1) {
        for (let c = 0; c < size; c += 1) {
          if (grid[r][c] === 0) {
            const candidates: number[] = [];
            for (let num = 1; num <= size; num += 1) {
              if (MiniSudokuEngine.canPlace(grid, size, boxRows, boxCols, r, c, num)) {
                candidates.push(num);
              }
            }
            if (candidates.length === 0) {
              return;
            }
            if (bestRow === -1 || candidates.length < bestCandidates.length) {
              bestRow = r;
              bestCol = c;
              bestCandidates = candidates;
              if (bestCandidates.length === 1) {
                break;
              }
            }
          }
        }
        if (bestRow !== -1 && bestCandidates.length === 1) {
          break;
        }
      }

      if (bestRow === -1) {
        count += 1;
        return;
      }

      for (const num of bestCandidates) {
        grid[bestRow][bestCol] = num;
        search();
        grid[bestRow][bestCol] = 0;
        if (count >= limit) {
          return;
        }
      }
    };

    search();
    return count;
  }

  /**
   * 確実に一意の正解が存在し、直近と重複しない問題を生成します。
   */
  public generateNewPuzzle(size: SudokuBoardSize, difficulty: SudokuDifficulty): MiniSudokuState {
    const { boxRows, boxCols } = MiniSudokuEngine.getBoxDimensions(size);
    const targetRemovals = CLUE_REMOVAL_COUNTS[size][difficulty];

    let chosenSolution: number[][] = [];
    let chosenPuzzle: number[][] = [];
    let chosenSignature = '';

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const solution = MiniSudokuEngine.generateSolvedGrid(size);
      const puzzle = solution.map((row) => [...row]);
      const positions = MiniSudokuEngine.shuffle(
        Array.from({ length: size * size }, (_, idx) => ({
          row: Math.floor(idx / size),
          col: idx % size,
        }))
      );

      let removed = 0;
      for (const pos of positions) {
        if (removed >= targetRemovals) {
          break;
        }
        const backup = puzzle[pos.row][pos.col];
        puzzle[pos.row][pos.col] = 0;
        if (MiniSudokuEngine.countSolutions(puzzle, size, 2) === 1) {
          removed += 1;
        } else {
          puzzle[pos.row][pos.col] = backup;
        }
      }

      const signature = puzzle.flat().join('');
      chosenSolution = solution;
      chosenPuzzle = puzzle;
      chosenSignature = signature;

      if (!this.recentSignatures.includes(signature)) {
        break;
      }
    }

    this.recentSignatures = [chosenSignature, ...this.recentSignatures].slice(0, 20);

    const cells: SudokuCell[][] = chosenPuzzle.map((rowArr, r) =>
      rowArr.map((val, c) => ({
        row: r,
        col: c,
        value: val,
        fixed: val !== 0,
        isError: false,
        isHinted: false,
      }))
    );

    // 最初の空マスを自動選択しておき、すぐ入力できるようにする
    let firstEmpty: { row: number; col: number } | null = null;
    for (let r = 0; r < size && !firstEmpty; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!cells[r][c].fixed) {
          firstEmpty = { row: r, col: c };
          break;
        }
      }
    }

    this.state = {
      size,
      boxRows,
      boxCols,
      difficulty,
      cells,
      solution: chosenSolution,
      selectedCell: firstEmpty,
      mistakes: 0,
      hintsUsed: 0,
      elapsedSeconds: 0,
      isCleared: false,
      score: 0,
      statusMessage: `${size}×${size}（${SUDOKU_DIFFICULTY_META[difficulty].label}）スタート！空マスに数字を入れよう！`,
    };
    return this.state;
  }

  public selectCell(row: number, col: number): MiniSudokuState {
    if (
      this.state.isCleared ||
      row < 0 ||
      col < 0 ||
      row >= this.state.size ||
      col >= this.state.size
    ) {
      return this.state;
    }
    this.state = {
      ...this.state,
      selectedCell: { row, col },
    };
    return this.state;
  }

  public tickSecond(): MiniSudokuState {
    if (this.state.isCleared) {
      return this.state;
    }
    this.state = {
      ...this.state,
      elapsedSeconds: this.state.elapsedSeconds + 1,
    };
    return this.state;
  }

  /**
   * 選択中のマスに数字を入力します（0 は消去）。
   */
  public inputNumber(num: number): {
    state: MiniSudokuState;
    outcome: 'ignored' | 'cleared-cell' | 'correct' | 'mistake' | 'victory';
  } {
    if (this.state.isCleared || !this.state.selectedCell) {
      return { state: this.state, outcome: 'ignored' };
    }
    const { row, col } = this.state.selectedCell;
    const target = this.state.cells[row]?.[col];
    if (!target || target.fixed) {
      return { state: this.state, outcome: 'ignored' };
    }
    if (num < 0 || num > this.state.size) {
      return { state: this.state, outcome: 'ignored' };
    }

    if (num === 0) {
      const nextCells = this.state.cells.map((rArr, r) =>
        rArr.map((cell, c) =>
          r === row && c === col
            ? { ...cell, value: 0, isError: false, isHinted: false }
            : cell
        )
      );
      this.state = {
        ...this.state,
        cells: nextCells,
        statusMessage: 'マスの数字を消しました。',
      };
      return { state: this.state, outcome: 'cleared-cell' };
    }

    const expected = this.state.solution[row][col];
    const isCorrect = num === expected;
    const nextMistakes = isCorrect ? this.state.mistakes : this.state.mistakes + 1;

    const nextCells = this.state.cells.map((rArr, r) =>
      rArr.map((cell, c) =>
        r === row && c === col
          ? { ...cell, value: num, isError: !isCorrect, isHinted: false }
          : cell
      )
    );

    const allSolved = nextCells.every((rArr, r) =>
      rArr.every((cell, c) => cell.value === this.state.solution[r][c])
    );

    if (allSolved) {
      const finalScore = this.calculateClearScore(
        this.state.size,
        this.state.difficulty,
        this.state.elapsedSeconds,
        nextMistakes,
        this.state.hintsUsed
      );
      this.state = {
        ...this.state,
        cells: nextCells,
        mistakes: nextMistakes,
        isCleared: true,
        score: finalScore,
        statusMessage: `パーフェクト完成！スコア ${finalScore} 点獲得！`,
      };
      return { state: this.state, outcome: 'victory' };
    }

    this.state = {
      ...this.state,
      cells: nextCells,
      mistakes: nextMistakes,
      statusMessage: isCorrect
        ? 'ナイス！その調子で残りのマスも埋めよう！'
        : 'おっと！行・列・ブロックのどこかで重複する数字です。別の数字を試してね！',
    };
    return { state: this.state, outcome: isCorrect ? 'correct' : 'mistake' };
  }

  /**
   * 選択中の未完成マス（または最初の未完成マス）に正解の数字を1つ開示します。
   */
  public applyHint(): { state: MiniSudokuState; applied: boolean; victory: boolean } {
    if (this.state.isCleared) {
      return { state: this.state, applied: false, victory: false };
    }

    let targetPos: { row: number; col: number } | null = null;
    if (this.state.selectedCell) {
      const { row, col } = this.state.selectedCell;
      const cell = this.state.cells[row]?.[col];
      if (cell && !cell.fixed && cell.value !== this.state.solution[row][col]) {
        targetPos = { row, col };
      }
    }

    if (!targetPos) {
      for (let r = 0; r < this.state.size && !targetPos; r += 1) {
        for (let c = 0; c < this.state.size; c += 1) {
          const cell = this.state.cells[r][c];
          if (!cell.fixed && cell.value !== this.state.solution[r][c]) {
            targetPos = { row: r, col: c };
            break;
          }
        }
      }
    }

    if (!targetPos) {
      return { state: this.state, applied: false, victory: false };
    }

    const { row, col } = targetPos;
    const answer = this.state.solution[row][col];
    const nextHints = this.state.hintsUsed + 1;

    const nextCells = this.state.cells.map((rArr, r) =>
      rArr.map((cell, c) =>
        r === row && c === col
          ? { ...cell, value: answer, isError: false, isHinted: true }
          : cell
      )
    );

    const allSolved = nextCells.every((rArr, r) =>
      rArr.every((cell, c) => cell.value === this.state.solution[r][c])
    );

    if (allSolved) {
      const finalScore = this.calculateClearScore(
        this.state.size,
        this.state.difficulty,
        this.state.elapsedSeconds,
        this.state.mistakes,
        nextHints
      );
      this.state = {
        ...this.state,
        cells: nextCells,
        selectedCell: targetPos,
        hintsUsed: nextHints,
        isCleared: true,
        score: finalScore,
        statusMessage: `クリアおめでとう！スコア ${finalScore} 点獲得！`,
      };
      return { state: this.state, applied: true, victory: true };
    }

    this.state = {
      ...this.state,
      cells: nextCells,
      selectedCell: targetPos,
      hintsUsed: nextHints,
      statusMessage: `ヒントを使用しました！（正解は「${answer}」）`,
    };
    return { state: this.state, applied: true, victory: false };
  }

  private calculateClearScore(
    size: SudokuBoardSize,
    difficulty: SudokuDifficulty,
    seconds: number,
    mistakes: number,
    hintsUsed: number
  ): number {
    const sizeBonus = size === 6 ? 600 : 0;
    const base = SUDOKU_DIFFICULTY_META[difficulty].baseScore + sizeBonus;
    const timePenalty = seconds * (size === 6 ? 3 : 4);
    const mistakePenalty = mistakes * 120;
    const hintPenalty = hintsUsed * 150;
    return Math.max(100, base - timePenalty - mistakePenalty - hintPenalty);
  }

  public reset(): MiniSudokuState {
    return this.generateNewPuzzle(this.state.size, this.state.difficulty);
  }
}
