import { FolderOpen, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { CvModal } from './components/CvModal';
import { MobileMenu } from './components/MobileMenu';
import { MosaicGrid } from './components/MosaicGrid';
import { TopBar } from './components/TopBar';
import { LocalAssetsProvider, useLocalAssets } from './context/LocalAssetsContext';
import { getCategoryColor, type ReservedRect } from './data/portfolio';
import { useMotionParallax } from './hooks/useMotionParallax';

function PortfolioShell() {
  const [layoutSeed, setLayoutSeed] = useState(0);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isStacked, setIsStacked] = useState(false);
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPhoneLandscape, setIsPhoneLandscape] = useState(false);
  const [heroTileHeight, setHeroTileHeight] = useState<number>(() =>
    typeof window !== 'undefined'
      ? Math.round(Math.min(260, Math.max(168, window.innerHeight * 0.25)))
      : 220
  );
  const [reservedRect, setReservedRect] = useState<ReservedRect | null>(null);

  const {
    hasLocalAssets,
    hasServerAssets,
    isLiveLinked,
    isDraggingFiles,
    openFolderPicker,
  } = useLocalAssets();

  const { isFlat, isParallaxEnabled } = useMotionParallax(activeId !== null || isCvOpen);

  useEffect(() => {
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 500px)');
    const sync = () => setIsPhoneLandscape(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isCvOpen) {
          setIsCvOpen(false);
          return;
        }
        if (isMenuOpen) {
          setIsMenuOpen(false);
          return;
        }
        if (activeId !== null) {
          setActiveId(null);
          return;
        }
        if (activeCategory !== null) {
          setActiveCategory(null);
          return;
        }
        if (isStacked) {
          setIsStacked(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCvOpen, isMenuOpen, activeId, activeCategory, isStacked]);

  const handleShuffle = useCallback(() => {
    setIsStacked(false);
    setLayoutSeed((s) => s + 1);
    setActiveId(null);
  }, []);

  const handleToggleStack = useCallback(() => {
    setActiveId(null);
    setActiveCategory(null);
    setIsStacked((v) => !v);
  }, []);

  const handleOpenCv = useCallback(() => {
    setIsMenuOpen(false);
    setIsCvOpen(true);
  }, []);

  const handleResetZoom = useCallback(() => {
    setActiveId(null);
    setActiveCategory(null);
    setIsStacked(false);
    setIsMenuOpen(false);
  }, []);

  const handleToggleCategory = useCallback((category: string) => {
    setActiveId(null);
    setIsStacked(false);
    setActiveCategory((cur) => (cur === category ? null : category));
  }, []);

  const showInitialFolderLoader = !hasLocalAssets && !hasServerAssets && activeId === null && !isCvOpen;
  const showManualResync = hasLocalAssets && !isLiveLinked && !hasServerAssets && activeId === null && !isCvOpen;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#080908] text-[#f4f4f2]">
      <TopBar
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen((v) => !v)}
        onOpenCv={handleOpenCv}
        isStacked={isStacked}
        onToggleStack={handleToggleStack}
        onShuffle={handleShuffle}
        onResetZoom={handleResetZoom}
        isPhoneLandscape={false}
        heroTileHeight={heroTileHeight}
        reservedRect={reservedRect}
        isZoomed={activeId !== null}
        isParallaxEnabled={isParallaxEnabled}
      />

      <MobileMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onOpenCv={handleOpenCv}
        isStacked={isStacked}
        onToggleStack={handleToggleStack}
        onShuffle={handleShuffle}
      />

      {activeCategory !== null && (
        <div
          role="region"
          aria-label={`Project ${activeCategory}`}
          className="nav-tile fixed top-[68px] right-[6px] left-[6px] z-[70] flex h-[52px] items-center justify-between rounded-[14px] bg-black px-4 text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] sm:px-5 min-[640px]:top-auto min-[640px]:bottom-[6px]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: getCategoryColor(activeCategory, false).bg }}
            />
            <span className="font-archivo-wide truncate text-[15px] leading-none tracking-[-0.02em] text-[#f4f4f2] uppercase sm:text-[18px]">
              {activeCategory}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setActiveCategory(null);
            }}
            aria-label={`Close ${activeCategory} project`}
            title="Close project"
            className="flex h-8 w-8 shrink-0 items-center justify-center bg-transparent text-[#f4f4f2]/80 transition-opacity duration-150 hover:text-white hover:opacity-100 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <MosaicGrid
        layoutSeed={layoutSeed}
        activeId={activeId}
        onSelectTile={setActiveId}
        activeCategory={activeCategory}
        onToggleCategory={handleToggleCategory}
        isStacked={isStacked}
        isPhoneLandscape={isPhoneLandscape}
        onHeroHeightChange={setHeroTileHeight}
        onReservedRectChange={setReservedRect}
        isTouchFlat={isFlat}
        isParallaxEnabled={isParallaxEnabled}
      />

      {(showInitialFolderLoader || showManualResync) && (
        <button
          type="button"
          onClick={openFolderPicker}
          className={`lightbox-ctrl fixed right-4 z-[60] flex items-center gap-2.5 rounded-[14px] bg-black/90 px-4 py-2.5 text-xs font-medium whitespace-nowrap text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.24),0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md transition-colors hover:bg-[#141614] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.48)] focus-visible:outline-2 focus-visible:outline-white ${
            activeCategory !== null ? 'bottom-4 min-[640px]:bottom-[66px]' : 'bottom-4'
          }`}
        >
          <FolderOpen className="h-4 w-4 text-white/80" />
          <span>{showManualResync ? 'Sync Mac folder' : 'Select Mac images folder'}</span>
        </button>
      )}

      {isDraggingFiles && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-3 z-[200] flex items-center justify-center rounded-[18px] border border-dashed border-white/50 bg-black/80 backdrop-blur-sm"
        >
          <div className="text-center">
            <p className="font-archivo-wide text-xl tracking-tight text-white">
              Drop images folder
            </p>
            <p className="mt-1 text-xs text-white/70">
              Loads all letter-prefixed images and logo_gl.svg into the grid
            </p>
          </div>
        </div>
      )}

      <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />

      <CustomCursor />
    </div>
  );
}

export default function App() {
  return (
    <LocalAssetsProvider>
      <PortfolioShell />
    </LocalAssetsProvider>
  );
}
