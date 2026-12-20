/**
 * ASOBIBA（あそびば。）メインアプリケーションコンポーネント
 * サイト全体のルーティング、カテゴリーフィルタリング、個別ゲーム遷移、効果音同期を統括します。
 */

import React, { useEffect, useRef, useState } from 'react';
import { AppConfig, GameCategoryId, GameId, PageRoute } from './core/AppConfig';
import { GameDefinition, gameRegistry } from './core/GameRegistry';
import { AppLocation, routerService } from './core/RouterService';
import { soundEngine } from './core/SoundEngine';
import { storageService } from './core/StorageService';
import { AdSlot } from './components/common/AdSlot';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import {
  PixelBoltIcon,
  PixelBrainIcon,
  PixelCloverIcon,
  PixelGamepadIcon,
} from './components/common/PixelArtIcons';
import { RetroButton } from './components/common/RetroButton';
import { SectionRibbon } from './components/common/SectionRibbon';
import { SplashScreen } from './components/common/SplashScreen';
import { CoinCatchGame } from './components/games/CoinCatchGame';
import { ColorMemoryGame } from './components/games/ColorMemoryGame';
import { DailyTarotGame } from './components/games/DailyTarotGame';
import { DiceChallengeGame } from './components/games/DiceChallengeGame';
import { FortuneWheelGame } from './components/games/FortuneWheelGame';
import { GamePageLayout } from './components/games/GamePageLayout';
import { JankenKingGame } from './components/games/JankenKingGame';
import { JustStopGame } from './components/games/JustStopGame';
import { LuckySlotGame } from './components/games/LuckySlotGame';
import { MemoryTestGame } from './components/games/MemoryTestGame';
import { MiniSudokuGame } from './components/games/MiniSudokuGame';
import { NumberCombineGame } from './components/games/NumberCombineGame';
import { NumberPuzzleGame } from './components/games/NumberPuzzleGame';
import { SpotDifferenceGame } from './components/games/SpotDifferenceGame';
import { CategorySection } from './components/home/CategorySection';
import { FeaturedGameCard } from './components/home/FeaturedGameCard';
import { GameCard } from './components/home/GameCard';
import { HeroBanner } from './components/home/HeroBanner';
import { NewGamesSection } from './components/home/NewGamesSection';
import { PlayDashboardSection } from './components/home/PlayDashboardSection';
import { PopularGamesSection } from './components/home/PopularGamesSection';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { ScrollReveal } from './components/motion/MotionPrimitives';
import { PageTransitionShell } from './components/motion/PageTransitionShell';
import { InfoPages } from './components/pages/InfoPages';
import { themeManager } from './theme/theme';

export default function App() {
  const [location, setLocation] = useState<AppLocation>(() => routerService.getCurrentLocation());
  const route = location.route;
  const activeGameId = location.gameId;
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => soundEngine.isEnabled());
  const [playCounts, setPlayCounts] = useState<Record<string, number>>(() =>
    storageService.getPlayCounts()
  );

  const gameListSectionRef = useRef<HTMLDivElement | null>(null);

  // 単一グローバルテーマを初回マウント時にDOMへ適用
  useEffect(() => {
    themeManager.applyToDocument();
  }, []);

  // ブラウザの「戻る」「進む」操作を監視して現在画面を同期
  useEffect(() => {
    const unsubscribe = routerService.subscribe((nextLocation) => {
      setLocation(nextLocation);
      try {
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch {
        window.scrollTo(0, 0);
      }
    });
    return unsubscribe;
  }, []);

  // ページ遷移に合わせてドキュメントタイトルを固有化（仕様書 §10-1 SEO対策）
  useEffect(() => {
    try {
      if (route === PageRoute.GAME_DETAIL) {
        const currentGame = gameRegistry.getById(activeGameId);
        document.title = currentGame
          ? `${currentGame.title} | ${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`
          : `${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`;
      } else if (route === PageRoute.GAMES) {
        document.title = `ゲーム一覧 | ${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`;
      } else if (route === PageRoute.BRAIN_PUZZLE) {
        document.title = `脳トレ・パズル | ${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`;
      } else if (route === PageRoute.ACTION_REFLEX) {
        document.title = `反射神経・アクション | ${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`;
      } else if (route === PageRoute.LUCK) {
        document.title = `運試し・占い | ${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）`;
      } else if (route === PageRoute.ABOUT) {
        document.title = `ASOBIBAについて | ${AppConfig.SITE_NAME}`;
      } else if (route === PageRoute.PRIVACY) {
        document.title = `プライバシーポリシー | ${AppConfig.SITE_NAME}`;
      } else if (route === PageRoute.CONTACT) {
        document.title = `お問い合わせ | ${AppConfig.SITE_NAME}`;
      } else if (route === PageRoute.TERMS) {
        document.title = `サイト利用上の注意 | ${AppConfig.SITE_NAME}`;
      } else {
        document.title = `${AppConfig.SITE_NAME}（${AppConfig.SITE_NAME_JA}）| 大人も子どもも楽しめる無料ミニゲーム広場`;
      }
    } catch (error) {
      console.error('[App] ページタイトルの更新に失敗しました:', error);
    }
  }, [route, activeGameId]);

  const scrollToTop = (): void => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      window.scrollTo(0, 0);
    }
  };

  const navigateToLocation = (nextLocation: AppLocation): void => {
    routerService.push(nextLocation);
    setLocation(nextLocation);
    scrollToTop();
  };

  const handleNavigate = (nextRoute: PageRoute): void => {
    soundEngine.playClick();
    navigateToLocation({
      route: nextRoute,
      gameId: activeGameId,
    });
  };

  const handlePlayGame = (game: GameDefinition): void => {
    soundEngine.playClick();
    navigateToLocation({
      route: PageRoute.GAME_DETAIL,
      gameId: game.id,
    });
  };

  const handleSelectCategory = (category: GameCategoryId): void => {
    soundEngine.playClick();
    let targetRoute = PageRoute.LUCK;
    if (category === GameCategoryId.BRAIN_PUZZLE) {
      targetRoute = PageRoute.BRAIN_PUZZLE;
    } else if (category === GameCategoryId.ACTION_REFLEX) {
      targetRoute = PageRoute.ACTION_REFLEX;
    }
    navigateToLocation({
      route: targetRoute,
      gameId: activeGameId,
    });
  };

  const handleExploreGamesFromHero = (): void => {
    soundEngine.playClick();
    if (gameListSectionRef.current) {
      gameListSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigateToLocation({
        route: PageRoute.GAMES,
        gameId: activeGameId,
      });
    }
  };

  const handleToggleSound = (): void => {
    const next = soundEngine.toggle();
    setSoundEnabled(next);
  };

  const refreshPlayCounts = (): void => {
    setPlayCounts(storageService.getPlayCounts());
  };

  const allGames = gameRegistry.getAll();
  const featuredGame = gameRegistry.getFeatured();
  const newGames = gameRegistry.getNewReleases();
  const popularGames = gameRegistry.getPopularRanking(playCounts);

  const renderActiveGameBoard = (gameId: GameId): React.ReactNode => {
    switch (gameId) {
      case GameId.FORTUNE_WHEEL:
        return <FortuneWheelGame onGamePlayed={refreshPlayCounts} />;
      case GameId.NUMBER_COMBINE:
        return <NumberCombineGame onGamePlayed={refreshPlayCounts} />;
      case GameId.MEMORY_TEST:
        return <MemoryTestGame onGamePlayed={refreshPlayCounts} />;
      case GameId.SPOT_DIFFERENCE:
        return <SpotDifferenceGame onGamePlayed={refreshPlayCounts} />;
      case GameId.NUMBER_PUZZLE:
        return <NumberPuzzleGame onGamePlayed={refreshPlayCounts} />;
      case GameId.DICE_CHALLENGE:
        return <DiceChallengeGame onGamePlayed={refreshPlayCounts} />;
      case GameId.MINI_SUDOKU:
        return <MiniSudokuGame onGamePlayed={refreshPlayCounts} />;
      case GameId.COIN_CATCH:
        return <CoinCatchGame onGamePlayed={refreshPlayCounts} />;
      case GameId.JUST_STOP:
        return <JustStopGame onGamePlayed={refreshPlayCounts} />;
      case GameId.JANKEN_KING:
        return <JankenKingGame onGamePlayed={refreshPlayCounts} />;
      case GameId.LUCKY_SLOT:
        return <LuckySlotGame onGamePlayed={refreshPlayCounts} />;
      case GameId.DAILY_TAROT:
        return <DailyTarotGame onGamePlayed={refreshPlayCounts} />;
      case GameId.COLOR_MEMORY:
        return <ColorMemoryGame onGamePlayed={refreshPlayCounts} />;
      default:
        return <FortuneWheelGame onGamePlayed={refreshPlayCounts} />;
    }
  };

  const renderCategoryPage = (
    title: string,
    subtitle: string,
    color: 'orange' | 'purple' | 'gold' | 'green',
    icon: React.ReactNode,
    games: readonly GameDefinition[]
  ): React.ReactNode => (
    <div className="asobiba-container py-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-xl)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--asobiba-space-sm)]">
        <RetroButton variant="cream" size="sm" onClick={() => handleNavigate(PageRoute.HOME)}>
          ← トップへ戻る
        </RetroButton>
        <div className="flex flex-wrap items-center gap-[var(--asobiba-space-xs)]">
          <RetroButton
            variant={route === PageRoute.GAMES ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleNavigate(PageRoute.GAMES)}
          >
            すべて（{allGames.length}）
          </RetroButton>
          <RetroButton
            variant={route === PageRoute.BRAIN_PUZZLE ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleNavigate(PageRoute.BRAIN_PUZZLE)}
          >
            脳トレ・パズル
          </RetroButton>
          <RetroButton
            variant={route === PageRoute.ACTION_REFLEX ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleNavigate(PageRoute.ACTION_REFLEX)}
          >
            反射・アクション
          </RetroButton>
          <RetroButton
            variant={route === PageRoute.LUCK ? 'orange' : 'cream'}
            size="sm"
            onClick={() => handleNavigate(PageRoute.LUCK)}
          >
            運試し・占い
          </RetroButton>
        </div>
      </div>

      <section className="space-y-[var(--asobiba-space-md)]">
        <SectionRibbon title={title} subtitle={subtitle} color={color} icon={icon} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--asobiba-space-md)]">
          {games.map((game) => (
            <GameCard key={game.id} game={game} onPlay={handlePlayGame} />
          ))}
        </div>
      </section>

      <AdSlot />
    </div>
  );

  const renderMainContent = (): React.ReactNode => {
    if (route === PageRoute.GAME_DETAIL) {
      const currentGame = gameRegistry.getById(activeGameId) ?? featuredGame;
      const related = gameRegistry.getRelatedGames(currentGame.id, 3);
      return (
        <GamePageLayout
          game={currentGame}
          relatedGames={related}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onBackHome={() => handleNavigate(PageRoute.HOME)}
          onSelectGame={handlePlayGame}
        >
          {renderActiveGameBoard(currentGame.id)}
        </GamePageLayout>
      );
    }

    if (route === PageRoute.GAMES) {
      return renderCategoryPage(
        'ゲーム一覧',
        'すべてのゲームを遊ぼう！',
        'orange',
        <PixelGamepadIcon size={22} />,
        allGames
      );
    }

    if (route === PageRoute.BRAIN_PUZZLE) {
      return renderCategoryPage(
        '脳トレ・パズル',
        '考えてスッキリ！頭をつかうゲーム',
        'purple',
        <PixelBrainIcon size={22} />,
        gameRegistry.getByCategory(GameCategoryId.BRAIN_PUZZLE)
      );
    }

    if (route === PageRoute.ACTION_REFLEX) {
      return renderCategoryPage(
        '反射神経・アクション',
        'すばやく反応！タイミング＆アクションゲーム',
        'green',
        <PixelBoltIcon size={22} />,
        gameRegistry.getByCategory(GameCategoryId.ACTION_REFLEX)
      );
    }

    if (route === PageRoute.LUCK) {
      return renderCategoryPage(
        '運試し・占い',
        '運を試してワクワク！ドキドキ＆タロット占い',
        'gold',
        <PixelCloverIcon size={22} />,
        gameRegistry.getByCategory(GameCategoryId.LUCK)
      );
    }

    if (
      route === PageRoute.ABOUT ||
      route === PageRoute.PRIVACY ||
      route === PageRoute.CONTACT ||
      route === PageRoute.TERMS
    ) {
      return <InfoPages route={route} onBackHome={() => handleNavigate(PageRoute.HOME)} />;
    }

    // トップページ（添付モックアップの画面構成・視覚的ヒエラルキーを忠実再現）
    return (
      <>
        <HeroBanner onExploreGames={handleExploreGamesFromHero} />

        <div className="asobiba-container py-[var(--asobiba-space-xl)] space-y-[var(--asobiba-space-xl)]">
          {/* 1. おすすめゲーム（フォーチュンホイール） */}
          <ScrollReveal>
            <FeaturedGameCard game={featuredGame} onPlayGame={handlePlayGame} />
          </ScrollReveal>

          {/* 2. ゲームカテゴリー（脳トレ・パズル / 反射・アクション / 運試し・占い） */}
          <ScrollReveal delay={0.04}>
            <CategorySection onSelectCategory={handleSelectCategory} />
          </ScrollReveal>

          {/* 3. ゲーム一覧（全タイトルグリッド） */}
          <ScrollReveal delay={0.05}>
            <div ref={gameListSectionRef} className="scroll-mt-24">
              <section aria-label="ゲーム一覧" className="space-y-[var(--asobiba-space-md)]">
                <SectionRibbon
                  title="ゲーム一覧"
                  subtitle="すべてのゲームを遊ぼう！"
                  color="orange"
                  icon={<PixelGamepadIcon size={22} />}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--asobiba-space-md)]">
                  {allGames.map((game) => (
                    <GameCard key={game.id} game={game} onPlay={handlePlayGame} />
                  ))}
                </div>
              </section>
            </div>
          </ScrollReveal>

          {/* 4. 新着ゲーム */}
          <ScrollReveal delay={0.04}>
            <NewGamesSection games={newGames} onPlay={handlePlayGame} />
          </ScrollReveal>

          {/* 5. 人気ゲームランキング */}
          <ScrollReveal delay={0.04}>
            <PopularGamesSection games={popularGames} onPlay={handlePlayGame} />
          </ScrollReveal>

          {/* 6. プレイボード＆統計グラフ（実データ可視化） */}
          <ScrollReveal delay={0.04}>
            <PlayDashboardSection
              playCounts={playCounts}
              onPlay={(gameId) => {
                const target = gameRegistry.getById(gameId);
                if (target) {
                  handlePlayGame(target);
                }
              }}
            />
          </ScrollReveal>

          {/* 7. 広告スペース */}
          <AdSlot />
        </div>
      </>
    );
  };

  const transitionKey =
    route === PageRoute.GAME_DETAIL ? `${route}-${activeGameId}` : route;

  return (
    <ErrorBoundary
      onResetHome={() =>
        navigateToLocation({
          route: PageRoute.HOME,
          gameId: GameId.FORTUNE_WHEEL,
        })
      }
    >
      <div className="min-h-screen flex flex-col bg-[var(--asobiba-page-bg)] text-[var(--asobiba-text-primary)]">
        <SplashScreen />
        <Header currentRoute={route} onNavigate={handleNavigate} />
        <main className="flex-1 w-full">
          <PageTransitionShell transitionKey={transitionKey}>
            {renderMainContent()}
          </PageTransitionShell>
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    </ErrorBoundary>
  );
}
