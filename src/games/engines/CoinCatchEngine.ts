/**
 * コインキャッチ（COIN CATCH）ゲームエンジン
 * 60秒間のアクションゲーム。時間経過で落下速度が上昇し、コイン（10点）・大きなコイン（30点）を集め、
 * ドクロ爆弾（ライフ-1）を避けるリアルタイム物理・当たり判定を管理します。
 */

import { BaseGameEngine } from './BaseGameEngine';

export type FallingItemKind = 'coin' | 'big-coin' | 'bomb';
export type CoinCatchPhase = 'IDLE' | 'PLAYING' | 'FINISHED';

export interface FallingItem {
  readonly id: number;
  readonly kind: FallingItemKind;
  readonly x: number; // 0..100 (%)
  readonly y: number; // 0..100 (%)
  readonly speed: number; // % / 秒
  readonly radius: number; // %
}

export interface CatchPopup {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone: 'coin' | 'big-coin' | 'bomb';
  readonly ttl: number;
}

export interface CoinCatchState {
  readonly phase: CoinCatchPhase;
  readonly playerX: number; // 10..90 (%)
  readonly targetX: number | null; // タップ・スライド時の移動目標X（nullは停止中）
  readonly timeLeft: number; // 秒（最大60）
  readonly lives: number; // 最大3
  readonly score: number;
  readonly coinsCollected: number;
  readonly bigCoinsCollected: number;
  readonly speedLevel: number; // 1..5
  readonly items: readonly FallingItem[];
  readonly popups: readonly CatchPopup[];
  readonly hitFlashTimer: number;
  readonly finishReason: 'time-up' | 'no-life' | null;
}

export interface CoinCatchStepEvents {
  readonly caughtCoin: boolean;
  readonly caughtBigCoin: boolean;
  readonly hitBomb: boolean;
  readonly finishedNow: boolean;
}

export class CoinCatchEngine extends BaseGameEngine<CoinCatchState> {
  public static readonly DURATION_SECONDS = 60;
  public static readonly INITIAL_LIVES = 3;
  private static readonly PLAYER_Y = 86;
  private static readonly PLAYER_HALF_WIDTH = 7.5;
  private static readonly PLAYER_MOVE_SPEED = 78; // % / 秒

  private nextItemId = 1;
  private nextPopupId = 1;
  private spawnCooldown = 0.4;

  constructor() {
    super(CoinCatchEngine.createInitialState());
  }

  private static createInitialState(): CoinCatchState {
    return {
      phase: 'IDLE',
      playerX: 50,
      targetX: null,
      timeLeft: CoinCatchEngine.DURATION_SECONDS,
      lives: CoinCatchEngine.INITIAL_LIVES,
      score: 0,
      coinsCollected: 0,
      bigCoinsCollected: 0,
      speedLevel: 1,
      items: [],
      popups: [],
      hitFlashTimer: 0,
      finishReason: null,
    };
  }

  public startGame(): CoinCatchState {
    this.nextItemId = 1;
    this.nextPopupId = 1;
    this.spawnCooldown = 0.35;
    this.state = {
      ...CoinCatchEngine.createInitialState(),
      phase: 'PLAYING',
    };
    return this.state;
  }

  /**
   * タッチ・マウス操作でプレイヤーが一定速度で向かう目標の横位置を設定します。
   */
  public setTargetX(percentX: number): CoinCatchState {
    if (this.state.phase !== 'PLAYING' || !Number.isFinite(percentX)) {
      return this.state;
    }
    const clamped = Math.max(8, Math.min(92, percentX));
    this.state = {
      ...this.state,
      targetX: clamped,
    };
    return this.state;
  }

  /**
   * タップ移動目標をクリアします（キーボード・ボタン移動切替時などに使用）。
   */
  public clearTargetX(): CoinCatchState {
    if (this.state.targetX === null) {
      return this.state;
    }
    this.state = {
      ...this.state,
      targetX: null,
    };
    return this.state;
  }

  /**
   * 1フレーム分（dtSec秒）の状態を進めます。
   */
  public step(dtSec: number, moveDirection: -1 | 0 | 1): {
    state: CoinCatchState;
    events: CoinCatchStepEvents;
  } {
    if (this.state.phase !== 'PLAYING') {
      return {
        state: this.state,
        events: { caughtCoin: false, caughtBigCoin: false, hitBomb: false, finishedNow: false },
      };
    }

    const dt = Math.min(0.05, Math.max(0, dtSec));
    const nextTimeLeft = Math.max(0, this.state.timeLeft - dt);
    const elapsed = CoinCatchEngine.DURATION_SECONDS - nextTimeLeft;
    const progress = elapsed / CoinCatchEngine.DURATION_SECONDS; // 0..1

    // 時間経過とともにスピード段階と落下速度を上げる
    const speedMultiplier = 1 + progress * 1.15;
    const speedLevel = Math.min(5, Math.floor(progress * 5) + 1);

    // プレイヤー移動（キーボード／ボタン優先、それ以外はタップ目標位置へ一定速度で移動）
    let nextPlayerX = this.state.playerX;
    let nextTargetX = this.state.targetX;
    const maxStep = CoinCatchEngine.PLAYER_MOVE_SPEED * dt;

    if (moveDirection !== 0) {
      nextTargetX = null;
      nextPlayerX = Math.max(8, Math.min(92, this.state.playerX + moveDirection * maxStep));
    } else if (nextTargetX !== null) {
      const diff = nextTargetX - this.state.playerX;
      if (Math.abs(diff) <= maxStep) {
        nextPlayerX = nextTargetX;
        nextTargetX = null;
      } else {
        nextPlayerX = Math.max(
          8,
          Math.min(92, this.state.playerX + Math.sign(diff) * maxStep)
        );
      }
    }

    // 新規アイテムのランダム出現
    this.spawnCooldown -= dt;
    const workingItems: FallingItem[] = this.state.items.map((item) => ({
      ...item,
      y: item.y + item.speed * dt,
    }));

    if (this.spawnCooldown <= 0) {
      const baseInterval = Math.max(0.32, 0.78 - progress * 0.42);
      this.spawnCooldown = baseInterval * (0.78 + Math.random() * 0.44);
      workingItems.push(this.createRandomItem(speedMultiplier, progress));
    }

    // 当たり判定と画面外除去
    const survivingItems: FallingItem[] = [];
    const nextPopups: CatchPopup[] = this.state.popups
      .map((p) => ({ ...p, y: p.y - 16 * dt, ttl: p.ttl - dt }))
      .filter((p) => p.ttl > 0);

    let score = this.state.score;
    let lives = this.state.lives;
    let coinsCollected = this.state.coinsCollected;
    let bigCoinsCollected = this.state.bigCoinsCollected;
    let hitFlashTimer = Math.max(0, this.state.hitFlashTimer - dt);

    let caughtCoin = false;
    let caughtBigCoin = false;
    let hitBomb = false;

    for (const item of workingItems) {
      const dx = Math.abs(item.x - nextPlayerX);
      const dy = Math.abs(item.y - CoinCatchEngine.PLAYER_Y);
      const hitX = dx < CoinCatchEngine.PLAYER_HALF_WIDTH + item.radius * 0.82;
      const hitY = dy < 6.8 + item.radius * 0.85;

      if (hitX && hitY) {
        if (item.kind === 'coin') {
          score += 10;
          coinsCollected += 1;
          caughtCoin = true;
          nextPopups.push({
            id: this.nextPopupId++,
            x: item.x,
            y: CoinCatchEngine.PLAYER_Y - 8,
            text: '+10',
            tone: 'coin',
            ttl: 0.65,
          });
        } else if (item.kind === 'big-coin') {
          score += 30;
          coinsCollected += 1;
          bigCoinsCollected += 1;
          caughtBigCoin = true;
          nextPopups.push({
            id: this.nextPopupId++,
            x: item.x,
            y: CoinCatchEngine.PLAYER_Y - 10,
            text: '+30!',
            tone: 'big-coin',
            ttl: 0.78,
          });
        } else {
          lives = Math.max(0, lives - 1);
          hitBomb = true;
          hitFlashTimer = 0.45;
          nextPopups.push({
            id: this.nextPopupId++,
            x: item.x,
            y: CoinCatchEngine.PLAYER_Y - 10,
            text: 'BOOM! -1',
            tone: 'bomb',
            ttl: 0.85,
          });
        }
        continue;
      }

      if (item.y <= 108) {
        survivingItems.push(item);
      }
    }

    let phase: CoinCatchPhase = 'PLAYING';
    let finishReason: 'time-up' | 'no-life' | null = null;
    let finishedNow = false;

    if (lives <= 0) {
      phase = 'FINISHED';
      finishReason = 'no-life';
      finishedNow = true;
    } else if (nextTimeLeft <= 0) {
      phase = 'FINISHED';
      finishReason = 'time-up';
      finishedNow = true;
    }

    this.state = {
      phase,
      playerX: nextPlayerX,
      targetX: phase === 'FINISHED' ? null : nextTargetX,
      timeLeft: nextTimeLeft,
      lives,
      score,
      coinsCollected,
      bigCoinsCollected,
      speedLevel,
      items: phase === 'FINISHED' ? [] : survivingItems,
      popups: nextPopups,
      hitFlashTimer,
      finishReason,
    };

    return {
      state: this.state,
      events: { caughtCoin, caughtBigCoin, hitBomb, finishedNow },
    };
  }

  private createRandomItem(speedMultiplier: number, progress: number): FallingItem {
    const roll = Math.random();
    // 終盤ほど爆弾の出現率がやや上がる（22% -> 34%）
    const bombThreshold = 0.22 + progress * 0.12;
    const bigCoinThreshold = bombThreshold + 0.16;

    let kind: FallingItemKind = 'coin';
    let radius = 4.2;
    let baseSpeed = 30 + Math.random() * 10;

    if (roll < bombThreshold) {
      kind = 'bomb';
      radius = 4.8;
      baseSpeed = 33 + Math.random() * 11;
    } else if (roll < bigCoinThreshold) {
      kind = 'big-coin';
      radius = 5.8;
      baseSpeed = 27 + Math.random() * 9;
    }

    const x = 8 + Math.random() * 84;
    return {
      id: this.nextItemId++,
      kind,
      x,
      y: -6,
      speed: baseSpeed * speedMultiplier,
      radius,
    };
  }

  public reset(): CoinCatchState {
    this.nextItemId = 1;
    this.nextPopupId = 1;
    this.spawnCooldown = 0.4;
    this.state = CoinCatchEngine.createInitialState();
    return this.state;
  }
}
