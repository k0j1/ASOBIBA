/**
 * フォーチュンホイール用 ラッキーアイテム組み合わせ生成クラス（厳格OOP）
 * 朝のテレビ占いや占い雑誌のように実在する身近なアイテムを、
 * 色・柄・モチーフ・フレーバー・素材など自然な日本語の組み合わせで数千パターン生成します。
 * 同じアイテム名および同じアイテム種別（例：「傘」「ハンカチ」など）が連続・重複しないよう履歴制御を行います。
 */

export interface GeneratedLuckyItem {
  /** 表示用の完全なラッキーアイテム名（例：「黄色い傘」「うさぎのぬいぐるみ」「コーヒー」） */
  readonly label: string;
  /** 重複回避に使用するアイテム種別キー（例：「傘」「ぬいぐるみ」「コーヒー」） */
  readonly kind: string;
}

interface CombinatorialGroup {
  readonly weight: number;
  readonly modifiers: readonly string[];
  readonly items: readonly string[];
}

export class LuckyItemGenerator {
  /** 同一アイテム種別（例：赤い傘 → 青い傘）の再登場を防ぐ直近クールダウン件数 */
  private static readonly BASE_KIND_COOLDOWN = 60;
  /** 完全一致の再登場を防ぐ最大履歴保持件数 */
  private static readonly MAX_USED_FULL_ITEMS = 500;
  /** ランダム探索の最大試行回数（安全フォールバック用） */
  private static readonly MAX_SAMPLING_ATTEMPTS = 80;

  /**
   * 意味的に自然な日本語になるカテゴリ別の修飾語×実在アイテム定義
   * 合計 3,060 通りの実在ラッキーアイテムパターンを構成します。
   */
  private static readonly GROUPS: readonly CombinatorialGroup[] = [
    // 1. 色・柄 × 日用品・ファッション・文房具（32 × 52 = 1,664通り）
    {
      weight: 34,
      modifiers: [
        '赤い',
        '赤の',
        '青い',
        '青の',
        '黄色い',
        '白い',
        '黒い',
        'ピンクの',
        '水色の',
        '緑の',
        '黄緑の',
        'オレンジの',
        '紫の',
        'ベージュの',
        'ネイビーの',
        '茶色の',
        'グレーの',
        'パステルピンクの',
        'ミントグリーンの',
        'ラベンダーの',
        'クリーム色の',
        'ワインレッドの',
        'レモンイエローの',
        'スカイブルーの',
        'チェック柄の',
        'ストライプの',
        'ドット柄の',
        'ボーダー柄の',
        '花柄の',
        '星柄の',
        '無地の',
        'バイカラーの',
      ],
      items: [
        '傘',
        '折りたたみ傘',
        'ハンカチ',
        'タオルハンカチ',
        'ボールペン',
        'シャープペンシル',
        'メモ帳',
        'ノート',
        '付箋',
        'クリアファイル',
        'ペンケース',
        'マグカップ',
        'タンブラー',
        '水筒',
        '靴下',
        'スニーカー',
        'トートバッグ',
        'エコバッグ',
        'ポーチ',
        'リュック',
        'マフラー',
        '手袋',
        'ニット帽',
        'キャップ',
        'ヘアゴム',
        'シュシュ',
        'キーホルダー',
        'パスケース',
        'スマホケース',
        'ブックカバー',
        'しおり',
        'クッション',
        'ブランケット',
        'コースター',
        'エプロン',
        'お弁当箱',
        'スリッパ',
        '腕時計',
        '手鏡',
        '名刺入れ',
        '財布',
        'ミニタオル',
        'ランチョンマット',
        'カードケース',
        'マスキングテープ',
        'ストラップ',
        '折りたたみミラー',
        '眼鏡ケース',
        'イヤホンケース',
        'ネックストラップ',
        'バンダナ',
        'コインケース',
      ],
    },
    // 2. 動物・身近なモチーフ × 雑貨・グッズ（24 × 20 = 480通り）
    {
      weight: 20,
      modifiers: [
        'うさぎの',
        '猫の',
        '柴犬の',
        'くまの',
        'パンダの',
        'ペンギンの',
        'ふくろうの',
        'ハリネズミの',
        'あざらしの',
        'リスの',
        'インコの',
        'ひよこの',
        'イルカの',
        '白くまの',
        'かわうその',
        '四つ葉の',
        'ひまわりの',
        '桜の',
        '星の',
        '月の',
        'いちごの',
        'レモンの',
        'りんごの',
        '音符の',
      ],
      items: [
        'ぬいぐるみ',
        'キーホルダー',
        'ストラップ',
        'ハンカチ',
        '靴下',
        'マグカップ',
        'ポーチ',
        'ステッカー',
        'ポストカード',
        'メモ帳',
        'しおり',
        'クリアファイル',
        '缶バッジ',
        'エコバッグ',
        'ピンバッジ',
        'ミニタオル',
        'スマホリング',
        'マグネット',
        'チャーム',
        'タオル',
      ],
    },
    // 3. カフェ・お茶系ドリンク（9 × 16 = 144通り）
    {
      weight: 10,
      modifiers: [
        '',
        '温かい',
        '冷たい',
        '淹れたての',
        '香り豊かな',
        '甘めの',
        'すっきりした',
        'お気に入りの',
        '特製',
      ],
      items: [
        'コーヒー',
        'カフェラテ',
        'カフェモカ',
        'カプチーノ',
        '紅茶',
        'レモンティー',
        'ミルクティー',
        'アールグレイ',
        '緑茶',
        'ほうじ茶',
        'ほうじ茶ラテ',
        '抹茶ラテ',
        'ココア',
        'ジャスミン茶',
        'ルイボスティー',
        'チャイ',
      ],
    },
    // 4. ホット／アイス定番カフェドリンク（2 × 10 = 20通り）
    {
      weight: 4,
      modifiers: ['ホット', 'アイス'],
      items: [
        'コーヒー',
        'カフェラテ',
        'カフェモカ',
        'ミルクティー',
        'レモンティー',
        'ココア',
        '抹茶ラテ',
        'ほうじ茶ラテ',
        'チャイ',
        'カプチーノ',
      ],
    },
    // 5. フルーツ・炭酸系ドリンク（6 × 12 = 72通り）
    {
      weight: 6,
      modifiers: ['', '冷たい', 'さわやかな', 'しぼりたての', '甘酸っぱい', 'ひんやりした'],
      items: [
        'オレンジジュース',
        'アップルジュース',
        'グレープフルーツジュース',
        'レモネード',
        'はちみつレモン',
        'クリームソーダ',
        'メロンソーダ',
        'バナナジュース',
        'いちごミルク',
        '炭酸水',
        'ジンジャーエール',
        'スポーツドリンク',
      ],
    },
    // 6. フレーバー × スイーツ・焼き菓子（18 × 16 = 288通り）
    {
      weight: 12,
      modifiers: [
        'いちごの',
        'チョコレートの',
        '抹茶の',
        'キャラメルの',
        'バニラの',
        'チーズの',
        'レモンの',
        'ブルーベリーの',
        '栗の',
        'さつまいもの',
        'はちみつの',
        'アーモンドの',
        'メープルの',
        'ミルクの',
        'りんごの',
        'マンゴーの',
        'バナナの',
        'ピーチの',
      ],
      items: [
        'ショートケーキ',
        'タルト',
        'クッキー',
        'マフィン',
        'ドーナツ',
        'プリン',
        'パウンドケーキ',
        'マカロン',
        'クレープ',
        'アイスクリーム',
        'シュークリーム',
        'ワッフル',
        'ロールケーキ',
        'スコーン',
        'ゼリー',
        'パンケーキ',
      ],
    },
    // 7. 素材・テイスト × インテリア・小物（16 × 22 = 352通り）
    {
      weight: 10,
      modifiers: [
        '木製の',
        'ガラスの',
        '陶器の',
        '金属製の',
        '革の',
        'キャンバス地の',
        'アンティーク調の',
        'シンプルな',
        '丸い',
        '四角い',
        '小さな',
        'レトロな',
        '北欧風の',
        'カラフルな',
        'キラキラした',
        'ナチュラルな',
      ],
      items: [
        'コースター',
        'フォトフレーム',
        '花瓶',
        '置時計',
        'マグカップ',
        'トレー',
        'ペン立て',
        '小物入れ',
        'キーホルダー',
        'ブックエンド',
        'キャンドルホルダー',
        'ミラー',
        'タンブラー',
        '貯金箱',
        'チャーム',
        'クリップ',
        'アクセサリーケース',
        'アロマディフューザー',
        '箸置き',
        'ティッシュケース',
        'ルームランプ',
        '観葉植物の鉢',
      ],
    },
    // 8. 単体で定番の身近な日用品・フード（1 × 40 = 40通り）
    {
      weight: 4,
      modifiers: [''],
      items: [
        'メロンパン',
        'クロワッサン',
        'カレーパン',
        'あんぱん',
        'おにぎり',
        'サンドイッチ',
        'フルーツサンド',
        'たい焼き',
        'どら焼き',
        'みたらし団子',
        'ヨーグルト',
        '観葉植物',
        'アロマキャンドル',
        'お気に入りの文庫本',
        'ワイヤレスイヤホン',
        'リップクリーム',
        'ハンドクリーム',
        'メガネ拭き',
        'ミントタブレット',
        '目薬',
        '万年筆',
        '蛍光ペン',
        '日焼け止め',
        '折り紙',
        '付箋セット',
        'ポケットティッシュ',
        '絆創膏',
        'ミニ扇風機',
        'カイロ',
        '入浴剤',
        'ヘアブラシ',
        'あぶらとり紙',
        '定規',
        '修正テープ',
        'ホッチキス',
        '単語帳',
        '手帳',
        '卓上カレンダー',
        'ホットミルク',
        'バナナ',
      ],
    },
  ];

  private usedFullItems: Set<string>;
  private recentKinds: string[];
  private readonly totalWeight: number;

  public constructor(
    initialUsedFullItems: readonly string[] = [],
    initialRecentKinds: readonly string[] = []
  ) {
    this.usedFullItems = new Set<string>(
      initialUsedFullItems.slice(0, LuckyItemGenerator.MAX_USED_FULL_ITEMS)
    );
    this.recentKinds = initialRecentKinds.slice(0, LuckyItemGenerator.BASE_KIND_COOLDOWN);
    this.totalWeight = LuckyItemGenerator.GROUPS.reduce((sum, group) => sum + group.weight, 0);
  }

  /**
   * 理論上の総ユニーク組み合わせパターン数を返します。
   */
  public getTotalPatternCount(): number {
    return LuckyItemGenerator.GROUPS.reduce(
      (sum, group) => sum + group.modifiers.length * group.items.length,
      0
    );
  }

  /**
   * 同じアイテム名・同じアイテム種別が被らないように、ランダムに1件のラッキーアイテムを生成します。
   */
  public drawNext(): GeneratedLuckyItem {
    try {
      // 1) まずは「完全一致なし」かつ「直近クールダウン内の種別被りなし」を優先探索
      for (let attempt = 0; attempt < LuckyItemGenerator.MAX_SAMPLING_ATTEMPTS; attempt++) {
        const candidate = this.sampleOne();
        if (
          !this.usedFullItems.has(candidate.label) &&
          !this.recentKinds.includes(candidate.kind)
        ) {
          this.recordDrawn(candidate);
          return candidate;
        }
      }

      // 2) 全件探索で未登場かつ種別被りなしの候補を確実に抽出
      const fallback = this.findUnusedCandidate();
      if (fallback) {
        this.recordDrawn(fallback);
        return fallback;
      }

      // 3) 全パターンを使い切った場合は履歴をリセットして新鮮に再抽選
      this.usedFullItems.clear();
      this.recentKinds = this.recentKinds.slice(0, 10);
      const fresh = this.sampleOne();
      this.recordDrawn(fresh);
      return fresh;
    } catch (error) {
      console.error('[LuckyItemGenerator] ラッキーアイテムの生成に失敗しました:', error);
      return { label: 'コーヒー', kind: 'コーヒー' };
    }
  }

  /**
   * セッション内の重複回避履歴を初期化します。
   */
  public resetSessionHistory(): void {
    this.usedFullItems.clear();
    this.recentKinds = [];
  }

  private sampleOne(): GeneratedLuckyItem {
    const group = this.pickWeightedGroup();
    const modifier = group.modifiers[Math.floor(Math.random() * group.modifiers.length)] ?? '';
    const item = group.items[Math.floor(Math.random() * group.items.length)] ?? 'コーヒー';
    return {
      label: `${modifier}${item}`,
      kind: item,
    };
  }

  private pickWeightedGroup(): CombinatorialGroup {
    let cursor = Math.random() * this.totalWeight;
    for (const group of LuckyItemGenerator.GROUPS) {
      cursor -= group.weight;
      if (cursor <= 0) {
        return group;
      }
    }
    return LuckyItemGenerator.GROUPS[0];
  }

  private findUnusedCandidate(): GeneratedLuckyItem | null {
    const groupIndices = LuckyItemGenerator.GROUPS.map((_, idx) => idx);
    this.shuffleInPlace(groupIndices);

    // 種別被りも完全一致もない候補を探索
    for (const groupIdx of groupIndices) {
      const group = LuckyItemGenerator.GROUPS[groupIdx];
      const itemIndices = group.items.map((_, idx) => idx);
      this.shuffleInPlace(itemIndices);

      for (const itemIdx of itemIndices) {
        const item = group.items[itemIdx];
        if (this.recentKinds.includes(item)) {
          continue;
        }
        const modIndices = group.modifiers.map((_, idx) => idx);
        this.shuffleInPlace(modIndices);
        for (const modIdx of modIndices) {
          const label = `${group.modifiers[modIdx]}${item}`;
          if (!this.usedFullItems.has(label)) {
            return { label, kind: item };
          }
        }
      }
    }

    // 種別クールダウンを緩和して未登場の完全一致候補を探索
    for (const groupIdx of groupIndices) {
      const group = LuckyItemGenerator.GROUPS[groupIdx];
      for (const item of group.items) {
        for (const modifier of group.modifiers) {
          const label = `${modifier}${item}`;
          if (!this.usedFullItems.has(label)) {
            return { label, kind: item };
          }
        }
      }
    }

    return null;
  }

  private recordDrawn(drawn: GeneratedLuckyItem): void {
    this.usedFullItems.add(drawn.label);
    if (this.usedFullItems.size > LuckyItemGenerator.MAX_USED_FULL_ITEMS) {
      const oldest = this.usedFullItems.values().next().value;
      if (oldest !== undefined) {
        this.usedFullItems.delete(oldest);
      }
    }

    this.recentKinds = [
      drawn.kind,
      ...this.recentKinds.filter((kind) => kind !== drawn.kind),
    ].slice(0, LuckyItemGenerator.BASE_KIND_COOLDOWN);
  }

  private shuffleInPlace<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = array[i];
      array[i] = array[j];
      array[j] = tmp;
    }
  }
}
