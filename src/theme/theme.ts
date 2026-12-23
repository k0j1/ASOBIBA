/**
 * ASOBIBA グローバルテーマ定義ファイル
 * 色・フォント・余白・角丸・シャドウのすべてのデザイントークンを一元管理します。
 * コンポーネント内でのスタイル値のハードコードを防ぎ、テーマ全体の一貫性を保ちます。
 */

export interface ThemeTokens {
  readonly colors: {
    // ベース背景・サーフェス
    readonly pageBg: string;
    readonly pageBgSubtle: string;
    readonly cardBg: string;
    readonly cardBgTint: string;
    readonly cardBorder: string;
    readonly cardBorderStrong: string;
    readonly dividerGold: string;
    readonly newTrayBg: string;
    readonly newTrayBorder: string;
    readonly splashBg: string;

    // ヘッダー・フッター
    readonly headerGradientTop: string;
    readonly headerGradientBottom: string;
    readonly headerBorderBottom: string;
    readonly navContainerBg: string;
    readonly navContainerBorder: string;
    readonly navActiveBgTop: string;
    readonly navActiveBgBottom: string;
    readonly navActiveBorder: string;
    readonly footerWoodBg: string;
    readonly footerWoodDark: string;
    readonly footerGrassTop: string;
    readonly footerGrassDark: string;

    // テキストカラー
    readonly textPrimary: string;
    readonly textSecondary: string;
    readonly textMuted: string;
    readonly textInverse: string;
    readonly textLogoGold: string;
    readonly textOutlineBrown: string;
    readonly textOutlineIndigo: string;

    // ブランド・アクセント・ボタン
    readonly pinkBtnTop: string;
    readonly pinkBtnBottom: string;
    readonly pinkBtnShadow: string;
    readonly pinkBtnBorder: string;
    readonly orangeBtnTop: string;
    readonly orangeBtnBottom: string;
    readonly orangeBtnShadow: string;
    readonly orangeBtnBorder: string;
    readonly blueBtnTop: string;
    readonly blueBtnBottom: string;
    readonly blueBtnShadow: string;
    readonly creamBtnBg: string;
    readonly creamBtnBorder: string;
    readonly creamBtnShadow: string;

    // リボン見出し
    readonly ribbonRedTop: string;
    readonly ribbonRedBottom: string;
    readonly ribbonRedBorder: string;
    readonly ribbonPurpleTop: string;
    readonly ribbonPurpleBottom: string;
    readonly ribbonPurpleBorder: string;
    readonly ribbonOrangeTop: string;
    readonly ribbonOrangeBottom: string;
    readonly ribbonOrangeBorder: string;
    readonly ribbonIndigoTop: string;
    readonly ribbonIndigoBottom: string;
    readonly ribbonIndigoBorder: string;
    readonly ribbonGoldTop: string;
    readonly ribbonGoldBottom: string;
    readonly ribbonGoldBorder: string;
    readonly ribbonGreenTop: string;
    readonly ribbonGreenBottom: string;
    readonly ribbonGreenBorder: string;

    // カテゴリーカード
    readonly categoryBrainBgStart: string;
    readonly categoryBrainBgEnd: string;
    readonly categoryBrainBorder: string;
    readonly categoryBrainTitle: string;
    readonly categoryActionBgStart: string;
    readonly categoryActionBgEnd: string;
    readonly categoryActionBorder: string;
    readonly categoryActionTitle: string;
    readonly categoryLuckBgStart: string;
    readonly categoryLuckBgEnd: string;
    readonly categoryLuckBorder: string;
    readonly categoryLuckTitle: string;

    // 新規ゲーム専用テーマトークン（タロット・カラー記憶・ジャストストップ）
    readonly tarotBgDeep: string;
    readonly tarotBgMid: string;
    readonly tarotSurface: string;
    readonly tarotGold: string;
    readonly tarotGoldSoft: string;
    readonly tarotText: string;
    readonly tarotTextMuted: string;
    readonly simonRed: string;
    readonly simonRedGlow: string;
    readonly simonBlue: string;
    readonly simonBlueGlow: string;
    readonly simonGreen: string;
    readonly simonGreenGlow: string;
    readonly simonYellow: string;
    readonly simonYellowGlow: string;
    readonly gaugePerfect: string;
    readonly gaugeGreat: string;
    readonly gaugeGood: string;
    readonly gaugeMiss: string;

    // シェーダー・スポットライト・マジックオーブ・チャートグラフィック
    readonly spotlightWarm: string;
    readonly sheenLight: string;
    readonly orbCoreIdle: string;
    readonly orbCoreActive: string;
    readonly orbCoreVictory: string;
    readonly orbCoreDanger: string;
    readonly chartBarPrimary: string;
    readonly chartBarSecondary: string;
    readonly chartBarTertiary: string;
    readonly chartGridLine: string;
    readonly shaderSkyA: string;
    readonly shaderSkyB: string;
    readonly shaderSkyC: string;
    readonly shaderTarotA: string;
    readonly shaderTarotB: string;
    readonly shaderTarotC: string;
    readonly shaderArcadeA: string;
    readonly shaderArcadeB: string;
    readonly shaderArcadeC: string;

    // おすすめバナー & ヒーロー
    readonly featuredSkyTop: string;
    readonly featuredSkyBottom: string;
    readonly featuredFrameBg: string;
    readonly featuredFrameBorder: string;
    readonly heroSkyTop: string;
    readonly heroSkyMid: string;
    readonly heroSkyBottom: string;
    readonly heroGrassLight: string;
    readonly heroGrassMid: string;
    readonly heroGrassDark: string;
    readonly heroPathLight: string;
    readonly heroPathDark: string;

    // バッジ・ランク・ステータス
    readonly badgeNewBg: string;
    readonly badgeNewText: string;
    readonly rankGold: string;
    readonly rankSilver: string;
    readonly rankBronze: string;
    readonly statusSuccess: string;
    readonly statusWarning: string;
    readonly statusError: string;
    readonly statusInfo: string;

    // 広告エリア
    readonly adBg: string;
    readonly adBorder: string;
    readonly adBadgeBg: string;
    readonly adText: string;

    // SNS結果シェア・画像エクスポート
    readonly shareModalBackdrop: string;

    // フォーチュンホイール 8分割セグメント色
    readonly wheelSegments: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string
    ];
    readonly wheelGoldRimOuter: string;
    readonly wheelGoldRimInner: string;
    readonly wheelGoldPeg: string;
    readonly wheelOutline: string;

    // 数字合成タイル色
    readonly tileEmptyBg: string;
    readonly tileBoardBg: string;
    readonly tileColors: Readonly<Record<number, { readonly bg: string; readonly text: string }>>;
  };
  readonly typography: {
    readonly fontFamilyBase: string;
    readonly fontFamilyPixel: string;
    readonly sizes: {
      readonly xs: string;
      readonly sm: string;
      readonly base: string;
      readonly md: string;
      readonly lg: string;
      readonly xl: string;
      readonly xxl: string;
      readonly heroTitle: string;
    };
    readonly weights: {
      readonly medium: number;
      readonly bold: number;
      readonly extraBold: number;
      readonly black: number;
    };
    readonly lineHeights: {
      readonly tight: string;
      readonly snug: string;
      readonly normal: string;
      readonly relaxed: string;
    };
  };
  readonly spacing: {
    readonly xxs: string;
    readonly xs: string;
    readonly sm: string;
    readonly md: string;
    readonly lg: string;
    readonly xl: string;
    readonly xxl: string;
    readonly containerMaxWidth: string;
  };
  readonly radii: {
    readonly xs: string;
    readonly sm: string;
    readonly md: string;
    readonly lg: string;
    readonly xl: string;
    readonly full: string;
  };
  readonly shadows: {
    readonly card: string;
    readonly cardHover: string;
    readonly featuredCard: string;
    readonly navBar: string;
    readonly pinkButton: string;
    readonly pinkButtonActive: string;
    readonly orangeButton: string;
    readonly orangeButtonActive: string;
    readonly blueButton: string;
    readonly creamButton: string;
    readonly ribbon: string;
    readonly headerBar: string;
    readonly wheelOuter: string;
    readonly spriteDropShadow: string;
  };
  readonly transitions: {
    readonly fast: string;
    readonly normal: string;
    readonly bounce: string;
    readonly splashFade: string;
  };
  readonly zIndex: {
    readonly base: number;
    readonly ribbon: number;
    readonly stickyHeader: number;
    readonly modal: number;
    readonly splash: number;
  };
}

/**
 * ASOBIBA グローバルテーマ定数
 */
export const ASOBIBA_THEME: ThemeTokens = {
  colors: {
    pageBg: '#FFF8E7',
    pageBgSubtle: '#FDF2D6',
    cardBg: '#FFFDF8',
    cardBgTint: '#FFF6E0',
    cardBorder: '#E5B45B',
    cardBorderStrong: '#C98A2C',
    dividerGold: '#E8BC6B',
    newTrayBg: '#ECEBFF',
    newTrayBorder: '#9792E3',
    splashBg: '#FFFFFF',

    headerGradientTop: '#FFB22C',
    headerGradientBottom: '#EB7D14',
    headerBorderBottom: '#8C440D',
    navContainerBg: '#FFF9EC',
    navContainerBorder: '#9E4F12',
    navActiveBgTop: '#FF922B',
    navActiveBgBottom: '#E85D04',
    navActiveBorder: '#9A3412',
    footerWoodBg: '#6B3314',
    footerWoodDark: '#47200B',
    footerGrassTop: '#5CCB38',
    footerGrassDark: '#2E8B24',

    textPrimary: '#24234A',
    textSecondary: '#4A3F55',
    textMuted: '#6B6478',
    textInverse: '#FFFFFF',
    textLogoGold: '#FFF7D6',
    textOutlineBrown: '#5B2809',
    textOutlineIndigo: '#1F1B68',

    pinkBtnTop: '#FF5A9D',
    pinkBtnBottom: '#E0246E',
    pinkBtnShadow: '#9B1046',
    pinkBtnBorder: '#FFFFFF',
    orangeBtnTop: '#FF9B26',
    orangeBtnBottom: '#F2640A',
    orangeBtnShadow: '#A83F04',
    orangeBtnBorder: '#FFF4D4',
    blueBtnTop: '#4A8CFF',
    blueBtnBottom: '#255ED6',
    blueBtnShadow: '#163B8C',
    creamBtnBg: '#FFF7E0',
    creamBtnBorder: '#D49A3E',
    creamBtnShadow: '#A87424',

    ribbonRedTop: '#FF5B4D',
    ribbonRedBottom: '#D62828',
    ribbonRedBorder: '#821414',
    ribbonPurpleTop: '#9663F2',
    ribbonPurpleBottom: '#6D35D4',
    ribbonPurpleBorder: '#431C8C',
    ribbonOrangeTop: '#FF8B2E',
    ribbonOrangeBottom: '#DF5A0E',
    ribbonOrangeBorder: '#8A3005',
    ribbonIndigoTop: '#7B6BFF',
    ribbonIndigoBottom: '#5042D6',
    ribbonIndigoBorder: '#2C228C',
    ribbonGoldTop: '#FFBD2E',
    ribbonGoldBottom: '#E58A0B',
    ribbonGoldBorder: '#8A4E04',
    ribbonGreenTop: '#4ADE80',
    ribbonGreenBottom: '#16A34A',
    ribbonGreenBorder: '#14532D',

    categoryBrainBgStart: '#E8D5FF',
    categoryBrainBgEnd: '#F7F0FF',
    categoryBrainBorder: '#8F5CE8',
    categoryBrainTitle: '#2D1C66',
    categoryActionBgStart: '#D1FAE5',
    categoryActionBgEnd: '#ECFDF5',
    categoryActionBorder: '#16A34A',
    categoryActionTitle: '#14532D',
    categoryLuckBgStart: '#FFEB99',
    categoryLuckBgEnd: '#FFF9DE',
    categoryLuckBorder: '#E5961C',
    categoryLuckTitle: '#663408',

    tarotBgDeep: '#1E1138',
    tarotBgMid: '#311B5C',
    tarotSurface: '#27154A',
    tarotGold: '#F5C451',
    tarotGoldSoft: '#FDE68A',
    tarotText: '#FDF8EC',
    tarotTextMuted: '#D6C7F7',
    simonRed: '#EF4444',
    simonRedGlow: '#FF9B9B',
    simonBlue: '#3B82F6',
    simonBlueGlow: '#93C5FD',
    simonGreen: '#22C55E',
    simonGreenGlow: '#86EFAC',
    simonYellow: '#EAB308',
    simonYellowGlow: '#FEF08A',
    gaugePerfect: '#22C55E',
    gaugeGreat: '#84CC16',
    gaugeGood: '#FACC15',
    gaugeMiss: '#EF4444',

    spotlightWarm: 'rgba(255, 214, 102, 0.34)',
    sheenLight: 'rgba(255, 255, 255, 0.45)',
    orbCoreIdle: '#7B6BFF',
    orbCoreActive: '#38BDF8',
    orbCoreVictory: '#F5C451',
    orbCoreDanger: '#EF4444',
    chartBarPrimary: '#FF8B2E',
    chartBarSecondary: '#7B6BFF',
    chartBarTertiary: '#22C55E',
    chartGridLine: 'rgba(201, 138, 44, 0.22)',
    shaderSkyA: '#54C5FF',
    shaderSkyB: '#AEE9FF',
    shaderSkyC: '#FFF1B8',
    shaderTarotA: '#1B0E35',
    shaderTarotB: '#462185',
    shaderTarotC: '#F5C451',
    shaderArcadeA: '#FFF3CC',
    shaderArcadeB: '#FFD88A',
    shaderArcadeC: '#C8F5D4',

    featuredSkyTop: '#7DD3FC',
    featuredSkyBottom: '#E0F7FF',
    featuredFrameBg: '#FFF1C7',
    featuredFrameBorder: '#E2A336',
    heroSkyTop: '#3DB9FF',
    heroSkyMid: '#7DD9FF',
    heroSkyBottom: '#C8F1FF',
    heroGrassLight: '#6FD93B',
    heroGrassMid: '#4BB82B',
    heroGrassDark: '#2E801E',
    heroPathLight: '#F3D29C',
    heroPathDark: '#C9975B',

    badgeNewBg: '#F02D4B',
    badgeNewText: '#FFFFFF',
    rankGold: '#FFCA28',
    rankSilver: '#CFD8DC',
    rankBronze: '#D98A4E',
    statusSuccess: '#1F9D55',
    statusWarning: '#D97706',
    statusError: '#DC2626',
    statusInfo: '#2563EB',

    adBg: '#E6E9EE',
    adBorder: '#A9B4C2',
    adBadgeBg: '#64748B',
    adText: '#334155',

    shareModalBackdrop: 'rgba(20, 14, 42, 0.78)',

    wheelSegments: [
      '#FF4D4D', // 大吉
      '#FF85B3', // 中吉
      '#B5E61D', // 小吉
      '#2ED573', // 吉
      '#7BED9F', // 末吉
      '#38BDF8', // もう一度
      '#6366F1', // 超ラッキー
      '#C084FC', // 運命のいたずら
    ],
    wheelGoldRimOuter: '#FFB703',
    wheelGoldRimInner: '#FFE066',
    wheelGoldPeg: '#FFF8D6',
    wheelOutline: '#5E3208',

    tileEmptyBg: '#EDE0C8',
    tileBoardBg: '#BB8E5A',
    tileColors: {
      2: { bg: '#FFF4D6', text: '#5B3A1A' },
      4: { bg: '#FFE08A', text: '#5B3A1A' },
      8: { bg: '#FFAD4D', text: '#FFFFFF' },
      16: { bg: '#FF7B47', text: '#FFFFFF' },
      32: { bg: '#FF5468', text: '#FFFFFF' },
      64: { bg: '#E62E6B', text: '#FFFFFF' },
      128: { bg: '#A855F7', text: '#FFFFFF' },
      256: { bg: '#7C3AED', text: '#FFFFFF' },
      512: { bg: '#3B82F6', text: '#FFFFFF' },
      1024: { bg: '#0EA5E9', text: '#FFFFFF' },
      2048: { bg: '#F59E0B', text: '#FFFFFF' },
    },
  },
  typography: {
    fontFamilyBase: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', sans-serif",
    fontFamilyPixel: "'DotGothic16', 'M PLUS Rounded 1c', monospace",
    sizes: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      md: '1.125rem',
      lg: '1.375rem',
      xl: '1.75rem',
      xxl: '2.25rem',
      heroTitle: 'clamp(2.2rem, 5vw, 3.6rem)',
    },
    weights: {
      medium: 500,
      bold: 700,
      extraBold: 800,
      black: 900,
    },
    lineHeights: {
      tight: '1.15',
      snug: '1.35',
      normal: '1.6',
      relaxed: '1.75',
    },
  },
  spacing: {
    xxs: '0.25rem',
    xs: '0.5rem',
    sm: '0.75rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem',
    containerMaxWidth: '1080px',
  },
  radii: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '22px',
    full: '9999px',
  },
  shadows: {
    card: '0 4px 0 rgba(180, 126, 44, 0.28), 0 6px 14px rgba(91, 40, 9, 0.08)',
    cardHover: '0 6px 0 rgba(180, 126, 44, 0.36), 0 10px 20px rgba(91, 40, 9, 0.14)',
    featuredCard: '0 6px 0 rgba(196, 134, 34, 0.35), 0 12px 24px rgba(91, 40, 9, 0.12)',
    navBar: 'inset 0 2px 0 rgba(255, 255, 255, 0.9), 0 3px 0 rgba(114, 52, 8, 0.45)',
    pinkButton: '0 4px 0 #9B1046, 0 6px 12px rgba(155, 16, 70, 0.32)',
    pinkButtonActive: '0 1px 0 #9B1046, 0 2px 4px rgba(155, 16, 70, 0.25)',
    orangeButton: '0 3px 0 #A83F04, 0 4px 8px rgba(168, 63, 4, 0.25)',
    orangeButtonActive: '0 1px 0 #A83F04',
    blueButton: '0 3px 0 #163B8C, 0 4px 8px rgba(22, 59, 140, 0.25)',
    creamButton: '0 3px 0 #A87424',
    ribbon: '0 3px 0 rgba(70, 20, 10, 0.3)',
    headerBar: '0 4px 0 rgba(107, 51, 20, 0.35)',
    wheelOuter: '0 10px 24px rgba(45, 28, 102, 0.26)',
    spriteDropShadow: 'drop-shadow(0 3px 0 rgba(43, 27, 23, 0.22))',
  },
  transitions: {
    fast: '140ms cubic-bezier(0.16, 1, 0.3, 1)',
    normal: '220ms cubic-bezier(0.16, 1, 0.3, 1)',
    bounce: '300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
    splashFade: '380ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
  zIndex: {
    base: 1,
    ribbon: 10,
    stickyHeader: 40,
    modal: 60,
    splash: 100,
  },
};

/**
 * テーマ管理クラス（OOP原則に基づきDOMへのCSS変数適用をカプセル化）
 */
export class ThemeManager {
  private readonly tokens: ThemeTokens;

  constructor(tokens: ThemeTokens = ASOBIBA_THEME) {
    this.tokens = tokens;
  }

  public getTokens(): ThemeTokens {
    return this.tokens;
  }

  /**
   * すべてのデザイントークンを :root のCSSカスタムプロパティとして適用します。
   */
  public applyToDocument(): void {
    try {
      if (typeof document === 'undefined' || !document.documentElement) {
        return;
      }
      const root = document.documentElement;
      const { colors, typography, spacing, radii, shadows, transitions, zIndex } = this.tokens;

      const cssVarMap: Record<string, string> = {
        '--asobiba-page-bg': colors.pageBg,
        '--asobiba-page-bg-subtle': colors.pageBgSubtle,
        '--asobiba-card-bg': colors.cardBg,
        '--asobiba-card-bg-tint': colors.cardBgTint,
        '--asobiba-card-border': colors.cardBorder,
        '--asobiba-card-border-strong': colors.cardBorderStrong,
        '--asobiba-divider-gold': colors.dividerGold,
        '--asobiba-new-tray-bg': colors.newTrayBg,
        '--asobiba-new-tray-border': colors.newTrayBorder,
        '--asobiba-splash-bg': colors.splashBg,

        '--asobiba-header-top': colors.headerGradientTop,
        '--asobiba-header-bottom': colors.headerGradientBottom,
        '--asobiba-header-border': colors.headerBorderBottom,
        '--asobiba-nav-bg': colors.navContainerBg,
        '--asobiba-nav-border': colors.navContainerBorder,
        '--asobiba-nav-active-top': colors.navActiveBgTop,
        '--asobiba-nav-active-bottom': colors.navActiveBgBottom,
        '--asobiba-nav-active-border': colors.navActiveBorder,
        '--asobiba-footer-wood': colors.footerWoodBg,
        '--asobiba-footer-wood-dark': colors.footerWoodDark,
        '--asobiba-footer-grass': colors.footerGrassTop,
        '--asobiba-footer-grass-dark': colors.footerGrassDark,

        '--asobiba-text-primary': colors.textPrimary,
        '--asobiba-text-secondary': colors.textSecondary,
        '--asobiba-text-muted': colors.textMuted,
        '--asobiba-text-inverse': colors.textInverse,
        '--asobiba-text-logo-gold': colors.textLogoGold,
        '--asobiba-outline-brown': colors.textOutlineBrown,
        '--asobiba-outline-indigo': colors.textOutlineIndigo,

        '--asobiba-pink-top': colors.pinkBtnTop,
        '--asobiba-pink-bottom': colors.pinkBtnBottom,
        '--asobiba-pink-shadow': colors.pinkBtnShadow,
        '--asobiba-pink-border': colors.pinkBtnBorder,
        '--asobiba-orange-top': colors.orangeBtnTop,
        '--asobiba-orange-bottom': colors.orangeBtnBottom,
        '--asobiba-orange-shadow': colors.orangeBtnShadow,
        '--asobiba-orange-border': colors.orangeBtnBorder,
        '--asobiba-blue-top': colors.blueBtnTop,
        '--asobiba-blue-bottom': colors.blueBtnBottom,
        '--asobiba-blue-shadow': colors.blueBtnShadow,
        '--asobiba-cream-bg': colors.creamBtnBg,
        '--asobiba-cream-border': colors.creamBtnBorder,
        '--asobiba-cream-shadow': colors.creamBtnShadow,

        '--asobiba-ribbon-red-top': colors.ribbonRedTop,
        '--asobiba-ribbon-red-bottom': colors.ribbonRedBottom,
        '--asobiba-ribbon-red-border': colors.ribbonRedBorder,
        '--asobiba-ribbon-purple-top': colors.ribbonPurpleTop,
        '--asobiba-ribbon-purple-bottom': colors.ribbonPurpleBottom,
        '--asobiba-ribbon-purple-border': colors.ribbonPurpleBorder,
        '--asobiba-ribbon-orange-top': colors.ribbonOrangeTop,
        '--asobiba-ribbon-orange-bottom': colors.ribbonOrangeBottom,
        '--asobiba-ribbon-orange-border': colors.ribbonOrangeBorder,
        '--asobiba-ribbon-indigo-top': colors.ribbonIndigoTop,
        '--asobiba-ribbon-indigo-bottom': colors.ribbonIndigoBottom,
        '--asobiba-ribbon-indigo-border': colors.ribbonIndigoBorder,
        '--asobiba-ribbon-gold-top': colors.ribbonGoldTop,
        '--asobiba-ribbon-gold-bottom': colors.ribbonGoldBottom,
        '--asobiba-ribbon-gold-border': colors.ribbonGoldBorder,
        '--asobiba-ribbon-green-top': colors.ribbonGreenTop,
        '--asobiba-ribbon-green-bottom': colors.ribbonGreenBottom,
        '--asobiba-ribbon-green-border': colors.ribbonGreenBorder,

        '--asobiba-cat-brain-start': colors.categoryBrainBgStart,
        '--asobiba-cat-brain-end': colors.categoryBrainBgEnd,
        '--asobiba-cat-brain-border': colors.categoryBrainBorder,
        '--asobiba-cat-brain-title': colors.categoryBrainTitle,
        '--asobiba-cat-action-start': colors.categoryActionBgStart,
        '--asobiba-cat-action-end': colors.categoryActionBgEnd,
        '--asobiba-cat-action-border': colors.categoryActionBorder,
        '--asobiba-cat-action-title': colors.categoryActionTitle,
        '--asobiba-cat-luck-start': colors.categoryLuckBgStart,
        '--asobiba-cat-luck-end': colors.categoryLuckBgEnd,
        '--asobiba-cat-luck-border': colors.categoryLuckBorder,
        '--asobiba-cat-luck-title': colors.categoryLuckTitle,

        '--asobiba-tarot-bg-deep': colors.tarotBgDeep,
        '--asobiba-tarot-bg-mid': colors.tarotBgMid,
        '--asobiba-tarot-surface': colors.tarotSurface,
        '--asobiba-tarot-gold': colors.tarotGold,
        '--asobiba-tarot-gold-soft': colors.tarotGoldSoft,
        '--asobiba-tarot-text': colors.tarotText,
        '--asobiba-tarot-text-muted': colors.tarotTextMuted,
        '--asobiba-simon-red': colors.simonRed,
        '--asobiba-simon-red-glow': colors.simonRedGlow,
        '--asobiba-simon-blue': colors.simonBlue,
        '--asobiba-simon-blue-glow': colors.simonBlueGlow,
        '--asobiba-simon-green': colors.simonGreen,
        '--asobiba-simon-green-glow': colors.simonGreenGlow,
        '--asobiba-simon-yellow': colors.simonYellow,
        '--asobiba-simon-yellow-glow': colors.simonYellowGlow,
        '--asobiba-gauge-perfect': colors.gaugePerfect,
        '--asobiba-gauge-great': colors.gaugeGreat,
        '--asobiba-gauge-good': colors.gaugeGood,
        '--asobiba-gauge-miss': colors.gaugeMiss,

        '--asobiba-spotlight-warm': colors.spotlightWarm,
        '--asobiba-sheen-light': colors.sheenLight,
        '--asobiba-orb-idle': colors.orbCoreIdle,
        '--asobiba-orb-active': colors.orbCoreActive,
        '--asobiba-orb-victory': colors.orbCoreVictory,
        '--asobiba-orb-danger': colors.orbCoreDanger,
        '--asobiba-chart-primary': colors.chartBarPrimary,
        '--asobiba-chart-secondary': colors.chartBarSecondary,
        '--asobiba-chart-tertiary': colors.chartBarTertiary,
        '--asobiba-chart-grid': colors.chartGridLine,

        '--asobiba-featured-sky-top': colors.featuredSkyTop,
        '--asobiba-featured-sky-bottom': colors.featuredSkyBottom,
        '--asobiba-featured-frame-bg': colors.featuredFrameBg,
        '--asobiba-featured-frame-border': colors.featuredFrameBorder,

        '--asobiba-badge-new-bg': colors.badgeNewBg,
        '--asobiba-badge-new-text': colors.badgeNewText,
        '--asobiba-status-success': colors.statusSuccess,
        '--asobiba-status-warning': colors.statusWarning,
        '--asobiba-status-error': colors.statusError,
        '--asobiba-status-info': colors.statusInfo,

        '--asobiba-ad-bg': colors.adBg,
        '--asobiba-ad-border': colors.adBorder,
        '--asobiba-ad-badge': colors.adBadgeBg,
        '--asobiba-ad-text': colors.adText,

        '--asobiba-share-backdrop': colors.shareModalBackdrop,

        '--asobiba-font-base': typography.fontFamilyBase,
        '--asobiba-font-pixel': typography.fontFamilyPixel,
        '--asobiba-text-xs': typography.sizes.xs,
        '--asobiba-text-sm': typography.sizes.sm,
        '--asobiba-text-base': typography.sizes.base,
        '--asobiba-text-md': typography.sizes.md,
        '--asobiba-text-lg': typography.sizes.lg,
        '--asobiba-text-xl': typography.sizes.xl,
        '--asobiba-text-xxl': typography.sizes.xxl,
        '--asobiba-text-hero': typography.sizes.heroTitle,

        '--asobiba-space-xxs': spacing.xxs,
        '--asobiba-space-xs': spacing.xs,
        '--asobiba-space-sm': spacing.sm,
        '--asobiba-space-md': spacing.md,
        '--asobiba-space-lg': spacing.lg,
        '--asobiba-space-xl': spacing.xl,
        '--asobiba-space-xxl': spacing.xxl,
        '--asobiba-container-max': spacing.containerMaxWidth,

        '--asobiba-radius-xs': radii.xs,
        '--asobiba-radius-sm': radii.sm,
        '--asobiba-radius-md': radii.md,
        '--asobiba-radius-lg': radii.lg,
        '--asobiba-radius-xl': radii.xl,
        '--asobiba-radius-full': radii.full,

        '--asobiba-shadow-card': shadows.card,
        '--asobiba-shadow-card-hover': shadows.cardHover,
        '--asobiba-shadow-featured': shadows.featuredCard,
        '--asobiba-shadow-nav': shadows.navBar,
        '--asobiba-shadow-pink-btn': shadows.pinkButton,
        '--asobiba-shadow-pink-btn-active': shadows.pinkButtonActive,
        '--asobiba-shadow-orange-btn': shadows.orangeButton,
        '--asobiba-shadow-orange-btn-active': shadows.orangeButtonActive,
        '--asobiba-shadow-blue-btn': shadows.blueButton,
        '--asobiba-shadow-cream-btn': shadows.creamButton,
        '--asobiba-shadow-ribbon': shadows.ribbon,
        '--asobiba-shadow-header': shadows.headerBar,
        '--asobiba-shadow-wheel': shadows.wheelOuter,
        '--asobiba-shadow-sprite': shadows.spriteDropShadow,

        '--asobiba-transition-fast': transitions.fast,
        '--asobiba-transition-normal': transitions.normal,
        '--asobiba-transition-bounce': transitions.bounce,
        '--asobiba-transition-splash': transitions.splashFade,

        '--asobiba-z-base': String(zIndex.base),
        '--asobiba-z-ribbon': String(zIndex.ribbon),
        '--asobiba-z-header': String(zIndex.stickyHeader),
        '--asobiba-z-modal': String(zIndex.modal),
        '--asobiba-z-splash': String(zIndex.splash),
      };

      for (const [key, value] of Object.entries(cssVarMap)) {
        root.style.setProperty(key, value);
      }
    } catch (error) {
      console.error('[ThemeManager] テーマ変数の適用に失敗しました:', error);
    }
  }
}

export const themeManager = new ThemeManager(ASOBIBA_THEME);

/**
 * ドット絵イラスト・キャラクター・アイコン共通パレット（単一テーマファイル内で一元管理）
 */
export const PIXEL_ART_PALETTE = {
  ink: '#2B1B17',
  inkSoft: '#4A2B18',
  white: '#FFFFFF',
  cream: '#FFF9E6',
  goldLight: '#FFE66D',
  goldMid: '#FFB703',
  goldDark: '#D97706',
  woodLight: '#C87D4B',
  woodMid: '#9B562B',
  woodDark: '#6B3414',
  skyTop: '#3DB9FF',
  skyMid: '#7DD9FF',
  skyLight: '#D4F4FF',
  cloud: '#FFFFFF',
  cloudShade: '#CBEBFF',
  mountainFar: '#6EA8D9',
  mountainMid: '#5690C4',
  castleWall: '#F1F5F9',
  castleShade: '#CBD5E1',
  castleRoof: '#3B82F6',
  castleFlag: '#EF4444',
  waterfall: '#60D3FF',
  waterfallFoam: '#E0F7FF',
  grassBright: '#7CE03E',
  grassMid: '#4FB82C',
  grassDark: '#2D821E',
  leafLight: '#5CD63D',
  leafDark: '#267322',
  pathLight: '#F3D29C',
  pathDark: '#C9975B',
  roofRed: '#E63946',
  roofRedDark: '#B5172B',
  wallCream: '#FFF2CC',
  windowGlow: '#FFE066',
  skinLight: '#FFD6B8',
  skinShade: '#F2B088',
  hairBrown: '#7C421C',
  hairPink: '#FF8FB8',
  hairPinkDark: '#DB5A8B',
  hairBlue: '#2563EB',
  hairBlueLight: '#60A5FA',
  witchPurple: '#7E3AF2',
  witchPurpleDark: '#5521B5',
  witchGold: '#FACC15',
  capeRed: '#E02446',
  tunicBlue: '#2B7FFF',
  catBlack: '#2E293A',
  catPink: '#FF8FA3',
  flowerPink: '#FF6B9E',
  flowerYellow: '#FFD43B',
  flowerBlue: '#4DA6FF',
  brainPink: '#FF8FD4',
  brainDark: '#D946A8',
  cloverLight: '#4ADE80',
  cloverMid: '#22C55E',
  cloverDark: '#15803D',
  diceWhite: '#FFFFFF',
  diceShade: '#DCE6F2',
  diceDot: '#1E293B',
  diceRedDot: '#E11D48',
  cardPurple: '#8B5CF6',
  cardIndigo: '#5B21B6',
  gemCyan: '#22D3EE',
  gemBlue: '#0284C7',
  potionRed: '#F43F5E',
  alertRed: '#EF4444',
} as const;

