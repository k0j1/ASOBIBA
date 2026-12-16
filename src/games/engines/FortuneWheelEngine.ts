/**
 * 第1号ゲーム：フォーチュンホイール（FORTUNE WHEEL）ゲームエンジン
 * 仕様書 §6 に準拠し、8分割均等確率（各12.5%）の抽選と、
 * 抽選結果とルーレット停止位置を厳密に一致させる角度計算を行います。
 */

import { storageService } from '../../core/StorageService';
import { ASOBIBA_THEME } from '../../theme/theme';
import { BaseGameEngine } from './BaseGameEngine';
import { GeneratedLuckyItem, LuckyItemGenerator } from './LuckyItemGenerator';

export enum FortuneOutcomeTone {
  SUPER = 'super',
  GOOD = 'good',
  NORMAL = 'normal',
  RETRY = 'retry',
  TRICK = 'trick',
}

export interface FortuneSegment {
  readonly index: number;
  readonly id: string;
  readonly label: string;
  readonly probability: number;
  readonly color: string;
  readonly iconType: 'crown' | 'flower' | 'clover' | 'music' | 'sprout' | 'refresh' | 'star' | 'jester';
  readonly headline: string;
  readonly message: string;
  readonly luckyItem: string;
  readonly luckyItemKind: string;
  readonly tone: FortuneOutcomeTone;
}

export interface FortuneWheelState {
  readonly isSpinning: boolean;
  readonly currentRotation: number;
  readonly selectedSegment: FortuneSegment | null;
  readonly spinCount: number;
}

export interface SpinPlan {
  readonly segment: FortuneSegment;
  readonly targetRotation: number;
  readonly durationMs: number;
}

export class FortuneWheelEngine extends BaseGameEngine<FortuneWheelState> {
  public static readonly SEGMENT_COUNT = 8;
  public static readonly SEGMENT_ANGLE = 360 / FortuneWheelEngine.SEGMENT_COUNT;

  private readonly segments: readonly FortuneSegment[];
  private readonly luckyItemGenerator: LuckyItemGenerator;

  constructor(luckyItemGenerator?: LuckyItemGenerator) {
    super({
      isSpinning: false,
      currentRotation: 0,
      selectedSegment: null,
      spinCount: 0,
    });

    const persisted = storageService.getRecentLuckyItemState();
    this.luckyItemGenerator =
      luckyItemGenerator ??
      new LuckyItemGenerator(persisted.recentItems, persisted.recentKinds);

    const wheelColors = ASOBIBA_THEME.colors.wheelSegments;
    this.segments = [
      {
        index: 0,
        id: 'daikichi',
        label: '大吉',
        probability: 12.5,
        color: wheelColors[0],
        iconType: 'crown',
        headline: 'おめでとう！最高の大吉！',
        message: '何をやっても絶好調な一日！新しいことにチャレンジすると嬉しい発見がありそう。',
        luckyItem: '黄色い傘',
        luckyItemKind: '傘',
        tone: FortuneOutcomeTone.SUPER,
      },
      {
        index: 1,
        id: 'chukichi',
        label: '中吉',
        probability: 12.5,
        color: wheelColors[1],
        iconType: 'flower',
        headline: 'とってもいい感じの中吉！',
        message: '穏やかでハッピーな時間が流れます。好きな飲み物でほっと一息つくのも吉。',
        luckyItem: 'コーヒー',
        luckyItemKind: 'コーヒー',
        tone: FortuneOutcomeTone.GOOD,
      },
      {
        index: 2,
        id: 'shokichi',
        label: '小吉',
        probability: 12.5,
        color: wheelColors[2],
        iconType: 'clover',
        headline: 'ささやかな幸せの小吉！',
        message: '身近なところに小さなラッキーが隠れています。いつもの道を少しだけ楽しんでみよう。',
        luckyItem: '青いハンカチ',
        luckyItemKind: 'ハンカチ',
        tone: FortuneOutcomeTone.GOOD,
      },
      {
        index: 3,
        id: 'kichi',
        label: '吉',
        probability: 12.5,
        color: wheelColors[3],
        iconType: 'music',
        headline: '安定した運気の吉！',
        message: 'マイペースに進めばバッチリうまくいきます。好きな音楽を聴くとさらに運気アップ！',
        luckyItem: '赤のボールペン',
        luckyItemKind: 'ボールペン',
        tone: FortuneOutcomeTone.NORMAL,
      },
      {
        index: 4,
        id: 'suekichi',
        label: '末吉',
        probability: 12.5,
        color: wheelColors[4],
        iconType: 'sprout',
        headline: 'これからグングン伸びる末吉！',
        message: '今は小さな芽でも、じっくり育てれば大きく開花します。焦らずコツコツがカギ！',
        luckyItem: '観葉植物',
        luckyItemKind: '観葉植物',
        tone: FortuneOutcomeTone.NORMAL,
      },
      {
        index: 5,
        id: 'mouichido',
        label: 'もう一度',
        probability: 12.5,
        color: wheelColors[5],
        iconType: 'refresh',
        headline: 'チャンス到来！もう一度回そう！',
        message: '運命の歯車がもう一度まわる合図！スタートボタンを押して新しい運勢を占ってね。',
        luckyItem: 'ミントタブレット',
        luckyItemKind: 'ミントタブレット',
        tone: FortuneOutcomeTone.RETRY,
      },
      {
        index: 6,
        id: 'super-lucky',
        label: '超ラッキー',
        probability: 12.5,
        color: wheelColors[6],
        iconType: 'star',
        headline: '奇跡レベルの超ラッキー！！',
        message: '星たちがあなたを全力応援中！思わぬビッグチャンスが舞い込む予感です！',
        luckyItem: 'うさぎのぬいぐるみ',
        luckyItemKind: 'ぬいぐるみ',
        tone: FortuneOutcomeTone.SUPER,
      },
      {
        index: 7,
        id: 'mischief',
        label: '運命のいたずら',
        probability: 12.5,
        color: wheelColors[7],
        iconType: 'jester',
        headline: 'ハプニングも楽しむ運命のいたずら！',
        message: '予想外の出来事こそ面白い物語の始まり。笑い飛ばせばラッキーに早変わり！',
        luckyItem: 'チョコレート',
        luckyItemKind: 'チョコレート',
        tone: FortuneOutcomeTone.TRICK,
      },
    ];
  }

  public getSegments(): readonly FortuneSegment[] {
    return this.segments;
  }

  /**
   * 組み合わせ生成エンジンから、重複・種別被りのないラッキーアイテムを1件取得します。
   */
  public drawRandomLuckyItem(): GeneratedLuckyItem {
    return this.luckyItemGenerator.drawNext();
  }

  /**
   * 8分割均等確率（各12.5%）でランダムに1項目を抽選します。
   */
  public drawRandomSegment(): FortuneSegment {
    const index = Math.floor(Math.random() * FortuneWheelEngine.SEGMENT_COUNT);
    const baseSegment = this.segments[index] ?? this.segments[0];
    const drawnItem = this.drawRandomLuckyItem();
    return {
      ...baseSegment,
      luckyItem: drawnItem.label,
      luckyItemKind: drawnItem.kind,
    };
  }

  /**
   * 抽選結果を決定し、上部ポインター（0度位置）がそのセグメントの中央付近に
   * 確実に停止する回転角度を算出します。
   * セグメント i は時計回りに [i * 45° - 22.5°, i * 45° + 22.5°] に描画される前提です。
   */
  public startSpin(): SpinPlan | null {
    if (this.state.isSpinning) {
      return null;
    }

    const segment = this.drawRandomSegment();
    const segmentCenterAngle = segment.index * FortuneWheelEngine.SEGMENT_ANGLE;
    // セグメント境界に止まらないよう、中央 ±11° の安全な範囲でランダムな揺らぎを付与
    const safeOffset = (Math.random() - 0.5) * 22;
    const desiredMod = (360 - ((segmentCenterAngle + safeOffset + 360) % 360)) % 360;

    const currentMod = ((this.state.currentRotation % 360) + 360) % 360;
    let delta = desiredMod - currentMod;
    if (delta < 0) {
      delta += 360;
    }

    // 最低6〜8回転させて気持ちよく減速停止させる
    const fullTurns = (6 + Math.floor(Math.random() * 3)) * 360;
    const targetRotation = this.state.currentRotation + fullTurns + delta;
    const durationMs = 4200;

    this.state = {
      ...this.state,
      isSpinning: true,
      currentRotation: targetRotation,
    };

    return {
      segment,
      targetRotation,
      durationMs,
    };
  }

  /**
   * 回転完了時に状態を確定します。
   */
  public finishSpin(segment: FortuneSegment): FortuneWheelState {
    this.state = {
      ...this.state,
      isSpinning: false,
      selectedSegment: segment,
      spinCount: this.state.spinCount + 1,
    };
    return this.state;
  }

  public reset(): FortuneWheelState {
    this.luckyItemGenerator.resetSessionHistory();
    this.state = {
      isSpinning: false,
      currentRotation: 0,
      selectedSegment: null,
      spinCount: 0,
    };
    return this.state;
  }
}
