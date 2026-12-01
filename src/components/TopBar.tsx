import { Layers } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocalAssets } from '../context/LocalAssetsContext';
import { SOCIAL_LINKS } from '../data/cv';
import { type ReservedRect } from '../data/portfolio';

interface TopBarProps {
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onOpenCv: () => void;
  isStacked: boolean;
  onToggleStack: () => void;
  onShuffle: () => void;
  onResetZoom: () => void;
  isPhoneLandscape: boolean;
  heroTileHeight: number;
  reservedRect?: ReservedRect | null;
  isZoomed: boolean;
  isParallaxEnabled?: boolean;
}

export function TopBar({
  isMenuOpen,
  onToggleMenu,
  onOpenCv,
  isStacked,
  onToggleStack,
  onShuffle,
  onResetZoom,
  isPhoneLandscape,
  heroTileHeight,
  reservedRect = null,
  isZoomed,
  isParallaxEnabled = false,
}: TopBarProps) {
  const desktopHubRef = useRef<HTMLDivElement | null>(null);
  const { resolveAssetSrc, markServerAssetLoaded, hasLocalAssets } = useLocalAssets();
  const logoSrc = resolveAssetSrc('images/logo_gl.svg');
  const [logoImgFailed, setLogoImgFailed] = useState(false);
  const [isHubHovered, setIsHubHovered] = useState(false);
  const [isHubFocused, setIsHubFocused] = useState(false);
  const [isTouchOpen, setIsTouchOpen] = useState(false);
  const [viewportW, setViewportW] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const syncW = () => setViewportW(window.innerWidth);
    syncW();
    window.addEventListener('resize', syncW, { passive: true });
    return () => window.removeEventListener('resize', syncW);
  }, []);

  useEffect(() => {
    setLogoImgFailed(false);
  }, [logoSrc]);

  useEffect(() => {
    if (isZoomed) {
      setIsHubHovered(false);
      setIsHubFocused(false);
      setIsTouchOpen(false);
    }
  }, [isZoomed]);

  useEffect(() => {
    if (!isTouchOpen) return;
    const onPointerDownOutside = (e: PointerEvent) => {
      if (desktopHubRef.current && !desktopHubRef.current.contains(e.target as Node)) {
        setIsTouchOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDownOutside);
    return () => window.removeEventListener('pointerdown', onPointerDownOutside);
  }, [isTouchOpen]);

  if (isPhoneLandscape) {
    return null;
  }

  const hubSize = reservedRect
    ? Math.max(120, Math.round(reservedRect.h))
    : Math.max(120, Math.round(heroTileHeight));
  const collapsedW = Math.min(680, Math.max(360, viewportW - 12));
  const tileW = isStacked ? collapsedW : reservedRect ? reservedRect.w : hubSize;
  const tileH = isStacked ? 56 : reservedRect ? reservedRect.h : hubSize;
  const navLeft = !isStacked && reservedRect ? 6 + reservedRect.x : Math.round((viewportW - tileW) / 2);
  const navTop = !isStacked && reservedRect ? 6 + reservedRect.y : 6;
  const isHubOpen = isHubHovered || isHubFocused || isTouchOpen;
  const idleLogoH = isStacked ? 26 : Math.max(22, Math.min(54, Math.round(hubSize * 0.21)));
  const iconSizePx = isStacked ? 16 : Math.max(13, Math.min(22, Math.round(hubSize * 0.088)));
  const microLabelPx = isStacked ? 8.5 : Math.max(7.5, Math.min(10.5, Number((hubSize * 0.043).toFixed(1))));
  const nameFontPx = isStacked ? 16 : Math.max(9.5, Math.min(18, Math.round(hubSize * 0.062)));

  const renderLogoMark = (heightStyle?: number, className = 'h-[28px]') =>
    !logoImgFailed ? (
      <img
        src={logoSrc}
        alt="Loránd Gönczöl Monogram"
        onLoad={() => {
          if (!hasLocalAssets) markServerAssetLoaded();
        }}
        onError={() => setLogoImgFailed(true)}
        style={heightStyle ? { height: `${heightStyle}px` } : undefined}
        className={`pointer-events-none block w-auto object-contain ${heightStyle ? '' : className}`}
      />
    ) : (
      <svg
        viewBox="0 0 64 28"
        style={heightStyle ? { height: `${Math.round(heightStyle * 0.92)}px` } : undefined}
        className={`pointer-events-none block w-auto text-[#f4f4f2] ${heightStyle ? '' : 'h-[26px]'}`}
        fill="none"
        aria-label="LG Monogram"
      >
        <path
          d="M22 4H10C6.686 4 4 6.686 4 10V18C4 21.314 6.686 24 10 24H20C22.209 24 24 22.209 24 20V14H14"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        <path
          d="M36 4V24H58"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        <circle cx="56" cy="6" r="1.8" fill="currentColor" opacity="0.85" />
      </svg>
    );

  const innerTileBase =
    'nav-tile flex flex-col items-center justify-center gap-0.5 rounded-[8px] px-1 text-[#f4f4f2] transition-[background-color,box-shadow,transform,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-white';

  return (
    <>
      {/* Mobile Portrait Top Bar (< 640px) */}
      <header
        id="top-bar"
        className="fixed top-[6px] right-[6px] left-[6px] z-[80] flex h-[56px] gap-[6px] min-[640px]:hidden"
      >
        <div
          onClick={onResetZoom}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onResetZoom();
            }
          }}
          aria-label="Loránd Gönczöl Home"
          className="nav-tile nav-logo relative flex flex-1 items-center justify-start overflow-hidden rounded-[14px] bg-black px-[14px] text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] transition-colors duration-200 hover:bg-[#0b0d0b] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)] focus-visible:outline-2 focus-visible:outline-white"
        >
          {/* Delicate liquid glass ambient glow */}
          <div
            className={`pointer-events-none absolute inset-0 rounded-[inherit] ${
              isParallaxEnabled ? 'parallax-glass-glow' : ''
            }`}
            style={{
              background:
                'radial-gradient(circle at 18% 50%, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.012) 45%, transparent 72%)',
            }}
          />

          {isMenuOpen ? (
            <span className="font-archivo-wide relative z-30 inline-block whitespace-nowrap text-[18px] leading-none tracking-[-0.02em] text-[#f4f4f2]">
              LORÁND GÖNCZÖL
            </span>
          ) : (
            <div
              className={`relative z-30 flex items-center justify-start opacity-90 ${
                isParallaxEnabled ? 'parallax-logo-mark' : ''
              }`}
              style={{
                filter:
                  'brightness(0) invert(1) drop-shadow(0 0 5px rgba(255,255,255,0.24)) drop-shadow(0 1px 1.5px rgba(255,255,255,0.14))',
              }}
            >
              {renderLogoMark()}
            </div>
          )}

          {/* Subtle liquid glass surface sheen */}
          <div
            className="pointer-events-none absolute inset-0 z-35 rounded-[inherit]"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 48%, rgba(255,255,255,0.025) 100%)',
            }}
          />
        </div>

        <button
          type="button"
          onClick={onToggleMenu}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          className="nav-tile relative z-[80] flex h-[56px] w-[56px] flex-none items-center justify-center rounded-[14px] bg-black text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] transition-colors duration-200 hover:bg-[#141614]"
        >
          <div className="relative h-[18px] w-[18px]">
            <span
              className={`absolute left-0 h-[1.6px] w-[18px] rounded-[2px] bg-[#f4f4f2] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMenuOpen ? 'top-[8.2px] rotate-45' : 'top-[5px]'
              }`}
            />
            <span
              className={`absolute left-0 h-[1.6px] w-[18px] rounded-[2px] bg-[#f4f4f2] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMenuOpen ? 'top-[8.2px] -rotate-45' : 'top-[12px]'
              }`}
            />
          </div>
        </button>
      </header>

      {/* Full-Site Centered Top Square Hub Tile (iPads, landscape/desktop mobile, laptops & desktops >= 640px) */}
      <nav
        ref={desktopHubRef}
        aria-label="Portfolio navigation"
        onMouseEnter={() => {
          if (!isZoomed) setIsHubHovered(true);
        }}
        onMouseLeave={() => {
          setIsHubHovered(false);
          setIsTouchOpen(false);
        }}
        onFocusCapture={() => {
          if (!isZoomed) setIsHubFocused(true);
        }}
        onBlurCapture={(e) => {
          if (!desktopHubRef.current?.contains(e.relatedTarget as Node | null)) {
            setIsHubFocused(false);
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' && !isHubOpen) {
            e.preventDefault();
            setIsTouchOpen(true);
          }
        }}
        style={{
          left: `${navLeft}px`,
          top: `${navTop}px`,
          width: `${tileW}px`,
          height: `${tileH}px`,
        }}
        className={`nav-tile fixed z-[80] hidden overflow-hidden rounded-[14px] select-none transition-[left,top,width,height,transform,opacity,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] min-[640px]:block ${
          isParallaxEnabled ? 'parallax-hub-box' : ''
        } ${
          isZoomed
            ? 'pointer-events-none scale-95 opacity-0'
            : isHubOpen
              ? 'bg-[#060706]/95 opacity-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.34),0_18px_44px_rgba(0,0,0,0.68)] backdrop-blur-md'
              : 'bg-black opacity-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),0_12px_32px_rgba(0,0,0,0.48)]'
        }`}
      >
        {/* Idle state: Black tile with white border like other tiles, subtle glowing white Liquid Glass logo */}
        <div
          aria-hidden={isHubOpen}
          className={`absolute inset-0 flex items-center justify-center overflow-hidden transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.36,1)] ${
            isHubOpen ? 'pointer-events-none scale-95 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Delicate liquid glass ambient glow */}
          <div
            className={`pointer-events-none absolute inset-0 rounded-[inherit] ${
              isParallaxEnabled ? 'parallax-glass-glow' : ''
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.015) 44%, transparent 70%)',
            }}
          />
          {/* Frosted white liquid glass logo mark using the logo from folder */}
          <div
            className={`relative z-30 flex items-center justify-center opacity-90 transition-transform duration-200 ${
              isParallaxEnabled && !isHubOpen ? 'parallax-logo-mark' : ''
            }`}
            style={{
              filter:
                'brightness(0) invert(1) drop-shadow(0 0 6px rgba(255,255,255,0.26)) drop-shadow(0 1px 1.5px rgba(255,255,255,0.16))',
            }}
          >
            {renderLogoMark(Math.round(idleLogoH * 1.34))}
          </div>
          {/* Subtle liquid glass surface sheen */}
          <div
            className="pointer-events-none absolute inset-0 z-35 rounded-[inherit]"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 48%, rgba(255,255,255,0.025) 100%)',
            }}
          />
        </div>

        {/* Hovered state: 3x3 grid in Mosaic mode, collapsed to 1 row when Cover Flow is open */}
        <div
          className={`relative z-30 grid h-full w-full gap-[5px] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.36,1)] ${
            isStacked
              ? 'grid-cols-[repeat(6,48px)_1fr] grid-rows-1 p-[5px]'
              : 'grid-cols-3 grid-rows-3 p-[6px]'
          } ${
            isHubOpen ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-[0.96] opacity-0'
          }`}
        >
          {/* Tile 1: CV */}
          <button
            type="button"
            onClick={() => {
              setIsTouchOpen(false);
              onOpenCv();
            }}
            aria-label="Open Curriculum Vitae"
            title="Curriculum Vitae"
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] active:scale-[0.97]`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="4" y="2" width="16" height="20" rx="3" />
              <line x1="8" y1="7" x2="13" y2="7" />
              <line x1="8" y1="12" x2="16" y2="12" />
              <line x1="8" y1="17" x2="16" y2="17" />
            </svg>
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              CV
            </span>
          </button>

          {/* Tile 2: Stack / Cover Flow */}
          <button
            type="button"
            onClick={() => {
              setIsTouchOpen(false);
              onToggleStack();
            }}
            aria-label={isStacked ? 'Return to mosaic grid' : 'Stack projects in Cover Flow'}
            aria-pressed={isStacked}
            title={isStacked ? 'Back to grid' : 'Stack by project'}
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} active:scale-[0.97] ${
              isStacked
                ? 'bg-[#222622] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.62)]'
                : 'bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)]'
            }`}
          >
            <Layers
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              strokeWidth={1.85}
            />
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              Stack
            </span>
          </button>

          {/* Tile 3: Shuffle */}
          <button
            type="button"
            onClick={() => {
              setIsTouchOpen(false);
              onShuffle();
            }}
            aria-label="Randomise layout"
            title="Randomise layout"
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] active:scale-[0.97]`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              className="fill-current"
            >
              <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
            </svg>
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              Shuffle
            </span>
          </button>

          {/* Tile 4: Instagram */}
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsTouchOpen(false)}
            aria-label="Instagram"
            title="Instagram"
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] active:scale-[0.97]`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              className="fill-current"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              Instagram
            </span>
          </a>

          {/* Tile 5: LinkedIn */}
          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsTouchOpen(false)}
            aria-label="LinkedIn"
            title="LinkedIn"
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] active:scale-[0.97]`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              className="fill-current"
            >
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              LinkedIn
            </span>
          </a>

          {/* Tile 6: Behance */}
          <a
            href={SOCIAL_LINKS.behance}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsTouchOpen(false)}
            aria-label="Behance"
            title="Behance"
            tabIndex={isHubOpen ? 0 : -1}
            className={`${innerTileBase} bg-[#101210] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] active:scale-[0.97]`}
          >
            <svg
              viewBox="0 0 24 24"
              style={{ width: `${iconSizePx}px`, height: `${iconSizePx}px` }}
              className="fill-current"
            >
              <path d="M22 7h-7v-2h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
            </svg>
            <span
              style={{ fontSize: `${microLabelPx}px` }}
              className="max-w-full truncate font-medium leading-none tracking-[0.01em] text-white/75"
            >
              Behance
            </span>
          </a>

          {/* Name tile: spans bottom row (3 cols) in Mosaic mode, or tail of 1 row in Cover Flow */}
          <button
            type="button"
            onClick={() => {
              setIsTouchOpen(false);
              onResetZoom();
            }}
            aria-label="Loránd Gönczöl — Return to full portfolio grid"
            title="Return to full portfolio grid"
            tabIndex={isHubOpen ? 0 : -1}
            className={`nav-tile flex items-center justify-center rounded-[8px] bg-[#101210] px-2 text-[#f4f4f2] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16)] transition-[background-color,box-shadow,transform] duration-150 hover:bg-[#1c1f1c] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.46)] focus-visible:outline-2 focus-visible:outline-white active:scale-[0.985] ${
              isStacked ? 'col-span-1 px-3' : 'col-span-3'
            }`}
          >
            <span
              style={{ fontSize: `${nameFontPx}px` }}
              className="font-archivo-wide inline-block max-w-full truncate whitespace-nowrap leading-none tracking-[-0.02em]"
            >
              LORÁND GÖNCZÖL
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}

