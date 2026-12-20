/**
 * Web Audio API レトロゲーム効果音エンジン
 * 16bit/8bitゲーム風の心地よいシンセ効果音を生成し、ON/OFF設定を保持します。
 */

import { storageService } from './StorageService';

export class SoundEngine {
  private audioCtx: AudioContext | null = null;
  private enabled: boolean;

  constructor() {
    this.enabled = storageService.isSoundEnabled();
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    storageService.setSoundEnabled(next);
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playClick();
    }
    return next;
  }

  /**
   * ブラウザのユーザー操作後に AudioContext を安全に初期化・再開します。
   */
  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    try {
      if (!this.audioCtx) {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) {
          return null;
        }
        this.audioCtx = new AudioCtxCtor();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => {
          // 自動再生ポリシーによる一時的な失敗は安全に無視します
        });
      }
      return this.audioCtx;
    } catch (error) {
      console.error('[SoundEngine] AudioContext の初期化に失敗しました:', error);
      return null;
    }
  }

  /**
   * 単音トーンを再生する内部ユーティリティ
   */
  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume: number = 0.08,
    delaySec: number = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (typeof slideToFreq === 'number') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + durationSec);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch (error) {
      console.error('[SoundEngine] 効果音の再生に失敗しました:', error);
    }
  }

  public playClick(): void {
    this.playTone(620, 0.07, 'square', 0.055, 0, 780);
  }

  public playTick(pitchFactor: number = 1): void {
    const baseFreq = Math.min(1100, Math.max(360, 520 * pitchFactor));
    this.playTone(baseFreq, 0.035, 'triangle', 0.09, 0, baseFreq * 0.7);
  }

  public playFlip(): void {
    this.playTone(440, 0.08, 'triangle', 0.07, 0, 660);
  }

  public playMerge(value: number): void {
    const step = Math.min(12, Math.log2(Math.max(2, value)));
    const freq = 320 + step * 55;
    this.playTone(freq, 0.11, 'square', 0.06, 0, freq * 1.25);
  }

  public playDice(): void {
    this.playTone(280, 0.05, 'triangle', 0.07, 0, 420);
    this.playTone(360, 0.05, 'triangle', 0.06, 0.06, 510);
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.15, 'square', 0.065, idx * 0.085);
    });
  }

  public playSuperWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.34 : 0.12, 'square', 0.07, idx * 0.08);
    });
  }

  public playRetryHint(): void {
    this.playTone(493.88, 0.12, 'triangle', 0.08, 0);
    this.playTone(587.33, 0.16, 'triangle', 0.08, 0.11);
  }

  public playMiss(): void {
    this.playTone(320, 0.14, 'sawtooth', 0.055, 0, 210);
    this.playTone(210, 0.22, 'sawtooth', 0.055, 0.13, 150);
  }

  public playMatch(): void {
    this.playTone(587.33, 0.09, 'triangle', 0.075, 0);
    this.playTone(880.0, 0.14, 'triangle', 0.075, 0.08);
  }

  public playError(): void {
    this.playMiss();
  }

  public playCoin(isBig: boolean = false): void {
    if (isBig) {
      this.playTone(880, 0.08, 'square', 0.06, 0, 1174.66);
      this.playTone(1174.66, 0.14, 'square', 0.065, 0.07, 1567.98);
    } else {
      this.playTone(987.77, 0.06, 'square', 0.055, 0);
      this.playTone(1318.51, 0.1, 'square', 0.055, 0.055);
    }
  }

  public playBomb(): void {
    this.playTone(180, 0.18, 'sawtooth', 0.08, 0, 65);
    this.playTone(110, 0.24, 'square', 0.07, 0.08, 45);
  }

  public playReelStop(): void {
    this.playTone(460, 0.06, 'triangle', 0.085, 0, 290);
  }

  public playPerfect(): void {
    const notes = [659.25, 880, 1174.66, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'triangle', 0.075, idx * 0.055);
    });
  }

  public playTarotMagic(): void {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'sine', 0.065, idx * 0.075);
    });
  }

  public playColorNote(padIndex: number): void {
    // 4色パッド（赤・青・緑・黄）ごとの識別しやすい音階
    const notes = [329.63, 440.0, 554.37, 659.25];
    const freq = notes[padIndex % notes.length] ?? 440.0;
    this.playTone(freq, 0.22, 'triangle', 0.085, 0);
  }
}

export const soundEngine = new SoundEngine();
