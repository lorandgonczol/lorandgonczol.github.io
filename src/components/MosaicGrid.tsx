import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useLocalAssets } from '../context/LocalAssetsContext';
import {
  buildGridModel,
  computeLayout,
  getCategoryColor,
  getShortCategoryLabel,
  getUniversityName,
  SECOND_LETTER_CAPTIONS,
  type GridModel,
  type PortfolioImage,
  type ReservedRect,
  type TileRect,
} from '../data/portfolio';
import { ExtrudedProjectLogo } from './ExtrudedProjectLogo';

interface MosaicGridProps {
  layoutSeed: number;
  activeId: number | null;
  onSelectTile: (id: number | null) => void;
  activeCategory: string | null;
  onToggleCategory: (category: string) => void;
  isStacked: boolean;
  isPhoneLandscape: boolean;
  onHeroHeightChange?: (height: number) => void;
  onReservedRectChange?: (rect: ReservedRect | null) => void;
  isTouchFlat?: boolean;
  isParallaxEnabled?: boolean;
}

interface CoverFlowCardLayout extends TileRect {
  rotateY: number;
  scale: number;
  zIndex: number;
  opacity: number;
  rowIdx: number;
  itemIdx: number;
  offset: number;
}

interface CoverFlowRow {
  title: string;
  color: string;
  items: PortfolioImage[];
}

const CANONICAL_PROJECT_ORDER = [
  'United States of Europe State of Union Hall',
  'Brasov IC High-Speed Railway Station in Transylvania',
  'BS1 Bristol, District Life Support Centre',
];

function buildCoverFlowRows(items: PortfolioImage[]): CoverFlowRow[] {
  const byCategory = new Map<string, PortfolioImage[]>();
  const uncategorized: PortfolioImage[] = [];

  for (const item of items) {
    if (item.caption) {
      const list = byCategory.get(item.caption) ?? [];
      list.push(item);
      byCategory.set(item.caption, list);
    } else {
      uncategorized.push(item);
    }
  }

  const orderedCategories = Array.from(byCategory.keys()).sort((a, b) => {
    const ia = CANONICAL_PROJECT_ORDER.indexOf(a);
    const ib = CANONICAL_PROJECT_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  if (orderedCategories.length >= 3) {
    const rows: CoverFlowRow[] = orderedCategories.slice(0, 3).map((cat) => ({
      title: cat,
      color: getCategoryColor(cat, false).bg,
      items: byCategory.get(cat) ?? [],
    }));
    // Distribute any extra named categories cleanly if > 3 exist
    orderedCategories.slice(3).forEach((cat, idx) => {
      const target = rows[idx % 3];
      target.items = [...target.items, ...(byCategory.get(cat) ?? [])];
    });
    return rows;
  }

  if (orderedCategories.length === 2) {
    return [
      {
        title: orderedCategories[0],
        color: getCategoryColor(orderedCategories[0], false).bg,
        items: byCategory.get(orderedCategories[0]) ?? [],
      },
      {
        title: orderedCategories[1],
        color: getCategoryColor(orderedCategories[1], false).bg,
        items: byCategory.get(orderedCategories[1]) ?? [],
      },
      {
        title: 'Archive & Studies',
        color: '#a3a3a3',
        items: uncategorized,
      },
    ];
  }

  if (orderedCategories.length === 1) {
    const half = Math.ceil(uncategorized.length / 2);
    return [
      {
        title: orderedCategories[0],
        color: getCategoryColor(orderedCategories[0], false).bg,
        items: byCategory.get(orderedCategories[0]) ?? [],
      },
      {
        title: 'Studies I',
        color: '#a3a3a3',
        items: uncategorized.slice(0, half),
      },
      {
        title: 'Studies II',
        color: '#737373',
        items: uncategorized.slice(half),
      },
    ];
  }

  // Fallback when no second-letter projects are loaded yet: 3 tier rows
  const largeGroup = items.filter((it) => it.tier === 'hero' || it.tier === 'x' || it.tier === 'l');
  const medGroup = items.filter((it) => it.tier === 'm');
  const smallGroup = items.filter((it) => it.tier === 's');
  if (largeGroup.length > 0 && medGroup.length > 0 && smallGroup.length > 0) {
    return [
      { title: 'Hero & Large Plates', color: '#e5e5e5', items: largeGroup },
      { title: 'Medium Plates', color: '#a3a3a3', items: medGroup },
      { title: 'Small Studies', color: '#737373', items: smallGroup },
    ];
  }

  const chunk = Math.max(1, Math.ceil(items.length / 3));
  return [
    { title: 'Project Row I', color: '#e5e5e5', items: items.slice(0, chunk) },
    { title: 'Project Row II', color: '#a3a3a3', items: items.slice(chunk, chunk * 2) },
    { title: 'Project Row III', color: '#737373', items: items.slice(chunk * 2) },
  ];
}

function computeCoverFlowCardLayout(
  it: PortfolioImage,
  itemIdx: number,
  focusFloat: number,
  rowIdx: number,
  W: number,
  H: number,
  topOffset = 0
): CoverFlowCardLayout {
  const rowGap = 8;
  const availH = Math.max(240, H - topOffset);
  const rowH = Math.max(76, (availH - rowGap * 2) / 3);
  const headerH = W <= 640 ? 22 : 26;
  const deckH = Math.max(48, rowH - headerH - 6);
  const rowTop = topOffset + rowIdx * (rowH + rowGap);
  const centerY = rowTop + headerH + (rowH - headerH) / 2;

  const offset = itemIdx - focusFloat;
  const absOff = Math.abs(offset);
  const sign = Math.sign(offset);

  const centerFactor = Math.max(0, 1 - absOff);
  const maxCardW = W * (0.34 + 0.1 * centerFactor);
  const cardH = Math.min(deckH, 230);
  let cw = Math.min(maxCardW, Math.max(cardH * 0.62, cardH * it.ratio));
  let ch = Math.min(cardH, cw / Math.max(0.35, it.ratio));
  if (ch < 42) {
    ch = Math.min(deckH, 42);
    cw = Math.min(maxCardW, ch * it.ratio);
  }

  const firstStep = Math.max(cw * 0.48 + 26, Math.min(135, W * 0.145));
  const step = Math.max(28, Math.min(62, W * 0.044));
  const distFromMid = absOff <= 1 ? firstStep * absOff : firstStep + (absOff - 1) * step;
  const cx = W / 2 + sign * distFromMid;

  const rotateY = absOff < 0.001 ? 0 : -Math.tanh(offset * 2.2) * 53;
  const smoothT = absOff <= 1 ? absOff * absOff * (3 - 2 * absOff) : 1;
  const scale =
    absOff <= 1 ? 1 - 0.14 * smoothT : Math.max(0.68, 0.86 - (absOff - 1) * 0.035);
  const zIndex = absOff < 0.45 ? 50 : Math.max(2, Math.round(48 - absOff * 2));

  const distEdge = Math.abs(cx - W / 2);
  const fadeStart = W * 0.46;
  const fadeEnd = W * 0.57;
  const opacity =
    distEdge >= fadeEnd
      ? 0
      : distEdge <= fadeStart
        ? 1
        : 1 - (distEdge - fadeStart) / (fadeEnd - fadeStart);

  return {
    id: it.id,
    x: cx - cw / 2,
    y: centerY - ch / 2,
    w: cw,
    h: ch,
    rotateY,
    scale,
    zIndex,
    opacity,
    rowIdx,
    itemIdx,
    offset,
  };
}

interface ArchitecturalPlateProps {
  item: PortfolioImage;
  isActive: boolean;
  isDimmed: boolean;
  isHovered: boolean;
  showCategoryPill: boolean;
  highlightedColor: string | null;
  isHoverBlurredOut: boolean;
  isSmallestTile: boolean;
  isNarrowMetaHidden: boolean;
  isSmallTile: boolean;
  isShortTile: boolean;
  onToggleCategory: (category: string) => void;
  onHoverProjectButton: (category: string | null) => void;
  isFlatRevealed?: boolean;
  isParallaxEnabled?: boolean;
}

function ArchitecturalPlate({
  item,
  isActive,
  isDimmed,
  isHovered,
  showCategoryPill,
  highlightedColor,
  isHoverBlurredOut,
  isSmallestTile,
  isNarrowMetaHidden,
  isSmallTile,
  isShortTile,
  onToggleCategory,
  onHoverProjectButton,
  isFlatRevealed = false,
  isParallaxEnabled = false,
}: ArchitecturalPlateProps) {
  const { resolveAssetSrc, hasLocalAssets, markServerAssetLoaded } = useLocalAssets();
  const resolvedFullSrc = resolveAssetSrc(item.src);
  const resolvedThumbSrc = resolveAssetSrc(item.thumbSrc ?? item.src);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [sampledColor, setSampledColor] = useState<string | null>(null);

  const displaySrc = isActive || thumbFailed ? resolvedFullSrc : resolvedThumbSrc;

  useEffect(() => {
    setThumbFailed(false);
    setImgFailed(false);
  }, [resolvedFullSrc, resolvedThumbSrc]);

  const effectiveColor = sampledColor ?? item.color;
  const hideAllCaptions = isSmallestTile && !isActive;
  const hideTopMeta = isNarrowMetaHidden && !isActive;
  const hideResolution = item.tier === 'm';
  const isDarkRgb = (rgb: string) => {
    const m = rgb.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
    if (!m) return false;
    return (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255 < 0.35;
  };
  const useDarkText = !isDarkRgb(effectiveColor) && !isActive;
  const catStyle = item.caption ? getCategoryColor(item.caption, useDarkText) : null;
  const canShowPill = showCategoryPill && (item.tier === 'hero' || item.tier === 'x');
  const pillVisible = canShowPill && (isHovered || isFlatRevealed) && !isActive && !isDimmed && !hideAllCaptions;
  const isDarkenedInZoom = isDimmed && !isHovered;
  const parallaxImgClass =
    isParallaxEnabled && !isActive
      ? item.tier === 'hero'
        ? 'parallax-hero-img'
        : item.tier === 'x'
          ? 'parallax-x-img'
          : item.tier === 'l'
            ? 'parallax-l-img'
            : ''
      : '';

  return (
    <div
      className={`relative h-full w-full overflow-hidden select-none transition-[filter,opacity] duration-200 ease-out ${
        isDarkenedInZoom
          ? 'opacity-55 brightness-[0.32]'
          : isHoverBlurredOut
            ? 'opacity-30 brightness-[0.25]'
            : 'opacity-100 brightness-100'
      }`}
      style={{
        backgroundColor:
          isDarkenedInZoom || isHoverBlurredOut ? '#030403' : isActive ? '#000000' : effectiveColor,
      }}
    >
      {/* Architectural drafting surface fallback when real image is not present */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 25% 20%, rgba(255,255,255,0.11), transparent 62%), linear-gradient(155deg, ${effectiveColor} 0%, #0d0e0d 100%)`,
        }}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id={`grid-${item.id}`}
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#grid-${item.id})`} />
          <line
            x1="0"
            y1="100%"
            x2="100%"
            y2="0"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.6"
            strokeDasharray="3 4"
          />
        </svg>
      </div>

      {/* Real image layered over drafting background */}
      {!imgFailed && (
        <img
          key={displaySrc}
          src={displaySrc}
          alt={item.alt}
          draggable={false}
          loading="eager"
          decoding="async"
          fetchPriority={item.tier === 'hero' || item.tier === 'x' || isActive ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            if (!hasLocalAssets) markServerAssetLoaded();
            if (!sampledColor && !hasLocalAssets) {
              try {
                const img = e.currentTarget;
                const canvas = document.createElement('canvas');
                canvas.width = 12;
                canvas.height = 12;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.drawImage(img, 0, 0, 12, 12);
                  const data = ctx.getImageData(0, 0, 12, 12).data;
                  let r = 0;
                  let g = 0;
                  let b = 0;
                  const count = data.length / 4;
                  for (let i = 0; i < data.length; i += 4) {
                    r += data[i];
                    g += data[i + 1];
                    b += data[i + 2];
                  }
                  setSampledColor(
                    `rgb(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)})`
                  );
                }
              } catch {
                // Keep default color if canvas sampling unavailable
              }
            }
          }}
          onError={() => {
            if (!isActive && !thumbFailed && resolvedThumbSrc !== resolvedFullSrc) {
              setThumbFailed(true);
            } else {
              setImgFailed(true);
            }
          }}
          className={`relative z-20 block h-full w-full pointer-events-none ${
            isActive ? 'object-contain' : 'object-cover object-center'
          } ${parallaxImgClass}`}
        />
      )}

      {/* Project color tint overlay across all tiles in the hovered project (including the hovered tile) */}
      {highlightedColor && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[25] rounded-[inherit] transition-opacity duration-150"
          style={{
            backgroundColor: highlightedColor,
            opacity: 0.36,
            boxShadow: `inset 0 0 0 2px ${highlightedColor}`,
          }}
        />
      )}

      {/* Opaque metadata overlay (hidden on smallest images; large name moves off tile when zoomed) */}
      {!hideAllCaptions && (
        <div
          className={`pointer-events-none absolute inset-0 z-30 flex flex-col justify-between ${
            isSmallTile ? 'p-1.5 sm:p-2' : 'p-2.5 sm:p-3.5'
          }`}
        >
          {!hideTopMeta && !useDarkText && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/45 via-black/15 to-transparent"
            />
          )}
          {!isActive && (
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t to-transparent ${
                useDarkText
                  ? 'from-white/50 via-white/18'
                  : 'from-black/55 via-black/18'
              }`}
            />
          )}

          {/* Top row: Tier (left) + Dimensions (right, omitted on M tiles) */}
          {!hideTopMeta ? (
            <div
              className={`relative z-10 flex items-start justify-between gap-1 font-medium tracking-[0.06em] uppercase tabular-nums ${
                useDarkText
                  ? 'text-[#090a09]'
                  : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
              } ${isSmallTile ? 'text-[8.5px]' : 'text-[10px]'}`}
            >
              <span className="shrink-0">{item.tier}</span>
              {!hideResolution && (
                <span className="truncate whitespace-nowrap">
                  {item.w} × {item.h}
                </span>
              )}
            </div>
          ) : (
            <span />
          )}

          {/* Left-side center: Colored project category pill button shown ONLY on hover and hidden when project tiles or stack are open */}
          {showCategoryPill && item.caption && catStyle && (
            <span
              role="button"
              tabIndex={pillVisible ? 0 : -1}
              aria-hidden={!pillVisible}
              aria-label={`Filter mosaic to ${item.caption} project`}
              onPointerDown={(e) => {
                e.stopPropagation();
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && pillVisible) {
                  onHoverProjectButton(item.caption);
                }
              }}
              onPointerLeave={() => {
                if (!isHovered) {
                  onHoverProjectButton(null);
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                onHoverProjectButton(null);
                onToggleCategory(item.caption!);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onHoverProjectButton(null);
                  onToggleCategory(item.caption!);
                }
              }}
              className={`absolute top-1/2 z-20 inline-flex max-w-[calc(100%-1.5rem)] -translate-y-1/2 items-center gap-1 rounded-full font-semibold tracking-[0.02em] shadow-[0_3px_12px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-150 focus-visible:outline-2 focus-visible:outline-white ${
                pillVisible
                  ? 'pointer-events-auto cursor-pointer opacity-100 hover:scale-[1.03] active:scale-95'
                  : 'pointer-events-none opacity-0 scale-95'
              } ${isSmallTile ? 'left-1.5 sm:left-2' : 'left-2.5 sm:left-3.5'} ${
                isShortTile
                  ? 'px-2 py-0.5 text-[9.5px]'
                  : 'px-2.5 py-1 text-[10.5px] sm:text-[11px]'
              }`}
              style={{
                backgroundColor: catStyle.bg,
                color: catStyle.text,
                border: `1px solid ${catStyle.border}`,
              }}
            >
              <span className="truncate">{getShortCategoryLabel(item.caption!)}</span>
            </span>
          )}

          {/* Bottom row: Aspect ratio when zoomed (left) OR image name in down-right corner when not zoomed */}
          <div className="relative z-10 flex items-end justify-between gap-2">
            {isActive ? (
              <span className="text-[11px] font-medium tracking-[0.04em] text-white tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {item.ratio.toFixed(2)}:1
              </span>
            ) : (
              <>
                <span />
                <span
                  className={`font-archivo-wide ml-auto block max-w-full truncate text-right leading-none tracking-[-0.02em] ${
                    useDarkText
                      ? 'text-[#090a09]'
                      : 'text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
                  } ${
                    item.tier === 'm'
                      ? isSmallTile
                        ? 'text-[10px]'
                        : 'text-[clamp(11px,1.2vw,15px)]'
                      : isSmallTile
                        ? 'text-[11.5px]'
                        : 'text-[clamp(14px,1.8vw,22px)]'
                  }`}
                >
                  {item.code}
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function MosaicGrid({
  layoutSeed,
  activeId,
  onSelectTile,
  activeCategory,
  onToggleCategory,
  isStacked,
  isPhoneLandscape,
  onHeroHeightChange,
  onReservedRectChange,
  isTouchFlat = false,
  isParallaxEnabled = false,
}: MosaicGridProps) {
  const { portfolioItems, resolveAssetSrc } = useLocalAssets();
  const pLogoSrc = useMemo(() => resolveAssetSrc('images/P_logo.svg'), [resolveAssetSrc]);
  const tLogoSrc = useMemo(() => resolveAssetSrc('images/T_logo.svg'), [resolveAssetSrc]);
  const fLogoSrc = useMemo(() => resolveAssetSrc('images/F_logo.svg'), [resolveAssetSrc]);

  const hostRef = useRef<HTMLElement | null>(null);
  const buttonRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const sheenRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<number, { x: number; y: number; w: number; h: number }>>(new Map());
  const prevTransformRef = useRef<Map<number, string>>(new Map());
  const prevVisibleIdsRef = useRef<Set<number>>(new Set());
  const lastSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const lastSeedRef = useRef<number>(layoutSeed);
  const lastItemsRef = useRef<PortfolioImage[]>([]);
  const modelRef = useRef<GridModel | null>(null);

  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [hoveredProjectCategory, setHoveredProjectCategory] = useState<string | null>(null);

  const activeProjectLogo = useMemo(() => {
    if (isStacked || activeCategory !== null || activeId !== null || hoveredProjectCategory === null) {
      return null;
    }
    if (hoveredProjectCategory === SECOND_LETTER_CAPTIONS.P) {
      return {
        svgSrc: pLogoSrc,
        accentColor: getCategoryColor(SECOND_LETTER_CAPTIONS.P, false).bg,
      };
    }
    if (hoveredProjectCategory === SECOND_LETTER_CAPTIONS.T) {
      return {
        svgSrc: tLogoSrc,
        accentColor: getCategoryColor(SECOND_LETTER_CAPTIONS.T, false).bg,
      };
    }
    if (
      hoveredProjectCategory === SECOND_LETTER_CAPTIONS.F ||
      hoveredProjectCategory === SECOND_LETTER_CAPTIONS.B
    ) {
      return {
        svgSrc: fLogoSrc,
        accentColor: getCategoryColor(SECOND_LETTER_CAPTIONS.F, false).bg,
      };
    }
    return null;
  }, [isStacked, activeCategory, activeId, hoveredProjectCategory, pLogoSrc, tLogoSrc, fLogoSrc]);
  const [rowDisplayIndices, setRowDisplayIndices] = useState<[number, number, number]>([0, 0, 0]);
  const isFlippingUntilRef = useRef<number>(0);
  const prevActiveIdRef = useRef<number | null>(null);
  const closingTileIdRef = useRef<number | null>(null);
  const baselineHeroCacheRef = useRef<{
    w: number;
    h: number;
    seed: number;
    items: PortfolioImage[];
    heroH: number;
    reservedRect: ReservedRect | null;
  } | null>(null);
  const lastEmittedReservedRef = useRef<ReservedRect | null>(null);

  // Per-row spring animation state kept outside React state so browsing one row NEVER flickers or re-layouts others
  const flowCurRef = useRef<[number, number, number]>([0, 0, 0]);
  const flowTargetRef = useRef<[number, number, number]>([0, 0, 0]);
  const flowVelRef = useRef<[number, number, number]>([0, 0, 0]);
  const flowDraggingRowRef = useRef<number | null>(null);
  const flowRafRef = useRef<number>(0);
  const flowLastFrameRef = useRef<number>(0);
  const flowSnapTimersRef = useRef<[number, number, number]>([0, 0, 0]);
  const wheelYAccumRef = useRef<[number, number, number]>([0, 0, 0]);
  const suppressClickUntilRef = useRef<number>(0);

  const coverFlowRows = useMemo(() => buildCoverFlowRows(portfolioItems), [portfolioItems]);

  const syncRowDisplayIndex = useCallback(
    (rowIdx: number, floatVal: number) => {
      const count = coverFlowRows[rowIdx]?.items.length ?? 0;
      const clamped = count > 0 ? Math.max(0, Math.min(count - 1, Math.round(floatVal))) : 0;
      setRowDisplayIndices((prev) => {
        if (prev[rowIdx] === clamped) return prev;
        const next: [number, number, number] = [...prev] as [number, number, number];
        next[rowIdx] = clamped;
        return next;
      });
    },
    [coverFlowRows]
  );

  // Center each Cover Flow row only when Stack mode turns on or the underlying folder items change
  useEffect(() => {
    const initial: [number, number, number] = [
      Math.floor((coverFlowRows[0]?.items.length ?? 1) / 2),
      Math.floor((coverFlowRows[1]?.items.length ?? 1) / 2),
      Math.floor((coverFlowRows[2]?.items.length ?? 1) / 2),
    ];
    flowCurRef.current = [...initial] as [number, number, number];
    flowTargetRef.current = [...initial] as [number, number, number];
    flowVelRef.current = [0, 0, 0];
    setRowDisplayIndices(initial);

    return () => {
      if (flowRafRef.current) {
        cancelAnimationFrame(flowRafRef.current);
        flowRafRef.current = 0;
      }
      flowSnapTimersRef.current.forEach((t) => {
        if (t) window.clearTimeout(t);
      });
      flowSnapTimersRef.current = [0, 0, 0];
    };
  }, [coverFlowRows, isStacked]);

  useEffect(() => {
    setHoveredId(null);
    setHoveredProjectCategory(null);
  }, [activeCategory, activeId, isStacked]);

  const visibleItems = useMemo(() => {
    if (isStacked) {
      return coverFlowRows.flatMap((row) => row.items);
    }
    return activeCategory
      ? portfolioItems.filter((item) => item.caption === activeCategory)
      : portfolioItems;
  }, [isStacked, coverFlowRows, portfolioItems, activeCategory]);

  // Clear cached FLIP rects only when the underlying folder item list changes
  useEffect(() => {
    prevRectsRef.current.clear();
    prevTransformRef.current.clear();
    prevVisibleIdsRef.current.clear();
  }, [portfolioItems]);

  // Reset active tile or category if folder update removed them
  useEffect(() => {
    if (activeCategory !== null && visibleItems.length === 0 && portfolioItems.length > 0) {
      onToggleCategory(activeCategory);
      return;
    }
    if (activeId !== null && !visibleItems.some((item) => item.id === activeId)) {
      onSelectTile(null);
    }
  }, [portfolioItems, visibleItems, activeId, activeCategory, onSelectTile, onToggleCategory]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const updateSize = () => {
      setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // When Cover Flow is open in full-site mode (>= 640px), title tile collapses to 1 row (56px)
  const cfTopOffset = viewportSize.w >= 620 ? 64 : 0;

  // Apply live continuous transforms ONLY to cards in a single row (other rows remain 100% untouched)
  const applySingleRowLayout = useCallback(
    (rowIdx: number) => {
      const W = viewportSize.w;
      const H = viewportSize.h;
      const row = coverFlowRows[rowIdx];
      if (!row || W <= 0 || H <= 0) return;

      const focusFloat = flowCurRef.current[rowIdx] ?? 0;
      row.items.forEach((it, itemIdx) => {
        if (activeId === it.id) return;
        const btn = buttonRefs.current.get(it.id);
        if (!btn) return;
        const cf = computeCoverFlowCardLayout(it, itemIdx, focusFloat, rowIdx, W, H, cfTopOffset);
        const transform = `perspective(1100px) rotateY(${cf.rotateY.toFixed(3)}deg) scale(${cf.scale.toFixed(4)})`;

        btn.style.transition = 'none';
        btn.style.transformOrigin = '50% 50%';
        btn.style.left = `${cf.x.toFixed(2)}px`;
        btn.style.top = `${cf.y.toFixed(2)}px`;
        btn.style.width = `${cf.w.toFixed(2)}px`;
        btn.style.height = `${cf.h.toFixed(2)}px`;
        btn.style.transform = transform;
        btn.style.zIndex = String(cf.zIndex);
        btn.style.opacity = cf.opacity <= 0.005 ? '0' : String(cf.opacity);
        btn.style.pointerEvents = cf.opacity <= 0.05 ? 'none' : '';

        prevRectsRef.current.set(it.id, { x: cf.x, y: cf.y, w: cf.w, h: cf.h });
        prevTransformRef.current.set(it.id, transform);
      });
    },
    [coverFlowRows, viewportSize, activeId, cfTopOffset]
  );

  // Per-row critically damped spring RAF loop
  const startFlowLoop = useCallback(() => {
    if (flowRafRef.current) return;
    flowLastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.004, (now - flowLastFrameRef.current) / 1000));
      flowLastFrameRef.current = now;
      let anyActive = false;

      for (let r = 0; r < 3; r++) {
        if (flowDraggingRowRef.current === r) continue;
        const cur = flowCurRef.current[r];
        const tgt = flowTargetRef.current[r];
        const vel = flowVelRef.current[r];
        const diff = tgt - cur;

        if (Math.abs(diff) < 0.0008 && Math.abs(vel) < 0.008) {
          if (cur !== tgt) {
            flowCurRef.current[r] = tgt;
            flowVelRef.current[r] = 0;
            applySingleRowLayout(r);
          }
          continue;
        }

        // Critically damped spring: crisp response with zero overshoot jitter
        const stiffness = 210;
        const damping = 28;
        const acc = stiffness * diff - damping * vel;
        const nextVel = vel + acc * dt;
        const nextCur = cur + nextVel * dt;

        flowVelRef.current[r] = nextVel;
        flowCurRef.current[r] = nextCur;
        applySingleRowLayout(r);
        anyActive = true;
      }

      if (anyActive) {
        flowRafRef.current = requestAnimationFrame(step);
      } else {
        flowRafRef.current = 0;
      }
    };

    flowRafRef.current = requestAnimationFrame(step);
  }, [applySingleRowLayout]);

  const animateRowTo = useCallback(
    (rowIdx: number, nextTarget: number) => {
      const count = coverFlowRows[rowIdx]?.items.length ?? 0;
      if (count === 0) return;
      const clamped = Math.max(0, Math.min(count - 1, nextTarget));
      if (flowSnapTimersRef.current[rowIdx]) {
        window.clearTimeout(flowSnapTimersRef.current[rowIdx]);
        flowSnapTimersRef.current[rowIdx] = 0;
      }
      flowTargetRef.current[rowIdx] = clamped;
      syncRowDisplayIndex(rowIdx, clamped);
      startFlowLoop();
    },
    [coverFlowRows, syncRowDisplayIndex, startFlowLoop]
  );

  const stepRowFocus = useCallback(
    (rowIdx: number, delta: number) => {
      const count = coverFlowRows[rowIdx]?.items.length ?? 0;
      if (count <= 1) return;
      const base = Math.round(flowTargetRef.current[rowIdx] ?? 0);
      animateRowTo(rowIdx, base + delta);
    },
    [coverFlowRows, animateRowTo]
  );

  const getRowFromClientY = useCallback(
    (clientY: number): number => {
      const host = hostRef.current;
      if (!host) return 0;
      const rect = host.getBoundingClientRect();
      const localY = Math.max(0, clientY - rect.top - cfTopOffset);
      const rowGap = 8;
      const availH = Math.max(240, rect.height - cfTopOffset);
      const rowH = Math.max(76, (availH - rowGap * 2) / 3);
      return Math.max(0, Math.min(2, Math.floor(localY / (rowH + rowGap))));
    },
    [cfTopOffset]
  );

  // Non-passive wheel handler across the entire Stack area (including directly over cards)
  // Supports two-finger horizontal trackpad swipe + vertical mouse wheel cleanly per row
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isStacked || activeId !== null) return;

    let lockedWheelRow = -1;
    let lastWheelBurstAt = 0;

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheelBurstAt > 160 || lockedWheelRow === -1) {
        lockedWheelRow = getRowFromClientY(e.clientY);
      }
      lastWheelBurstAt = now;

      const rowIdx = lockedWheelRow;
      const count = coverFlowRows[rowIdx]?.items.length ?? 0;
      if (count <= 1) return;

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      if (absX < 0.5 && absY < 0.5) return;

      const scaleFactor = e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? 240 : 1;

      if (absX >= absY) {
        // Horizontal two-finger trackpad swipe: prevent browser history back/forward
        e.preventDefault();
        const deltaPx = e.deltaX * scaleFactor;
        if (flowSnapTimersRef.current[rowIdx] === 0 && Math.abs(deltaPx) < 2) {
          return;
        }
        const pxPerCard = Math.max(120, Math.min(210, host.clientWidth * 0.165));
        const nextFloat = Math.max(
          -0.28,
          Math.min(count - 1 + 0.28, flowTargetRef.current[rowIdx] + deltaPx / pxPerCard)
        );
        flowTargetRef.current[rowIdx] = nextFloat;
        syncRowDisplayIndex(rowIdx, nextFloat);
        startFlowLoop();

        if (flowSnapTimersRef.current[rowIdx]) {
          window.clearTimeout(flowSnapTimersRef.current[rowIdx]);
        }
        flowSnapTimersRef.current[rowIdx] = window.setTimeout(() => {
          flowSnapTimersRef.current[rowIdx] = 0;
          const snapped = Math.max(
            0,
            Math.min(count - 1, Math.round(flowTargetRef.current[rowIdx]))
          );
          flowTargetRef.current[rowIdx] = snapped;
          syncRowDisplayIndex(rowIdx, snapped);
          startFlowLoop();
        }, 125);
      } else {
        // Traditional vertical wheel over a row: smoothly step cards in that row
        e.preventDefault();
        const deltaPx = e.deltaY * scaleFactor;
        wheelYAccumRef.current[rowIdx] += deltaPx;
        const stepThreshold = 46;
        if (Math.abs(wheelYAccumRef.current[rowIdx]) >= stepThreshold) {
          const steps = Math.trunc(wheelYAccumRef.current[rowIdx] / stepThreshold);
          wheelYAccumRef.current[rowIdx] -= steps * stepThreshold;
          stepRowFocus(rowIdx, steps);
        }
      }
    };

    host.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      host.removeEventListener('wheel', onWheel);
    };
  }, [isStacked, activeId, coverFlowRows, getRowFromClientY, syncRowDisplayIndex, startFlowLoop, stepRowFocus]);

  // Touch & mouse horizontal drag + velocity flick per row anywhere on the Cover Flow deck
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isStacked || activeId !== null) return;

    let activePointerId: number | null = null;
    let dragRowIdx = 0;
    let startX = 0;
    let startY = 0;
    let startFocus = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let lockedHorizontal = false;

    const resetDrag = () => {
      activePointerId = null;
      flowDraggingRowRef.current = null;
      lockedHorizontal = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-coverflow-arrow]')) return;

      const rowIdx = getRowFromClientY(e.clientY);
      const count = coverFlowRows[rowIdx]?.items.length ?? 0;
      if (count <= 1) return;

      if (flowSnapTimersRef.current[rowIdx]) {
        window.clearTimeout(flowSnapTimersRef.current[rowIdx]);
        flowSnapTimersRef.current[rowIdx] = 0;
      }

      activePointerId = e.pointerId;
      dragRowIdx = rowIdx;
      startX = e.clientX;
      startY = e.clientY;
      startFocus = flowCurRef.current[rowIdx] ?? 0;
      lastX = e.clientX;
      lastTime = performance.now();
      velocity = 0;
      lockedHorizontal = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.25) {
          resetDrag();
          return;
        }
        if (Math.abs(dx) > 7 && Math.abs(dx) >= Math.abs(dy)) {
          lockedHorizontal = true;
          flowDraggingRowRef.current = dragRowIdx;
          flowVelRef.current[dragRowIdx] = 0;
        } else {
          return;
        }
      }

      if (e.cancelable) e.preventDefault();
      const count = coverFlowRows[dragRowIdx]?.items.length ?? 1;
      const pxPerCard = Math.max(95, Math.min(185, host.clientWidth * 0.22));
      const rawFocus = startFocus - dx / pxPerCard;

      let clampedFocus = rawFocus;
      if (rawFocus < 0) clampedFocus = rawFocus * 0.28;
      else if (rawFocus > count - 1) clampedFocus = count - 1 + (rawFocus - (count - 1)) * 0.28;

      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      const instVel = -(e.clientX - lastX) / pxPerCard / (dt / 1000);
      velocity = velocity * 0.45 + instVel * 0.55;
      lastX = e.clientX;
      lastTime = now;

      flowCurRef.current[dragRowIdx] = clampedFocus;
      flowTargetRef.current[dragRowIdx] = clampedFocus;
      applySingleRowLayout(dragRowIdx);
      syncRowDisplayIndex(dragRowIdx, clampedFocus);
    };

    const finishDrag = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      const wasLocked = lockedHorizontal;
      const rowIdx = dragRowIdx;
      const count = coverFlowRows[rowIdx]?.items.length ?? 1;
      resetDrag();

      if (!wasLocked) return;

      suppressClickUntilRef.current = performance.now() + 90;
      const cur = flowCurRef.current[rowIdx];
      const flickOffset = Math.max(-2.5, Math.min(2.5, velocity * 0.16));
      const snapped = Math.max(0, Math.min(count - 1, Math.round(cur + flickOffset)));
      flowVelRef.current[rowIdx] = Math.max(-10, Math.min(10, velocity * 0.6));
      animateRowTo(rowIdx, snapped);
    };

    host.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    return () => {
      host.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      flowDraggingRowRef.current = null;
    };
  }, [
    isStacked,
    activeId,
    coverFlowRows,
    getRowFromClientY,
    applySingleRowLayout,
    syncRowDisplayIndex,
    animateRowTo,
  ]);

  const coverFlowCards = useMemo<CoverFlowCardLayout[]>(() => {
    if (!isStacked) return [];
    const W = viewportSize.w;
    const H = viewportSize.h;
    if (W <= 0 || H <= 0) return [];

    const cards: CoverFlowCardLayout[] = [];

    coverFlowRows.forEach((row, rowIdx) => {
      const count = row.items.length;
      if (count === 0) return;
      const focusFloat = Math.max(
        0,
        Math.min(count - 1, flowCurRef.current[rowIdx] ?? Math.floor(count / 2))
      );

      row.items.forEach((it, itemIdx) => {
        if (activeId === it.id) {
          const maxW = W < 620 ? W : W * 0.86;
          const maxH = W < 620 ? H : H * 0.86;
          let zw = maxW;
          let zh = zw / it.ratio;
          if (zh > maxH) {
            zh = maxH;
            zw = zh * it.ratio;
          }
          cards.push({
            id: it.id,
            x: (W - zw) / 2,
            y: (H - zh) / 2,
            w: zw,
            h: zh,
            rotateY: 0,
            scale: 1,
            zIndex: 80,
            opacity: 1,
            rowIdx,
            itemIdx,
            offset: itemIdx - focusFloat,
          });
          return;
        }

        cards.push(computeCoverFlowCardLayout(it, itemIdx, focusFloat, rowIdx, W, H, cfTopOffset));
      });
    });

    return cards;
  }, [isStacked, viewportSize, coverFlowRows, activeId, cfTopOffset]);

  const coverFlowMap = useMemo(
    () => new Map(coverFlowCards.map((c) => [c.id, c])),
    [coverFlowCards]
  );

  const mosaicLayout = useMemo<{
    rects: TileRect[];
    heroHeight: number | null;
    reservedRect: ReservedRect | null;
  }>(() => {
    if (isStacked) return { rects: [], heroHeight: null, reservedRect: null };
    const W = viewportSize.w;
    const H = viewportSize.h;
    if (W <= 0 || H <= 0) return { rects: [], heroHeight: null, reservedRect: null };

    const isNarrow = W < 620;
    const reserveTopSquare = !isNarrow;

    if (
      !modelRef.current ||
      W !== lastSizeRef.current.w ||
      H !== lastSizeRef.current.h ||
      layoutSeed !== lastSeedRef.current ||
      visibleItems !== lastItemsRef.current
    ) {
      lastSizeRef.current = { w: W, h: H };
      lastSeedRef.current = layoutSeed;
      lastItemsRef.current = visibleItems;
      modelRef.current = buildGridModel(
        visibleItems,
        W,
        H,
        layoutSeed,
        reserveTopSquare,
        activeCategory !== null ? baselineHeroCacheRef.current?.heroH : undefined
      );
    }

    const res = computeLayout(
      modelRef.current,
      W,
      H,
      isNarrow ? null : activeId,
      activeCategory !== null ? baselineHeroCacheRef.current?.heroH : undefined
    );
    return { rects: res.rects, heroHeight: res.heroHeight, reservedRect: res.reservedRect };
  }, [isStacked, viewportSize, layoutSeed, activeId, visibleItems, activeCategory]);

  const mosaicRects = mosaicLayout.rects;
  const mosaicHeroHeight = mosaicLayout.heroHeight;
  const mosaicReservedRect = mosaicLayout.reservedRect;

  // Keep wide-screen square hub size & position locked to the exact unzoomed reserved grid slot
  useEffect(() => {
    const emitReserved = (next: ReservedRect | null) => {
      if (!onReservedRectChange) return;
      const prev = lastEmittedReservedRef.current;
      const same =
        (prev === null && next === null) ||
        (prev !== null &&
          next !== null &&
          Math.abs(prev.x - next.x) < 0.05 &&
          Math.abs(prev.y - next.y) < 0.05 &&
          Math.abs(prev.w - next.w) < 0.05 &&
          Math.abs(prev.h - next.h) < 0.05);
      if (!same) {
        lastEmittedReservedRef.current = next;
        onReservedRectChange(next);
      }
    };

    const W = viewportSize.w;
    const H = viewportSize.h;
    if (W < 620 || H <= 0 || portfolioItems.length === 0) {
      emitReserved(null);
      return;
    }

    if (!isStacked && activeId === null && activeCategory === null && mosaicHeroHeight !== null) {
      baselineHeroCacheRef.current = {
        w: W,
        h: H,
        seed: layoutSeed,
        items: portfolioItems,
        heroH: mosaicHeroHeight,
        reservedRect: mosaicReservedRect,
      };
      onHeroHeightChange?.(mosaicHeroHeight);
      emitReserved(mosaicReservedRect);
      return;
    }

    if (!isStacked && activeId === null && mosaicReservedRect !== null) {
      emitReserved(mosaicReservedRect);
    }

    const cached = baselineHeroCacheRef.current;
    if (
      cached &&
      cached.w === W &&
      cached.h === H &&
      cached.seed === layoutSeed &&
      cached.items === portfolioItems
    ) {
      onHeroHeightChange?.(cached.heroH);
      if (isStacked || activeId !== null || mosaicReservedRect === null) {
        emitReserved(cached.reservedRect);
      }
      return;
    }

    const baseModel = buildGridModel(
      portfolioItems,
      W,
      H,
      layoutSeed,
      W >= 620
    );
    const baseRes = computeLayout(baseModel, W, H, null);
    if (baseRes.heroHeight !== null) {
      baselineHeroCacheRef.current = {
        w: W,
        h: H,
        seed: layoutSeed,
        items: portfolioItems,
        heroH: baseRes.heroHeight,
        reservedRect: baseRes.reservedRect,
      };
      onHeroHeightChange?.(baseRes.heroHeight);
      if (isStacked || activeId !== null || mosaicReservedRect === null) {
        emitReserved(baseRes.reservedRect);
      }
    }
  }, [
    onHeroHeightChange,
    onReservedRectChange,
    viewportSize,
    layoutSeed,
    portfolioItems,
    isStacked,
    activeId,
    activeCategory,
    isPhoneLandscape,
    mosaicHeroHeight,
    mosaicReservedRect,
  ]);

  const rects: TileRect[] = useMemo(() => {
    if (isStacked) {
      return coverFlowCards.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
    }
    return mosaicRects;
  }, [isStacked, coverFlowCards, mosaicRects]);

  const rectMap = useMemo(() => new Map(rects.map((r) => [r.id, r])), [rects]);

  const zoomedDisplayRect = useMemo<{ x: number; y: number; w: number; h: number } | null>(() => {
    if (activeId === null) return null;
    const r = rectMap.get(activeId);
    if (!r) return null;
    if (isStacked) return { x: r.x, y: r.y, w: r.w, h: r.h };

    const W = viewportSize.w;
    const H = viewportSize.h;
    const isNarrow = W < 620;
    if (!isNarrow) {
      return { x: r.x, y: r.y, w: r.w, h: r.h };
    }

    const imgObj = visibleItems.find((im) => im.id === activeId);
    const ratio = imgObj ? imgObj.ratio : r.w / Math.max(1, r.h);
    let targetW = W;
    let targetH = targetW / ratio;
    if (targetH > H) {
      targetH = H;
      targetW = targetH * ratio;
    }
    return {
      x: (W - targetW) / 2,
      y: (H - targetH) / 2,
      w: targetW,
      h: targetH,
    };
  }, [activeId, rectMap, isStacked, viewportSize, visibleItems]);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host || rects.length === 0) return;

    const W = viewportSize.w;
    const H = viewportSize.h;
    const isNarrow = W < 620;
    const landscapePhone = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = !reducedMotion;

    const toAnimate: Array<{
      btn: HTMLButtonElement;
      fadeIn: boolean;
      flip: boolean;
      targetTransform: string;
      targetOpacity: string;
    }> = [];
    const nextVisibleIds = new Set<number>();

    // Fade out filtered / hidden tiles smoothly in place
    portfolioItems.forEach((item) => {
      const cf = isStacked ? coverFlowMap.get(item.id) : undefined;
      const hiddenInView = !rectMap.has(item.id) || (isStacked && cf && cf.opacity <= 0.005);
      if (!hiddenInView) return;
      const btn = buttonRefs.current.get(item.id);
      if (!btn) return;

      const targetTransform =
        isStacked && cf
          ? `perspective(1100px) rotateY(${cf.rotateY.toFixed(3)}deg) scale(${cf.scale.toFixed(4)})`
          : 'scale(0.94)';

      if (isStacked && cf && cf.opacity <= 0.005) {
        btn.style.left = `${cf.x}px`;
        btn.style.top = `${cf.y}px`;
        btn.style.width = `${cf.w}px`;
        btn.style.height = `${cf.h}px`;
      }
      btn.style.pointerEvents = 'none';
      btn.style.zIndex = '0';
      btn.style.transformOrigin = '50% 50%';
      btn.style.transition = animate
        ? 'opacity 0.28s ease-out, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      btn.style.opacity = '0';
      btn.style.transform = targetTransform;
      prevTransformRef.current.set(item.id, targetTransform);
    });

    const prevActiveId = prevActiveIdRef.current;
    prevActiveIdRef.current = activeId;
    closingTileIdRef.current = activeId === null && prevActiveId !== null ? prevActiveId : null;

    // Position and FLIP-animate mode/zoom/resize transitions (untouched Cover Flow rows stay 100% still)
    rects.forEach(({ id, x, y, w, h }) => {
      const cf = isStacked ? coverFlowMap.get(id) : undefined;
      if (isStacked && cf && cf.opacity <= 0.005) return;

      nextVisibleIds.add(id);
      const btn = buttonRefs.current.get(id);
      if (!btn) return;
      const prev = prevRectsRef.current.get(id);
      const prevTransform = prevTransformRef.current.get(id) ?? '';
      const wasHidden =
        prevVisibleIdsRef.current.size > 0 && !prevVisibleIdsRef.current.has(id);

      let targetX = x;
      let targetY = y;
      let targetW = w;
      let targetH = h;

      if (!isStacked && activeId === id && (landscapePhone || isNarrow) && zoomedDisplayRect) {
        targetX = zoomedDisplayRect.x;
        targetY = zoomedDisplayRect.y;
        targetW = zoomedDisplayRect.w;
        targetH = zoomedDisplayRect.h;
      }

      const targetTransform =
        isStacked && cf
          ? `perspective(1100px) rotateY(${cf.rotateY.toFixed(3)}deg) scale(${cf.scale.toFixed(4)})`
          : 'translate3d(0, 0, 0) scale(1, 1)';
      const targetOpacity = isStacked && cf ? String(cf.opacity) : '';

      const dx = prev ? prev.x - targetX : 0;
      const dy = prev ? prev.y - targetY : 0;
      const sx = prev && targetW > 1 ? prev.w / targetW : 1;
      const sy = prev && targetH > 1 ? prev.h / targetH : 1;
      const rectChanged =
        Boolean(prev) &&
        (Math.abs(dx) > 0.5 ||
          Math.abs(dy) > 0.5 ||
          Math.abs(sx - 1) > 0.005 ||
          Math.abs(sy - 1) > 0.005);
      const transformChanged = prevTransform !== targetTransform;

      // If this Cover Flow card didn't change rect, transform, or visibility at all, leave it completely untouched
      if (!wasHidden && prev && !rectChanged && !transformChanged && isStacked) {
        btn.style.zIndex = activeId === id ? '80' : cf ? String(cf.zIndex) : '1';
        btn.style.pointerEvents = cf && cf.opacity <= 0.05 ? 'none' : '';
        return;
      }

      const isClosingTile = activeId === null && prevActiveId === id;
      btn.style.pointerEvents = cf && cf.opacity <= 0.05 ? 'none' : '';
      btn.style.transition = 'none';
      btn.style.transformOrigin = '50% 50%';
      btn.style.transform = isStacked ? targetTransform : '';
      btn.style.left = `${targetX}px`;
      btn.style.top = `${targetY}px`;
      btn.style.width = `${targetW}px`;
      btn.style.height = `${targetH}px`;
      btn.style.zIndex =
        activeId === id ? '80' : isClosingTile ? '45' : isStacked && cf ? String(cf.zIndex) : '1';

      if (animate && wasHidden) {
        btn.style.opacity = '0';
      } else {
        btn.style.opacity = targetOpacity;
      }

      let needsFlip = false;
      if (animate && prev && targetW > 1 && targetH > 1 && prev.w > 1 && prev.h > 1) {
        if (rectChanged || transformChanged) {
          // Center-anchored FLIP keeps transformOrigin='50% 50%' constant across 3D rotateY transitions
          const dxCenter = prev.x + prev.w / 2 - (targetX + targetW / 2);
          const dyCenter = prev.y + prev.h / 2 - (targetY + targetH / 2);
          btn.style.transformOrigin = '50% 50%';
          btn.style.transform =
            isStacked && prevTransform.includes('rotateY(')
              ? `translate3d(${dxCenter}px, ${dyCenter}px, 0) scale(${sx}, ${sy}) ${prevTransform}`
              : `translate3d(${dxCenter}px, ${dyCenter}px, 0) scale(${sx}, ${sy})`;
          needsFlip = true;
        }
      }

      if (animate && (needsFlip || wasHidden)) {
        toAnimate.push({
          btn,
          fadeIn: wasHidden,
          flip: needsFlip,
          targetTransform,
          targetOpacity,
        });
      }

      prevRectsRef.current.set(id, { x: targetX, y: targetY, w: targetW, h: targetH });
      prevTransformRef.current.set(id, targetTransform);
    });

    prevVisibleIdsRef.current = nextVisibleIds;

    if (toAnimate.length > 0) {
      isFlippingUntilRef.current = performance.now() + 470;
      void host.getBoundingClientRect();
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          toAnimate.forEach(({ btn, fadeIn, flip, targetTransform, targetOpacity }) => {
            btn.style.transformOrigin = '50% 50%';
            btn.style.transition =
              flip && fadeIn
                ? 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease-out'
                : flip
                  ? 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'opacity 0.26s ease-out';
            if (flip) {
              btn.style.transform = targetTransform;
            }
            if (fadeIn) {
              btn.style.opacity = targetOpacity;
            }
          });
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }
  }, [
    rects,
    rectMap,
    coverFlowMap,
    isStacked,
    activeId,
    viewportSize,
    portfolioItems,
    zoomedDisplayRect,
  ]);

  // Enforce exact z-index sandwich when hovering a project pill:
  // darkened non-project tiles (z-1) < 3D extruded P_logo (z-12) < highlighted project tiles (z-22 / z-26)
  useEffect(() => {
    if (isStacked || activeId !== null) return;
    const isFlipping = performance.now() < isFlippingUntilRef.current;
    portfolioItems.forEach((item) => {
      if (!rectMap.has(item.id)) return;
      const btn = buttonRefs.current.get(item.id);
      if (!btn) return;
      if (isFlipping && closingTileIdRef.current === item.id && hoveredId !== item.id) {
        btn.style.zIndex = '45';
        return;
      }
      if (hoveredProjectCategory !== null && activeCategory === null) {
        if (item.caption === hoveredProjectCategory) {
          btn.style.zIndex = hoveredId === item.id ? '26' : '22';
        } else {
          btn.style.zIndex = '1';
        }
      } else {
        btn.style.zIndex = hoveredId === item.id ? '15' : '1';
      }
    });
  }, [hoveredProjectCategory, hoveredId, activeId, activeCategory, isStacked, rectMap, portfolioItems]);

  // Pronounced 3D Tilt + Radial Sheen on desktop fine-pointer devices (mosaic mode, unzoomed only)
  useEffect(() => {
    if (isStacked) return;
    if (activeId !== null) {
      sheenRefs.current.forEach((sheen) => {
        sheen.style.background = 'transparent';
      });
      return;
    }
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reducedMotion) return;

    const cleanups: (() => void)[] = [];

    buttonRefs.current.forEach((btn, id) => {
      if (!rectMap.has(id)) return;
      const sheen = sheenRefs.current.get(id);
      let targetRX = 0;
      let targetRY = 0;
      let targetScale = 1;
      let curRX = 0;
      let curRY = 0;
      let curScale = 1;
      let rafId = 0;

      const tick = () => {
        if (activeId !== null || performance.now() < isFlippingUntilRef.current) {
          rafId = 0;
          return;
        }
        curRX += (targetRX - curRX) * 0.14;
        curRY += (targetRY - curRY) * 0.14;
        curScale += (targetScale - curScale) * 0.14;

        btn.style.transformOrigin = '50% 50%';
        btn.style.transition = 'none';
        btn.style.transform = `perspective(820px) rotateX(${curRX.toFixed(3)}deg) rotateY(${curRY.toFixed(3)}deg) scale3d(${curScale.toFixed(4)}, ${curScale.toFixed(4)}, 1)`;

        const settled =
          Math.abs(targetRX - curRX) < 0.01 &&
          Math.abs(targetRY - curRY) < 0.01 &&
          Math.abs(targetScale - curScale) < 0.0005;

        if (!settled) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
          if (targetScale === 1 && targetRX === 0 && targetRY === 0) {
            btn.style.transform = '';
            btn.style.transformOrigin = '0 0';
          }
        }
      };

      const onMove = (e: PointerEvent) => {
        if (
          activeId !== null ||
          performance.now() < isFlippingUntilRef.current ||
          (hostRef.current && hostRef.current.clientWidth < 620)
        ) {
          return;
        }
        const rect = btn.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const nx = px * 2 - 1;
        const ny = py * 2 - 1;

        const sizeFactor = Math.min(1, 260 / Math.max(rect.width, rect.height));
        const maxTilt = 4.2 + 5.6 * sizeFactor;
        targetRY = nx * maxTilt;
        targetRX = -ny * maxTilt;
        targetScale = 1.012;

        if (sheen) {
          sheen.style.background = `radial-gradient(circle 340px at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 255, 255, 0.22), transparent 70%)`;
        }
        if (!rafId) rafId = requestAnimationFrame(tick);
      };

      const onLeave = () => {
        if (sheen) sheen.style.background = 'transparent';
        targetRX = 0;
        targetRY = 0;
        targetScale = 1;
        if (!rafId && activeId === null && performance.now() >= isFlippingUntilRef.current) {
          rafId = requestAnimationFrame(tick);
        }
      };

      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
        if (rafId) cancelAnimationFrame(rafId);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [activeId, activeCategory, isStacked, rectMap, portfolioItems]);

  const orderedIds = useMemo(() => rects.map((r) => r.id), [rects]);

  const stepActive = useCallback(
    (delta: number) => {
      if (activeId === null || orderedIds.length === 0) return;
      const idx = orderedIds.indexOf(activeId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + orderedIds.length) % orderedIds.length;
      onSelectTile(orderedIds[nextIdx]);
    },
    [activeId, orderedIds, onSelectTile]
  );

  // Keyboard navigation while zoomed
  useEffect(() => {
    if (activeId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepActive(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepActive(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, stepActive]);

  const activeItem = useMemo(
    () => (activeId !== null ? portfolioItems.find((it) => it.id === activeId) ?? null : null),
    [activeId, portfolioItems]
  );
  const universityName = useMemo(() => getUniversityName(activeItem?.caption ?? null), [activeItem]);

  // External corner-aligned zoomed label positioning next to the zoomed tile
  const externalZoomLabel = useMemo<{
    style: CSSProperties;
    align: 'left' | 'right';
    pinnedInside: boolean;
  } | null>(() => {
    if (!activeItem || !zoomedDisplayRect) return null;
    const { x, y, w, h } = zoomedDisplayRect;
    const W = viewportSize.w;
    const H = viewportSize.h;
    const spaceRight = W - (x + w);
    const spaceLeft = x;
    const spaceBottom = H - (y + h);
    const spaceTop = y;

    if (spaceRight >= 145) {
      return {
        align: 'left',
        pinnedInside: false,
        style: {
          left: `${x + w + 14}px`,
          bottom: `${Math.max(8, H - (y + h))}px`,
          maxWidth: `${Math.max(125, spaceRight - 22)}px`,
        },
      };
    }
    if (spaceLeft >= 145) {
      return {
        align: 'right',
        pinnedInside: false,
        style: {
          right: `${Math.max(8, W - x + 14)}px`,
          bottom: `${Math.max(8, H - (y + h))}px`,
          maxWidth: `${Math.max(125, spaceLeft - 22)}px`,
        },
      };
    }
    if (spaceBottom >= 44) {
      return {
        align: 'right',
        pinnedInside: false,
        style: {
          top: `${y + h + 10}px`,
          right: `${Math.max(8, W - (x + w))}px`,
          maxWidth: `${Math.max(180, Math.min(w, W - 16))}px`,
        },
      };
    }
    if (spaceTop >= 44) {
      return {
        align: 'right',
        pinnedInside: false,
        style: {
          bottom: `${H - y + 10}px`,
          right: `${Math.max(8, W - (x + w))}px`,
          maxWidth: `${Math.max(180, Math.min(w, W - 16))}px`,
        },
      };
    }
    return {
      align: 'right',
      pinnedInside: true,
      style: {
        bottom: '12px',
        right: '12px',
        maxWidth: `${Math.max(180, W - 24)}px`,
      },
    };
  }, [activeItem, zoomedDisplayRect, viewportSize]);

  const mosaicBoxClass =
    activeCategory !== null
      ? 'mx-[6px] mt-[126px] mb-[6px] h-[calc(100dvh-132px)] w-[calc(100vw-12px)] min-[640px]:mt-[6px] min-[640px]:mb-[64px] min-[640px]:h-[calc(100dvh-70px)]'
      : 'mx-[6px] mt-[68px] mb-[6px] h-[calc(100dvh-74px)] w-[calc(100vw-12px)] min-[640px]:m-[6px] min-[640px]:h-[calc(100dvh-12px)]';

  const rowGap = 8;
  const cfAvailH = viewportSize.h > 0 ? Math.max(240, viewportSize.h - cfTopOffset) : 600;
  const rowH = Math.max(76, (cfAvailH - rowGap * 2) / 3);
  const rowHeaderH = viewportSize.w <= 640 ? 22 : 26;

  return (
    <main
      ref={hostRef}
      id="mosaic"
      aria-label="Interactive architectural portfolio mosaic"
      onClick={() => {
        if (performance.now() < suppressClickUntilRef.current) return;
        if (activeId !== null) onSelectTile(null);
      }}
      className={`relative overflow-hidden overscroll-x-none ${
        isStacked && activeId === null ? 'touch-none select-none' : ''
      } ${mosaicBoxClass}`}
    >
      {/* 3-Row Cover Flow headers & large vertically centered left/right arrows */}
      {isStacked && viewportSize.h > 0 && (
        <div
          aria-label="Project Cover Flow rows"
          className={`pointer-events-none absolute inset-0 z-[60] transition-opacity duration-200 ${
            activeId !== null ? 'opacity-10' : 'opacity-100'
          }`}
        >
          {coverFlowRows.map((row, rowIdx) => {
            const top = cfTopOffset + rowIdx * (rowH + rowGap);
            const focusIdx = Math.max(
              0,
              Math.min(Math.max(0, row.items.length - 1), rowDisplayIndices[rowIdx] ?? 0)
            );
            const arrowCenterTop = rowHeaderH + (rowH - rowHeaderH) / 2;
            return (
              <div
                key={`${rowIdx}-${row.title}`}
                style={{ top: `${top}px`, height: `${rowH}px` }}
                className="pointer-events-none absolute inset-x-0"
              >
                {/* Row label + count */}
                <div className="flex items-center gap-2 px-2.5 pt-0.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate text-[11px] font-medium tracking-[0.03em] text-white/85 uppercase sm:text-[12px]">
                    {row.title}
                  </span>
                  <span className="text-[10px] text-white/45 tabular-nums">
                    {row.items.length > 0 ? `${focusIdx + 1}/${row.items.length}` : '0'}
                  </span>
                </div>

                {/* Larger left & right arrows centered vertically to each Cover Flow */}
                {row.items.length > 1 && activeId === null && (
                  <>
                    <button
                      type="button"
                      data-coverflow-arrow="prev"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        stepRowFocus(rowIdx, -1);
                      }}
                      disabled={focusIdx <= 0}
                      aria-label={`Previous ${row.title} plate`}
                      style={{ top: `${arrowCenterTop}px` }}
                      className="pointer-events-auto absolute left-2 z-[65] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 shadow-[0_4px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all hover:scale-105 hover:bg-black/80 hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-20 sm:left-4 sm:h-14 sm:w-14"
                    >
                      <ChevronLeft className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      data-coverflow-arrow="next"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        stepRowFocus(rowIdx, 1);
                      }}
                      disabled={focusIdx >= row.items.length - 1}
                      aria-label={`Next ${row.title} plate`}
                      style={{ top: `${arrowCenterTop}px` }}
                      className="pointer-events-auto absolute right-2 z-[65] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 shadow-[0_4px_16px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-all hover:scale-105 hover:bg-black/80 hover:text-white active:scale-95 disabled:pointer-events-none disabled:opacity-20 sm:right-4 sm:h-14 sm:w-14"
                    >
                      <ChevronRight className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Translucent 3D extruded project logo shown when hovering project pill (P for Union Hall, T for Transylvania, F for Bristol): in front of darkened tiles (z-1) and behind highlighted project tiles (z-22) */}
      <ExtrudedProjectLogo
        svgSrc={activeProjectLogo?.svgSrc ?? ''}
        visible={activeProjectLogo !== null}
        accentColor={activeProjectLogo?.accentColor ?? '#2563eb'}
        className="z-[12]"
      />

      {portfolioItems.map((imgData) => {
        const cf = isStacked ? coverFlowMap.get(imgData.id) : undefined;
        const isFilteredOut = isStacked
          ? !cf || (cf.opacity <= 0.005 && activeId !== imgData.id)
          : activeCategory !== null && !rectMap.has(imgData.id);
        const isActive = activeId === imgData.id && rectMap.has(imgData.id);
        const isDimmed = activeId !== null && activeId !== imgData.id && rectMap.has(imgData.id);
        const showCategoryPill = !isStacked && activeCategory === null && activeId === null;
        const r = rectMap.get(imgData.id);
        const isSmallestTile = Boolean(r && (r.w < 78 || r.h < 54));
        const isNarrowMetaHidden = Boolean(r && r.w < 96);
        const isSmallTile = Boolean(r && (r.w < 110 || r.h < 68));
        const isShortTile = Boolean(r && r.h < 72);
        const activeProjectCat = hoveredProjectCategory ?? (isTouchFlat && hoveredId !== null ? portfolioItems.find(i => i.id === hoveredId)?.caption ?? null : null);
        const isProjectHighlighted =
          !isStacked &&
          !isFilteredOut &&
          activeCategory === null &&
          activeId === null &&
          (activeProjectCat !== null || (isTouchFlat && imgData.caption !== null));
        const isHoverBlurredOut =
          !isStacked &&
          !isFilteredOut &&
          activeCategory === null &&
          activeId === null &&
          hoveredProjectCategory !== null &&
          imgData.caption !== hoveredProjectCategory;
        const highlightedColor =
          isTouchFlat && imgData.caption
            ? getCategoryColor(imgData.caption, false).bg
            : isProjectHighlighted && activeProjectCat
              ? getCategoryColor(activeProjectCat, false).bg
              : null;

        return (
          <button
            key={`${imgData.id}-${imgData.code}`}
            type="button"
            ref={(el) => {
              if (el) buttonRefs.current.set(imgData.id, el);
              else buttonRefs.current.delete(imgData.id);
            }}
            tabIndex={isFilteredOut ? -1 : 0}
            aria-hidden={isFilteredOut}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !isFilteredOut) {
                setHoveredId(imgData.id);
              }
            }}
            onPointerLeave={() => {
              setHoveredId((cur) => (cur === imgData.id ? null : cur));
              setHoveredProjectCategory(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (performance.now() < suppressClickUntilRef.current) return;
              if (isStacked && cf && activeId === null) {
                const liveFocus = flowCurRef.current[cf.rowIdx] ?? cf.itemIdx;
                if (Math.round(liveFocus) !== cf.itemIdx) {
                  animateRowTo(cf.rowIdx, cf.itemIdx);
                  return;
                }
              } else if (isFilteredOut) {
                return;
              }
              const host = hostRef.current;
              const isPhone = Boolean(host) && host!.clientWidth < 620;
              if (isPhone && activeId !== null) {
                onSelectTile(null);
              } else {
                onSelectTile(isActive ? null : imgData.id);
              }
            }}
            aria-label={
              imgData.caption
                ? `${isActive ? 'Close' : 'Expand'} ${imgData.caption} — ${imgData.code}`
                : `${isActive ? 'Close' : 'Expand'} plate ${imgData.code} (${imgData.tier})`
            }
            aria-expanded={isActive}
            className={`tile absolute overflow-hidden rounded-[14px] border-0 p-0 ${
              activeId !== null ? 'shadow-none' : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]'
            } [contain:layout_paint] [will-change:transform,opacity] focus-visible:outline-2 focus-visible:outline-white ${
              isStacked && activeId === null ? '[touch-action:none]' : '[touch-action:manipulation]'
            } ${isActive ? 'bg-black opacity-100' : 'opacity-100'}`}
            style={{
              backgroundColor:
                (isDimmed && hoveredId !== imgData.id) || isHoverBlurredOut
                  ? '#050605'
                  : isActive
                    ? '#000000'
                    : imgData.color,
            }}
          >
            <ArchitecturalPlate
              item={imgData}
              isActive={isActive}
              isDimmed={isDimmed}
              isHovered={hoveredId === imgData.id}
              showCategoryPill={showCategoryPill}
              highlightedColor={highlightedColor}
              isHoverBlurredOut={isHoverBlurredOut}
              isSmallestTile={isSmallestTile}
              isNarrowMetaHidden={isNarrowMetaHidden}
              isSmallTile={isSmallTile}
              isShortTile={isShortTile}
              onToggleCategory={onToggleCategory}
              onHoverProjectButton={(cat) => {
                setHoveredProjectCategory(cat);
                if (cat && isTouchFlat) setHoveredId(imgData.id);
              }}
              isFlatRevealed={isTouchFlat}
              isParallaxEnabled={isParallaxEnabled && !isStacked}
            />
            <div
              ref={(el) => {
                if (el) sheenRefs.current.set(imgData.id, el);
                else sheenRefs.current.delete(imgData.id);
              }}
              className={`pointer-events-none absolute inset-0 z-40 rounded-[inherit] ${
                activeId !== null
                  ? 'shadow-none'
                  : isActive
                    ? 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]'
                    : 'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)]'
              }`}
            />
          </button>
        );
      })}

      {/* External zoomed name label + non-bold project title aligned with a corner outside the zoomed tile */}
      {activeItem && externalZoomLabel && (
        <div
          className={`pointer-events-none absolute z-[90] flex flex-col gap-1 ${
            externalZoomLabel.align === 'right' ? 'items-end text-right' : 'items-start text-left'
          } ${
            externalZoomLabel.pinnedInside
              ? 'rounded-[12px] bg-black/75 px-3 py-2 backdrop-blur-md'
              : ''
          }`}
          style={externalZoomLabel.style}
        >
          <span className="font-archivo-wide block leading-none tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] text-[clamp(24px,3.2vw,42px)]">
            {activeItem.code}
          </span>
          {activeItem.caption && (
            <span className="block text-[13px] font-normal leading-snug tracking-[0.01em] text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] sm:text-[14px]">
              {activeItem.caption}
            </span>
          )}
          {universityName && (
            <span className="block text-[11.5px] font-normal leading-snug tracking-[0.01em] text-white/70 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] sm:text-[12.5px]">
              {universityName}
            </span>
          )}
        </div>
      )}
    </main>
  );
}
