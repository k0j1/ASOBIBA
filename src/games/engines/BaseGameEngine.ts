/**
 * ミニゲームエンジン基底抽象クラス
 * すべてのゲームロジッククラスがこの抽象クラスを継承し、一貫したライフサイクルを保ちます。
 */

export abstract class BaseGameEngine<TState> {
  protected state: TState;

  constructor(initialState: TState) {
    this.state = initialState;
  }

  public getState(): TState {
    return this.state;
  }

  public abstract reset(): TState;
}
