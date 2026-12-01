export type TileTier = 'hero' | 'x' | 'l' | 'm' | 's';

export interface PortfolioImage {
  id: number;
  src: string;
  thumbSrc?: string;
  alt: string;
  code: string;
  w: number;
  h: number;
  ratio: number;
  tier: TileTier;
  color: string;
  isLight?: boolean;
  caption: string | null;
}

export interface GridPlacement extends PortfolioImage {
  weight: number;
  c: number;
  r: number;
  isSquare: boolean;
  isTall: boolean;
  gx: number;
  gy: number;
  baseArea: number;
}

export interface ReservedRectGrid {
  gx: number;
  gy: number;
  c: number;
  r: number;
}

export interface GridModel {
  cols: number;
  rows: number;
  placed: GridPlacement[];
  reserved: ReservedRectGrid | null;
}

export interface TileRect {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ReservedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutResult {
  rects: TileRect[];
  reservedRect: ReservedRect | null;
  heroHeight: number | null;
}

export const GAP = 6;

export const SECOND_LETTER_CAPTIONS: Record<string, string> = {
  P: 'United States of Europe State of Union Hall',
  T: 'Brasov IC High-Speed Railway Station in Transylvania',
  B: 'BS1 Bristol, District Life Support Centre',
  F: 'BS1 Bristol, District Life Support Centre',
};

export interface CategoryStyle {
  bg: string;
  border: string;
  text: string;
}

const CATEGORY_COLOR_MAP: Record<string, { dark: CategoryStyle; light: CategoryStyle }> = {
  'United States of Europe State of Union Hall': {
    dark: { bg: '#2563eb', border: 'rgba(147, 197, 253, 0.78)', text: '#ffffff' },
    light: { bg: '#bfdbfe', border: 'rgba(37, 99, 235, 0.65)', text: '#090a09' },
  },
  'Brasov IC High-Speed Railway Station in Transylvania': {
    dark: { bg: '#059669', border: 'rgba(110, 231, 183, 0.78)', text: '#ffffff' },
    light: { bg: '#a7f3d0', border: 'rgba(5, 150, 105, 0.65)', text: '#090a09' },
  },
  'BS1 Bristol, District Life Support Centre': {
    dark: { bg: '#d97706', border: 'rgba(253, 224, 71, 0.78)', text: '#ffffff' },
    light: { bg: '#fde68a', border: 'rgba(217, 119, 6, 0.65)', text: '#090a09' },
  },
};

const EXTRA_CATEGORY_PALETTE: Array<{ dark: CategoryStyle; light: CategoryStyle }> = [
  {
    dark: { bg: '#e11d48', border: 'rgba(253, 164, 175, 0.78)', text: '#ffffff' },
    light: { bg: '#fecdd3', border: 'rgba(225, 29, 72, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#7c3aed', border: 'rgba(196, 181, 253, 0.78)', text: '#ffffff' },
    light: { bg: '#ddd6fe', border: 'rgba(124, 58, 237, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#0d9488', border: 'rgba(94, 234, 212, 0.78)', text: '#ffffff' },
    light: { bg: '#99f6e4', border: 'rgba(13, 148, 136, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#ea580c', border: 'rgba(253, 186, 116, 0.78)', text: '#ffffff' },
    light: { bg: '#fed7aa', border: 'rgba(234, 88, 12, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#4f46e5', border: 'rgba(165, 180, 252, 0.78)', text: '#ffffff' },
    light: { bg: '#c7d2fe', border: 'rgba(79, 70, 229, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#0891b2', border: 'rgba(103, 232, 249, 0.78)', text: '#ffffff' },
    light: { bg: '#a5f3fc', border: 'rgba(8, 145, 178, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#c026d3', border: 'rgba(240, 171, 252, 0.78)', text: '#ffffff' },
    light: { bg: '#f5d0fe', border: 'rgba(192, 38, 211, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#4d7c0f', border: 'rgba(190, 242, 100, 0.78)', text: '#ffffff' },
    light: { bg: '#d9f99d', border: 'rgba(77, 124, 15, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#0284c7', border: 'rgba(125, 211, 252, 0.78)', text: '#ffffff' },
    light: { bg: '#bae6fd', border: 'rgba(2, 132, 199, 0.65)', text: '#090a09' },
  },
  {
    dark: { bg: '#be123c', border: 'rgba(251, 113, 133, 0.78)', text: '#ffffff' },
    light: { bg: '#fecdd3', border: 'rgba(190, 18, 60, 0.65)', text: '#090a09' },
  },
];

export function isLightRgb(rgb: string): boolean {
  const m = rgb.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (!m) return false;
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 >= 0.86;
}

export function getCategoryColor(category: string, isLight = false): CategoryStyle {
  const pair = CATEGORY_COLOR_MAP[category];
  if (pair) {
    return isLight ? pair.light : pair.dark;
  }
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  }
  const entry = EXTRA_CATEGORY_PALETTE[hash % EXTRA_CATEGORY_PALETTE.length];
  return isLight ? entry.light : entry.dark;
}

export function getShortCategoryLabel(category: string): string {
  if (category.includes('State of Union Hall')) return 'State of Union Hall';
  if (category.includes('Brasov IC High-Speed')) return 'Brasov Station';
  if (category.includes('BS1 Bristol')) return 'BS1 Bristol';
  return category;
}

export function getUniversityName(category: string | null): string | null {
  if (!category) return null;
  if (category.includes('State of Union Hall') || category.includes('Brasov')) {
    return 'Bartlett School of Architecture, UCL';
  }
  if (category.includes('BS1 Bristol')) {
    return 'University of the West of England, Bristol';
  }
  return null;
}

export function getBaseName(filename: string): string {
  const clean = filename.split('?')[0].split('#')[0];
  const base = clean.split('/').pop() ?? clean;
  return base.replace(/\.[^.]+$/, '').trim();
}

export function isTileFilename(filename: string): boolean {
  const clean = filename.split('?')[0].split('#')[0].trim().toLowerCase();
  if (/\.svg$/i.test(clean)) return false;
  const code = getBaseName(filename);
  if (!code) return false;
  if (/logo|favicon|icon|monogram|brand|avatar|emblem|watermark|wordmark|signet/i.test(code)) {
    return false;
  }
  if (/^(?:g[_-]?l|l[_-]?g)(?:[_-][a-z]+)*$/i.test(code)) {
    return false;
  }
  return /^[A-Za-z]/.test(code);
}

export function parseTileMetadata(filename: string): {
  code: string;
  tier: TileTier;
  caption: string | null;
} {
  const code = getBaseName(filename);
  const first = code.charAt(0).toUpperCase();

  let tier: TileTier = 'm';
  if (first === 'H') tier = 'hero';
  else if (first === 'X') tier = 'x';
  else if (first === 'L') tier = 'l';
  else if (first === 'M') tier = 'm';
  else if (first === 'S') tier = 's';

  let caption: string | null = null;
  if (code.length >= 2 && /[A-Za-z]/.test(code.charAt(1))) {
    const second = code.charAt(1).toUpperCase();
    caption = SECOND_LETTER_CAPTIONS[second] ?? second;
  }

  return { code, tier, caption };
}

interface RawImageEntry {
  src: string;
  alt: string;
  w: number;
  h: number;
  ratio: number;
  tier: TileTier;
  color: string;
}

const RAW_IMAGES: RawImageEntry[] = [
  { src: 'images/H37.jpg', alt: 'H37.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'hero', color: 'rgb(61, 47, 59)' },
  { src: 'images/H48.jpg', alt: 'H48.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'hero', color: 'rgb(70, 70, 89)' },
  { src: 'images/H61.jpg', alt: 'H61.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'hero', color: 'rgb(93, 99, 120)' },
  { src: 'images/L149.jpg', alt: 'L149.jpg', w: 2000, h: 1360, ratio: 1.47059, tier: 'l', color: 'rgb(113, 91, 63)' },
  { src: 'images/L150.jpg', alt: 'L150.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'l', color: 'rgb(107, 92, 73)' },
  { src: 'images/L163.jpg', alt: 'L163.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'l', color: 'rgb(43, 37, 61)' },
  { src: 'images/L177.jpg', alt: 'L177.jpg', w: 2000, h: 714, ratio: 2.80112, tier: 'l', color: 'rgb(79, 63, 61)' },
  { src: 'images/L200.jpg', alt: 'L200.jpg', w: 1600, h: 2000, ratio: 0.8, tier: 'l', color: 'rgb(61, 35, 44)' },
  { src: 'images/L204.jpg', alt: 'L204.jpg', w: 1200, h: 2000, ratio: 0.6, tier: 'l', color: 'rgb(110, 60, 18)' },
  { src: 'images/L5.jpg', alt: 'L5.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'l', color: 'rgb(61, 43, 42)' },
  { src: 'images/M148.jpg', alt: 'M148.jpg', w: 2000, h: 957, ratio: 2.08986, tier: 'm', color: 'rgb(61, 53, 39)' },
  { src: 'images/M151.jpg', alt: 'M151.jpg', w: 2000, h: 1300, ratio: 1.53846, tier: 'm', color: 'rgb(61, 47, 54)' },
  { src: 'images/M161.jpg', alt: 'M161.jpg', w: 2000, h: 666, ratio: 3.003, tier: 'm', color: 'rgb(68, 65, 83)' },
  { src: 'images/M162.jpg', alt: 'M162.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 'm', color: 'rgb(118, 92, 112)' },
  { src: 'images/M172.jpg', alt: 'M172.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 'm', color: 'rgb(123, 110, 96)' },
  { src: 'images/M178.jpg', alt: 'M178.jpg', w: 2000, h: 1166, ratio: 1.71527, tier: 'm', color: 'rgb(93, 76, 98)' },
  { src: 'images/M187.jpg', alt: 'M187.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 'm', color: 'rgb(64, 45, 60)' },
  { src: 'images/M197.jpg', alt: 'M197.jpg', w: 1516, h: 2000, ratio: 0.758, tier: 'm', color: 'rgb(79, 85, 64)' },
  { src: 'images/M198.jpg', alt: 'M198.jpg', w: 1900, h: 2000, ratio: 0.95, tier: 'm', color: 'rgb(82, 97, 76)' },
  { src: 'images/M199.jpg', alt: 'M199.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(61, 27, 49)' },
  { src: 'images/M201.jpg', alt: 'M201.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(96, 69, 43)' },
  { src: 'images/M207.jpg', alt: 'M207.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(162, 138, 126)' },
  { src: 'images/M208.jpg', alt: 'M208.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(136, 88, 62)' },
  { src: 'images/M227.jpg', alt: 'M227.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(61, 41, 26)' },
  { src: 'images/M228.jpg', alt: 'M228.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(65, 28, 29)' },
  { src: 'images/M230.jpg', alt: 'M230.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 'm', color: 'rgb(130, 101, 113)' },
  { src: 'images/M231.jpg', alt: 'M231.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 'm', color: 'rgb(61, 36, 18)' },
  { src: 'images/M234.jpg', alt: 'M234.jpg', w: 2000, h: 1069, ratio: 1.87091, tier: 'm', color: 'rgb(113, 99, 128)' },
  { src: 'images/M51.jpg', alt: 'M51.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(67, 52, 56)' },
  { src: 'images/M63.jpg', alt: 'M63.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(124, 124, 159)' },
  { src: 'images/M64.jpg', alt: 'M64.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(94, 83, 106)' },
  { src: 'images/M66.jpg', alt: 'M66.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(107, 93, 73)' },
  { src: 'images/M7.jpg', alt: 'M7.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(65, 51, 52)' },
  { src: 'images/M73.jpg', alt: 'M73.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 'm', color: 'rgb(131, 113, 102)' },
  { src: 'images/S183.jpg', alt: 'S183.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(127, 127, 163)' },
  { src: 'images/S188.jpg', alt: 'S188.jpg', w: 2000, h: 1715, ratio: 1.16618, tier: 's', color: 'rgb(97, 79, 76)' },
  { src: 'images/S189.jpg', alt: 'S189.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(164, 144, 128)' },
  { src: 'images/S193.jpg', alt: 'S193.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(165, 140, 129)' },
  { src: 'images/S194.jpg', alt: 'S194.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(61, 41, 26)' },
  { src: 'images/S195.jpg', alt: 'S195.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(164, 146, 128)' },
  { src: 'images/S196.jpg', alt: 'S196.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(176, 160, 137)' },
  { src: 'images/S202.jpg', alt: 'S202.jpg', w: 1200, h: 2000, ratio: 0.6, tier: 's', color: 'rgb(95, 83, 67)' },
  { src: 'images/S203.jpg', alt: 'S203.jpg', w: 1200, h: 2000, ratio: 0.6, tier: 's', color: 'rgb(86, 39, 7)' },
  { src: 'images/S205.jpg', alt: 'S205.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(102, 40, 1)' },
  { src: 'images/S206.jpg', alt: 'S206.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 's', color: 'rgb(144, 127, 112)' },
  { src: 'images/S210.jpg', alt: 'S210.jpg', w: 2000, h: 1623, ratio: 1.23229, tier: 's', color: 'rgb(106, 136, 136)' },
  { src: 'images/S211.jpg', alt: 'S211.jpg', w: 2000, h: 1453, ratio: 1.37646, tier: 's', color: 'rgb(147, 165, 129)' },
  { src: 'images/S212.jpg', alt: 'S212.jpg', w: 2000, h: 1500, ratio: 1.33333, tier: 's', color: 'rgb(157, 122, 122)' },
  { src: 'images/S213.jpg', alt: 'S213.jpg', w: 2000, h: 1714, ratio: 1.16686, tier: 's', color: 'rgb(113, 82, 109)' },
  { src: 'images/S214.jpg', alt: 'S214.jpg', w: 2000, h: 1333, ratio: 1.50038, tier: 's', color: 'rgb(133, 125, 103)' },
  { src: 'images/S215.jpg', alt: 'S215.jpg', w: 2000, h: 1333, ratio: 1.50038, tier: 's', color: 'rgb(153, 119, 140)' },
  { src: 'images/S219.jpg', alt: 'S219.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(159, 159, 124)' },
  { src: 'images/S220.jpg', alt: 'S220.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(136, 159, 124)' },
  { src: 'images/S221.jpg', alt: 'S221.jpg', w: 2000, h: 1334, ratio: 1.49925, tier: 's', color: 'rgb(123, 96, 111)' },
  { src: 'images/S222.jpg', alt: 'S222.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(55, 61, 42)' },
  { src: 'images/S223.jpg', alt: 'S223.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(175, 156, 137)' },
  { src: 'images/S224.jpg', alt: 'S224.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(175, 161, 137)' },
  { src: 'images/S225.jpg', alt: 'S225.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(147, 119, 96)' },
  { src: 'images/S229.jpg', alt: 'S229.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(125, 103, 98)' },
  { src: 'images/S232.jpg', alt: 'S232.jpg', w: 2000, h: 699, ratio: 2.86123, tier: 's', color: 'rgb(94, 73, 76)' },
  { src: 'images/S233.jpg', alt: 'S233.jpg', w: 2000, h: 1896, ratio: 1.05485, tier: 's', color: 'rgb(72, 60, 77)' },
  { src: 'images/S236.jpg', alt: 'S236.jpg', w: 2000, h: 2000, ratio: 1.0, tier: 's', color: 'rgb(119, 96, 82)' },
  { src: 'images/S237.jpg', alt: 'S237.jpg', w: 1999, h: 2000, ratio: 0.9995, tier: 's', color: 'rgb(143, 130, 111)' },
  { src: 'images/S238.jpg', alt: 'S238.jpg', w: 2000, h: 1125, ratio: 1.77778, tier: 's', color: 'rgb(61, 70, 87)' },
  { src: 'images/S36.jpg', alt: 'S36.jpg', w: 2000, h: 1000, ratio: 2.0, tier: 's', color: 'rgb(87, 48, 19)' },
  { src: 'images/X155.jpg', alt: 'X155.jpg', w: 2000, h: 1227, ratio: 1.62999, tier: 'x', color: 'rgb(46, 49, 61)' },
  { src: 'images/X174.jpg', alt: 'X174.jpg', w: 2000, h: 625, ratio: 3.2, tier: 'x', color: 'rgb(65, 71, 85)' },
  { src: 'images/X184.jpg', alt: 'X184.jpg', w: 2000, h: 500, ratio: 4.0, tier: 'x', color: 'rgb(70, 78, 106)' },
];

export const PORTFOLIO_IMAGES: PortfolioImage[] = RAW_IMAGES.map((img, id) => {
  const { code, tier, caption } = parseTileMetadata(img.alt);
  return {
    ...img,
    id,
    code,
    tier,
    isLight: isLightRgb(img.color),
    caption,
  };
});

const TIER_WEIGHT: Record<TileTier, number> = {
  hero: 19.5,
  x: 11.5,
  l: 2.8,
  m: 1.25,
  s: 0.56,
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleList<T>(arr: T[], rand: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

export function buildGridModel(
  items: PortfolioImage[],
  W: number,
  H: number,
  layoutSeed: number,
  reserveTopCenterSquare = false,
  targetSquarePx?: number
): GridModel {
  if (items.length === 0) {
    return { cols: 1, rows: 1, placed: [], reserved: null };
  }

  const minDim = Math.min(W, H);
  const weightPower = minDim < 500 ? 0.55 : minDim < 750 ? 0.8 : 1.0;
  const weighted = items.map((img) => {
    const baseW = TIER_WEIGHT[img.tier] ?? 1.0;
    return {
      ...img,
      weight: weightPower === 1.0 ? baseW : Math.pow(baseW, weightPower),
    };
  });
  const totalWeight = weighted.reduce((s, it) => s + it.weight, 0);
  const screenRatio = W / Math.max(1, H);
  const density = minDim < 500 ? 8.5 : minDim < 900 ? 15 : 20;
  const shouldReserve = reserveTopCenterSquare && W >= 620 && items.length >= 4;

  const heroItems = weighted.filter((t) => t.tier === 'hero');
  const heroRatio = heroItems.length > 0 ? heroItems[0].ratio : 2.0;
  const reservedWeight = shouldReserve ? TIER_WEIGHT.hero / Math.max(1.2, heroRatio) : 0;

  const minNeededCells = Math.ceil((weighted.length + (shouldReserve ? 4 : 0)) * 5.2);
  const targetCells = Math.max((weighted.length + (shouldReserve ? 2 : 0)) * density, minNeededCells, 220);
  // Keep average track size >= ~22px on narrow or short screens so 2-track tiles stay chunky
  const maxColsForWidth = Math.max(10, Math.floor((W + GAP) / 26));
  const maxRowsForHeight = Math.max(10, Math.floor((H + GAP) / 24));
  const rawRows = Math.max(10, Math.round(Math.sqrt(targetCells / screenRatio)));
  const rawCols = Math.max(8, Math.round(rawRows * screenRatio));
  const cols = Math.min(rawCols, maxColsForWidth);
  const rows = Math.max(Math.min(rawRows, maxRowsForHeight), Math.ceil(minNeededCells / cols));

  const cellW = (W - GAP * (cols - 1)) / cols;
  const cellH = (H - GAP * (rows - 1)) / rows;
  const cellRatio = cellW / Math.max(1, cellH);
  let unitsPerWeight = (cols * rows) / Math.max(0.1, totalWeight + reservedWeight);

  // Track owner index (-1 = empty, -2 = reserved title tile, >=0 = placed index)
  const owner: number[][] = Array.from({ length: rows }, () => Array(cols).fill(-1));

  let reserved: ReservedRectGrid | null = null;
  let reservedCells = 0;
  if (shouldReserve) {
    const estHeroAreaPx = TIER_WEIGHT.hero * unitsPerWeight * cellW * cellH;
    const estHeroH = Math.sqrt(estHeroAreaPx / Math.max(1.0, heroRatio));
    const minSquareFloor = H < 520 ? 124 : 148;
    const desiredSquare = Math.max(
      minSquareFloor,
      Math.min(Math.min(W * 0.36, H * 0.44), targetSquarePx ?? estHeroH)
    );
    const holeCols = Math.max(2, Math.min(cols - 4, Math.round((desiredSquare + GAP) / (cellW + GAP))));
    const holeRows = Math.max(2, Math.min(rows - 4, Math.round((desiredSquare + GAP) / (cellH + GAP))));
    const holeGx = Math.max(2, Math.floor((cols - holeCols) / 2));
    if (holeGx + holeCols <= cols - 2) {
      for (let y = 0; y < holeRows; y++) {
        for (let x = holeGx; x < holeGx + holeCols; x++) {
          owner[y][x] = -2;
        }
      }
      reserved = { gx: holeGx, gy: 0, c: holeCols, r: holeRows };
      reservedCells = holeCols * holeRows;
    }
  }

  // Reconcile cell budget strictly against actual non-reserved grid area so tiles don't get starved into narrow slivers
  unitsPerWeight = Math.max(1, cols * rows - reservedCells) / Math.max(0.1, totalWeight);

  // Measure common hero dimensions: match reserved top-center square height when present so Phase A needs minimal track distortion
  const weightedHero = heroItems[0]?.weight ?? TIER_WEIGHT.hero;
  const heroAreaCells = reserved
    ? Math.max(14, (reserved.r * (cellH + GAP) - GAP) * ((reserved.r * (cellH + GAP) - GAP) * heroRatio) / Math.max(1, cellW * cellH))
    : Math.max(14, weightedHero * unitsPerWeight);
  const targetHeroRowCount = reserved
    ? Math.max(3, Math.min(rows - 4, reserved.r))
    : Math.max(3, Math.min(rows - 4, Math.round(Math.sqrt(heroAreaCells / Math.max(0.5, heroRatio / cellRatio)))));
  const heroC = reserved
    ? Math.max(5, Math.min(cols - 6, Math.round((targetHeroRowCount * cellH * heroRatio) / Math.max(1, cellW))))
    : Math.max(5, Math.min(cols - 4, Math.round(Math.sqrt(heroAreaCells * (heroRatio / cellRatio)))));
  const heroR = reserved
    ? targetHeroRowCount
    : Math.max(3, Math.min(rows - 4, Math.round((heroC * cellRatio) / heroRatio)));

  const minC = cols >= 10 ? 2 : 1;
  const minR = rows >= 8 ? 2 : 1;

  const tiles = weighted.map((it) => {
    if (it.tier === 'hero') {
      return {
        ...it,
        c: heroC,
        r: heroR,
        isSquare: false,
        isTall: false,
      };
    }

    const areaCells = Math.max(minC * minR, it.weight * unitsPerWeight);
    const isSquare = it.ratio >= 0.85 && it.ratio <= 1.18;
    const isTall = it.ratio < 0.85;

    let c: number;
    let r: number;

    if (it.tier === 'x') {
      // X tiles: large, close to Hero
      const gridRatio = (isSquare ? 1.0 : it.ratio) / cellRatio;
      c = Math.max(4, Math.min(cols - 2, Math.round(Math.sqrt(areaCells * gridRatio))));
      r = Math.max(2, Math.min(rows - 2, Math.round(areaCells / Math.max(1, c))));
    } else if (isSquare) {
      // Find (c, r) such that (c * cellW) / (r * cellH) is closest to 1.0 (square), avoiding narrow slivers
      let bestC = minC;
      let bestR = minR;
      let bestDiff = Infinity;
      for (let testR = minR; testR <= Math.min(rows - 1, 6); testR++) {
        const testC = Math.max(minC, Math.min(cols - 1, Math.round(testR * (cellH / cellW))));
        const ratioErr = Math.abs((testC * cellW) / (testR * cellH) - 1.0);
        const areaErr = Math.abs(testC * testR - areaCells) / Math.max(1, areaCells);
        const score = ratioErr * 2.5 + areaErr * 0.55;
        if (score < bestDiff) {
          bestDiff = score;
          bestC = testC;
          bestR = testR;
        }
      }
      c = bestC;
      r = bestR;
    } else if (isTall) {
      // Tall images span multiple rows (r >= 2), strictly avoiding narrow 1-col slivers
      const gridRatio = it.ratio / cellRatio;
      c = Math.max(minC, Math.min(cols - 2, Math.round(Math.sqrt(areaCells * gridRatio))));
      r = Math.max(Math.max(2, minR), Math.min(rows - 1, Math.round(areaCells / Math.max(1, c))));
    } else {
      const gridRatio = it.ratio / cellRatio;
      c = Math.max(minC, Math.min(cols - 2, Math.round(Math.sqrt(areaCells * gridRatio))));
      r = Math.max(minR, Math.min(rows - 2, Math.round(areaCells / Math.max(1, c))));
    }

    // Prevent extreme slivers even when grid ratio is wide or tall
    if (c < minC) c = minC;
    if (r < minR) r = minR;
    if (c === 2 && r > 6) r = 6;

    return {
      ...it,
      c: Math.min(cols, c),
      r: Math.min(rows, r),
      isSquare,
      isTall,
    };
  });

  const canPlace = (gx: number, gy: number, gw: number, gh: number): boolean => {
    if (gx < 0 || gy < 0 || gx + gw > cols || gy + gh > rows) return false;
    for (let y = gy; y < gy + gh; y++) {
      for (let x = gx; x < gx + gw; x++) {
        if (owner[y][x] !== -1) return false;
      }
    }
    return true;
  };

  const occupy = (gx: number, gy: number, gw: number, gh: number, idIdx: number): void => {
    for (let y = gy; y < gy + gh; y++) {
      for (let x = gx; x < gx + gw; x++) {
        owner[y][x] = idIdx;
      }
    }
  };

  const placed: GridPlacement[] = [];
  const heroes = tiles.filter((t) => t.tier === 'hero');
  const xList = tiles.filter((t) => t.tier === 'x');
  const lList = tiles.filter((t) => t.tier === 'l');
  const mList = tiles.filter((t) => t.tier === 'm');
  const sList = tiles.filter((t) => t.tier === 's');

  if (layoutSeed > 0) {
    const rand = mulberry32(layoutSeed * 2654435761 + 17);
    [heroes, xList, lList, mList, sList].forEach((list) => shuffleList(list, rand));
  }

  // Corner exclusion & slice alignment: H tiles never sit in corners and never leave razor-thin 1-2 col traps beside edges/reserved
  const isNearCorner = (x: number, y: number, gw: number, gh: number): boolean => {
    const touchesLeft = x <= 1;
    const touchesRight = x + gw >= cols - 1;
    const touchesTop = y <= 1;
    const touchesBottom = y + gh >= rows - 1;
    return (touchesLeft || touchesRight) && (touchesTop || touchesBottom);
  };

  const leavesThinHeroMargin = (x: number, y: number, gw: number, gh: number): boolean => {
    if (x > 0 && x < minC) return true;
    if (cols - (x + gw) > 0 && cols - (x + gw) < minC) return true;
    if (y > 0 && y < minR) return true;
    if (rows - (y + gh) > 0 && rows - (y + gh) < minR) return true;
    if (reserved) {
      // Never straddle across reserved bottom boundary vertically when partially overlapping rows 0..reserved.r-1
      if (y < reserved.r && y + gh > reserved.r) return true;
      // Leave either 0 or >= minC columns between hero and reserved slot on rows 0..reserved.r-1
      if (y < reserved.r) {
        if (x + gw < reserved.gx && reserved.gx - (x + gw) < minC) return true;
        if (x > reserved.gx + reserved.c && x - (reserved.gx + reserved.c) < minC) return true;
      }
    }
    return false;
  };

  const validHeroPositions: Array<{ x: number; y: number }> = [];
  for (let y = 0; y <= rows - heroR; y++) {
    for (let x = 0; x <= cols - heroC; x++) {
      if (isNearCorner(x, y, heroC, heroR)) continue;
      if (leavesThinHeroMargin(x, y, heroC, heroR)) continue;
      if (!canPlace(x, y, heroC, heroR)) continue;
      validHeroPositions.push({ x, y });
    }
  }
  if (validHeroPositions.length === 0) {
    for (let y = 0; y <= rows - heroR; y++) {
      for (let x = 0; x <= cols - heroC; x++) {
        if (isNearCorner(x, y, heroC, heroR)) continue;
        if (!canPlace(x, y, heroC, heroR)) continue;
        validHeroPositions.push({ x, y });
      }
    }
  }

  const placedHeroPos: Array<{ x: number; y: number }> = [];

  // Place H tiles far from each other and never in corners
  heroes.forEach((ht) => {
    let bestPos: { x: number; y: number } | null = null;
    let bestScore = -Infinity;

    for (const pos of validHeroPositions) {
      if (!canPlace(pos.x, pos.y, ht.c, ht.r)) continue;
      const centerX = pos.x + ht.c / 2;
      const centerY = pos.y + ht.r / 2;

      let score = 0;
      if (placedHeroPos.length === 0) {
        // First hero: place in a well-distributed spot away from corners and top-center reserved hub
        const seedAngle = ((layoutSeed * 1.618033) % 1) * Math.PI * 2;
        const targetX = cols / 2 + Math.cos(seedAngle) * (cols * 0.28);
        const targetY = rows / 2 + Math.sin(seedAngle) * (rows * 0.24);
        score = -Math.hypot(centerX - targetX, centerY - targetY);
      } else {
        // Maximize distance to the closest already-placed hero (maximin distance)
        let minDist = Infinity;
        for (const other of placedHeroPos) {
          const ocx = other.x + ht.c / 2;
          const ocy = other.y + ht.r / 2;
          const d = Math.hypot(centerX - ocx, centerY - ocy);
          if (d < minDist) minDist = d;
        }
        score = minDist;
      }

      if (score > bestScore) {
        bestScore = score;
        bestPos = pos;
      }
    }

    if (bestPos) {
      const idx = placed.length;
      occupy(bestPos.x, bestPos.y, ht.c, ht.r, idx);
      placedHeroPos.push(bestPos);
      placed.push({ ...ht, gx: bestPos.x, gy: bestPos.y, baseArea: ht.c * ht.r });
    } else {
      xList.unshift(ht);
    }
  });

  const mixed: typeof tiles = [];
  const pattern = [xList, sList, lList, sList, mList, sList, lList, mList, sList];
  let added = true;
  while (added) {
    added = false;
    for (const list of pattern) {
      const next = list.shift();
      if (next) {
        mixed.push(next);
        added = true;
      }
    }
  }

  mixed.forEach((t, idx) => {
    let gw = t.c;
    let gh = t.r;
    type FoundPlacement = { x: number; y: number; gw: number; gh: number };
    let found: FoundPlacement | null = null;
    const targetX = Math.floor((((idx + layoutSeed * 7) * 0.6180339887) % 1) * Math.max(1, cols - gw + 1));
    const targetY = Math.floor((((idx + layoutSeed * 13) * 0.3819660113) % 1) * Math.max(1, rows - gh + 1));

    const findBestFit = (w: number, h: number): FoundPlacement | null => {
      let bestDist = Infinity;
      let best: FoundPlacement | null = null;
      for (let y = 0; y <= rows - h; y++) {
        for (let x = 0; x <= cols - w; x++) {
          if (canPlace(x, y, w, h)) {
            const d = Math.hypot(x - targetX, y - targetY);
            if (d < bestDist) {
              bestDist = d;
              best = { x, y, gw: w, gh: h };
            }
          }
        }
      }
      return best;
    };

    // First pass: avoid shrinking below minC x minR (e.g. 2x2) to prevent narrow sliver tiles
    while (true) {
      found = findBestFit(gw, gh);
      if (found || (gw <= minC && gh <= minR)) break;
      if (gh > minR && (gw <= minC || gh > gw * 1.35)) {
        gh--;
      } else if (t.isSquare && gw > minC && gh > minR) {
        gw--;
        gh--;
      } else if (gw > minC) {
        gw--;
      } else if (gh > minR) {
        gh--;
      }
    }

    // Fallback pass if the grid is extremely tight
    if (!found) {
      gw = minC;
      gh = minR;
      while (true) {
        found = findBestFit(gw, gh);
        if (found || (gw === 1 && gh === 1)) break;
        if (gh > 1 && gw <= 2) {
          gh--;
        } else if (gw > 1) {
          gw--;
        } else if (gh > 1) {
          gh--;
        }
      }
    }

    if (found) {
      const pIdx = placed.length;
      occupy(found.x, found.y, found.gw, found.gh, pIdx);
      placed.push({
        ...t,
        gx: found.x,
        gy: found.y,
        c: found.gw,
        r: found.gh,
        baseArea: found.gw * found.gh,
      });
    }
  });

  // Pass 1: Aspect-ratio preserving growth (rescuing any undersized/narrow tiles first)
  let grew = true;
  while (grew) {
    grew = false;
    let bestMove: { pIdx: number; dir: 'right' | 'left' | 'down' | 'up' } | null = null;
    let bestScore = Infinity;

    for (let pIdx = 0; pIdx < placed.length; pIdx++) {
      const p = placed[pIdx];
      if (p.tier === 'hero') continue;
      const curW = p.c * cellW + (p.c - 1) * GAP;
      const curH = p.r * cellH + (p.r - 1) * GAP;
      const isUndersized = p.c < minC || p.r < minR;
      const tierPenalty = ((p.c * p.r) / Math.max(1, p.baseArea)) * (isUndersized ? 0.15 : 1.0);
      const moves = [
        { dir: 'right' as const, ok: canPlace(p.gx + p.c, p.gy, 1, p.r), nw: (p.c + 1) * cellW + p.c * GAP, nh: curH, fixesNarrow: p.c < minC },
        { dir: 'left' as const, ok: canPlace(p.gx - 1, p.gy, 1, p.r), nw: (p.c + 1) * cellW + p.c * GAP, nh: curH, fixesNarrow: p.c < minC },
        { dir: 'down' as const, ok: canPlace(p.gx, p.gy + p.r, p.c, 1), nw: curW, nh: (p.r + 1) * cellH + p.r * GAP, fixesNarrow: p.r < minR },
        { dir: 'up' as const, ok: canPlace(p.gx, p.gy - 1, p.c, 1), nw: curW, nh: (p.r + 1) * cellH + p.r * GAP, fixesNarrow: p.r < minR },
      ];
      for (const m of moves) {
        if (!m.ok) continue;
        const effectiveRatio = p.isSquare ? 1.0 : p.ratio;
        const score =
          Math.abs(Math.log(m.nw / Math.max(1, m.nh) / effectiveRatio)) * 2.5 +
          tierPenalty * 0.35 -
          (m.fixesNarrow ? 3.5 : 0);
        if (score < bestScore) {
          bestScore = score;
          bestMove = { pIdx, dir: m.dir };
        }
      }
    }

    if (bestMove) {
      const p = placed[bestMove.pIdx];
      if (bestMove.dir === 'right') {
        occupy(p.gx + p.c, p.gy, 1, p.r, bestMove.pIdx);
        p.c += 1;
      } else if (bestMove.dir === 'left') {
        occupy(p.gx - 1, p.gy, 1, p.r, bestMove.pIdx);
        p.gx -= 1;
        p.c += 1;
      } else if (bestMove.dir === 'down') {
        occupy(p.gx, p.gy + p.r, p.c, 1, bestMove.pIdx);
        p.r += 1;
      } else if (bestMove.dir === 'up') {
        occupy(p.gx, p.gy - 1, p.c, 1, bestMove.pIdx);
        p.gy -= 1;
        p.r += 1;
      }
      grew = true;
    }
  }

  // Pass 2: Sweep any clean rectangular adjacency into empty cells (guarding against ribbon slivers when possible)
  const tileAspect = (gw: number, gh: number) => {
    const pw = gw * cellW + (gw - 1) * GAP;
    const ph = gh * cellH + (gh - 1) * GAP;
    return pw / Math.max(1, ph);
  };

  const runSweep = (allowHero: boolean, guardRibbons = true) => {
    let sweep = true;
    while (sweep) {
      sweep = false;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (owner[y][x] !== -1) continue;
          let bestCandidate: {
            pIdx: number;
            nx0: number;
            ny0: number;
            nw: number;
            nh: number;
            penalty: number;
          } | null = null;

          for (let pIdx = 0; pIdx < placed.length; pIdx++) {
            const neighbor = placed[pIdx];
            if (!allowHero && neighbor.tier === 'hero') continue;
            const touches =
              (x >= neighbor.gx && x < neighbor.gx + neighbor.c && (y === neighbor.gy + neighbor.r || y === neighbor.gy - 1)) ||
              (y >= neighbor.gy && y < neighbor.gy + neighbor.r && (x === neighbor.gx + neighbor.c || x === neighbor.gx - 1));
            if (!touches) continue;

            const nx0 = Math.min(neighbor.gx, x);
            const ny0 = Math.min(neighbor.gy, y);
            const nx1 = Math.max(neighbor.gx + neighbor.c - 1, x);
            const ny1 = Math.max(neighbor.gy + neighbor.r - 1, y);
            const nw = nx1 - nx0 + 1;
            const nh = ny1 - ny0 + 1;

            let clear = true;
            for (let yy = ny0; yy <= ny1 && clear; yy++) {
              for (let xx = nx0; xx <= nx1; xx++) {
                if (owner[yy][xx] !== -1 && owner[yy][xx] !== pIdx) {
                  clear = false;
                  break;
                }
              }
            }
            if (!clear) continue;

            const oldAr = tileAspect(neighbor.c, neighbor.r);
            const newAr = tileAspect(nw, nh);
            const maxAllowedAr = Math.max(3.6, neighbor.ratio * 1.25);
            const minAllowedAr = Math.min(0.4, neighbor.ratio * 0.65);
            const worsensExtreme = (newAr > maxAllowedAr && newAr > oldAr) || (newAr < minAllowedAr && newAr < oldAr);
            if (guardRibbons && worsensExtreme) continue;

            const targetRatio = neighbor.isSquare ? 1.0 : neighbor.ratio;
            const penalty = Math.abs(Math.log(newAr / Math.max(0.2, targetRatio))) + (nw < minC || nh < minR ? -2 : 0);
            if (!bestCandidate || penalty < bestCandidate.penalty) {
              bestCandidate = { pIdx, nx0, ny0, nw, nh, penalty };
            }
          }

          if (bestCandidate) {
            const n = placed[bestCandidate.pIdx];
            n.gx = bestCandidate.nx0;
            n.gy = bestCandidate.ny0;
            n.c = bestCandidate.nw;
            n.r = bestCandidate.nh;
            occupy(bestCandidate.nx0, bestCandidate.ny0, n.c, n.r, bestCandidate.pIdx);
            sweep = true;
            break;
          }
        }
      }
    }
  };

  runSweep(false, true);

  const countEmpty = (): number => {
    let n = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (owner[y][x] === -1) n++;
      }
    }
    return n;
  };

  // Pass 3: Pinwheel & Hero-pocket resolution (only commits if empty cell count strictly decreases)
  const snapshotGrid = () => ({
    ownerSnap: owner.map((row) => row.slice()),
    placedSnap: placed.map((p) => ({ gx: p.gx, gy: p.gy, c: p.c, r: p.r })),
  });

  const restoreGrid = (snap: {
    ownerSnap: number[][];
    placedSnap: Array<{ gx: number; gy: number; c: number; r: number }>;
  }) => {
    for (let yy = 0; yy < rows; yy++) {
      for (let xx = 0; xx < cols; xx++) {
        owner[yy][xx] = snap.ownerSnap[yy][xx];
      }
    }
    snap.placedSnap.forEach((sp, idx) => {
      placed[idx].gx = sp.gx;
      placed[idx].gy = sp.gy;
      placed[idx].c = sp.c;
      placed[idx].r = sp.r;
    });
  };

  const tryCaseAOnce = (allowHero: boolean, allowThinFallback = false): boolean => {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (owner[y][x] !== -1) continue;

        for (let pIdx = 0; pIdx < placed.length; pIdx++) {
          const neighbor = placed[pIdx];
          if (!allowHero && neighbor.tier === 'hero') continue;
          const touches =
            (x >= neighbor.gx && x < neighbor.gx + neighbor.c && (y === neighbor.gy + neighbor.r || y === neighbor.gy - 1)) ||
            (y >= neighbor.gy && y < neighbor.gy + neighbor.r && (x === neighbor.gx + neighbor.c || x === neighbor.gx - 1));
          if (!touches) continue;

          const nx0 = Math.min(neighbor.gx, x);
          const ny0 = Math.min(neighbor.gy, y);
          const nx1 = Math.max(neighbor.gx + neighbor.c - 1, x);
          const ny1 = Math.max(neighbor.gy + neighbor.r - 1, y);

          const blockers = new Set<number>();
          let hitsReserved = false;
          for (let yy = ny0; yy <= ny1; yy++) {
            for (let xx = nx0; xx <= nx1; xx++) {
              const occ = owner[yy][xx];
              if (occ === -2) {
                hitsReserved = true;
                break;
              }
              if (occ !== -1 && occ !== pIdx) blockers.add(occ);
            }
            if (hitsReserved) break;
          }

          if (hitsReserved || blockers.size === 0) continue;

          const edits: Array<{
            idx: number;
            oldGx: number;
            oldGy: number;
            oldC: number;
            oldR: number;
            newGx: number;
            newGy: number;
            newC: number;
            newR: number;
          }> = [];
          let valid = true;
          const isVerticalExpand = nx0 === neighbor.gx && nx1 === neighbor.gx + neighbor.c - 1;

          for (const bIdx of blockers) {
            const blocker = placed[bIdx];
            if (!allowHero && blocker.tier === 'hero') {
              valid = false;
              break;
            }
            let newBx = blocker.gx;
            let newBy = blocker.gy;
            let newBc = blocker.c;
            let newBr = blocker.r;

            if (isVerticalExpand) {
              if (blocker.gx < nx0 && blocker.gx + blocker.c - 1 >= nx0) {
                newBc = nx0 - blocker.gx;
              } else if (blocker.gx <= nx1 && blocker.gx + blocker.c - 1 > nx1) {
                newBx = nx1 + 1;
                newBc = blocker.gx + blocker.c - newBx;
              } else if (blocker.gx >= nx0 && blocker.gx + blocker.c - 1 <= nx1) {
                if (y >= neighbor.gy + neighbor.r && blocker.gy + blocker.r - 1 > ny1) {
                  newBy = ny1 + 1;
                  newBr = blocker.gy + blocker.r - newBy;
                } else if (y < neighbor.gy && blocker.gy < ny0) {
                  newBr = ny0 - blocker.gy;
                } else {
                  valid = false;
                  break;
                }
              } else {
                valid = false;
                break;
              }
            } else {
              if (blocker.gy < ny0 && blocker.gy + blocker.r - 1 >= ny0) {
                newBr = ny0 - blocker.gy;
              } else if (blocker.gy <= ny1 && blocker.gy + blocker.r - 1 > ny1) {
                newBy = ny1 + 1;
                newBr = blocker.gy + blocker.r - newBy;
              } else if (blocker.gy >= ny0 && blocker.gy + blocker.r - 1 <= ny1) {
                if (x >= neighbor.gx + neighbor.c && blocker.gx + blocker.c - 1 > nx1) {
                  newBx = nx1 + 1;
                  newBc = blocker.gx + blocker.c - newBx;
                } else if (x < neighbor.gx && blocker.gx < nx0) {
                  newBc = nx0 - blocker.gx;
                } else {
                  valid = false;
                  break;
                }
              } else {
                valid = false;
                break;
              }
            }

            const approxRatio = (newBc * cellW) / Math.max(1, newBr * cellH);
            const tooNarrow = allowThinFallback
              ? false
              : newBc < minC ||
                newBr < minR ||
                (approxRatio < 0.45 && blocker.ratio >= 0.7) ||
                (approxRatio > 3.9 && blocker.ratio < 2.8);
            if (newBc < 1 || newBr < 1 || tooNarrow) {
              valid = false;
              break;
            }

            edits.push({
              idx: bIdx,
              oldGx: blocker.gx,
              oldGy: blocker.gy,
              oldC: blocker.c,
              oldR: blocker.r,
              newGx: newBx,
              newGy: newBy,
              newC: newBc,
              newR: newBr,
            });
          }

          if (valid && edits.length > 0) {
            const before = countEmpty();
            const snap = snapshotGrid();
            for (const e of edits) {
              for (let yy = e.oldGy; yy < e.oldGy + e.oldR; yy++) {
                for (let xx = e.oldGx; xx < e.oldGx + e.oldC; xx++) {
                  owner[yy][xx] = -1;
                }
              }
              const b = placed[e.idx];
              b.gx = e.newGx;
              b.gy = e.newGy;
              b.c = e.newC;
              b.r = e.newR;
              occupy(e.newGx, e.newGy, e.newC, e.newR, e.idx);
            }
            neighbor.gx = nx0;
            neighbor.gy = ny0;
            neighbor.c = nx1 - nx0 + 1;
            neighbor.r = ny1 - ny0 + 1;
            occupy(nx0, ny0, neighbor.c, neighbor.r, pIdx);
            runSweep(allowHero, !allowThinFallback);
            if (countEmpty() < before) {
              return true;
            }
            restoreGrid(snap);
          }
        }
      }
    }
    return false;
  };

  const tryResolveGap = (allowHero: boolean, allowThinFallback = false, keepMinDims = false): boolean => {
    const beforeEmpty = countEmpty();
    if (beforeEmpty === 0) return false;

    if (tryCaseAOnce(allowHero, allowThinFallback)) return true;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (owner[y][x] !== -1) continue;

        for (let pIdx = 0; pIdx < placed.length; pIdx++) {
          const neighbor = placed[pIdx];
          if (!allowHero && neighbor.tier === 'hero') continue;
          const touches =
            (x >= neighbor.gx && x < neighbor.gx + neighbor.c && (y === neighbor.gy + neighbor.r || y === neighbor.gy - 1)) ||
            (y >= neighbor.gy && y < neighbor.gy + neighbor.r && (x === neighbor.gx + neighbor.c || x === neighbor.gx - 1));
          if (!touches) continue;

          // Case B: Neighbor has overhang blocked by hero/multi-tile; trim neighbor to clear span and let peers sweep/trim the freed strip
          const snap = snapshotGrid();
          const isHorizontalNeighbor = y >= neighbor.gy && y < neighbor.gy + neighbor.r;
          let trimmed = false;

          if (isHorizontalNeighbor && neighbor.r > 1) {
            let rMin = y;
            let rMax = y;
            while (rMin > neighbor.gy && owner[rMin - 1][x] === -1) rMin--;
            while (rMax < neighbor.gy + neighbor.r - 1 && owner[rMax + 1][x] === -1) rMax++;

            const oldGx = neighbor.gx;
            const oldGy = neighbor.gy;
            const oldC = neighbor.c;
            const oldR = neighbor.r;

            for (let yy = oldGy; yy < oldGy + oldR; yy++) {
              for (let xx = oldGx; xx < oldGx + oldC; xx++) {
                owner[yy][xx] = -1;
              }
            }
            neighbor.gy = rMin;
            neighbor.r = rMax - rMin + 1;
            neighbor.gx = Math.min(oldGx, x);
            neighbor.c = Math.max(oldGx + oldC - 1, x) - neighbor.gx + 1;
            occupy(neighbor.gx, neighbor.gy, neighbor.c, neighbor.r, pIdx);
            trimmed = true;
          } else if (!isHorizontalNeighbor && neighbor.c > 1) {
            let cMin = x;
            let cMax = x;
            while (cMin > neighbor.gx && owner[y][cMin - 1] === -1) cMin--;
            while (cMax < neighbor.gx + neighbor.c - 1 && owner[y][cMax + 1] === -1) cMax++;

            const oldGx = neighbor.gx;
            const oldGy = neighbor.gy;
            const oldC = neighbor.c;
            const oldR = neighbor.r;

            for (let yy = oldGy; yy < oldGy + oldR; yy++) {
              for (let xx = oldGx; xx < oldGx + oldC; xx++) {
                owner[yy][xx] = -1;
              }
            }
            neighbor.gx = cMin;
            neighbor.c = cMax - cMin + 1;
            neighbor.gy = Math.min(oldGy, y);
            neighbor.r = Math.max(oldGy + oldR - 1, y) - neighbor.gy + 1;
            occupy(neighbor.gx, neighbor.gy, neighbor.c, neighbor.r, pIdx);
            trimmed = true;
          }

          if (trimmed) {
            const nRatio = (neighbor.c * cellW) / Math.max(1, neighbor.r * cellH);
            const tooNarrow = allowThinFallback
              ? false
              : keepMinDims
                ? neighbor.c < minC || neighbor.r < minR
                : neighbor.c < minC ||
                  neighbor.r < minR ||
                  (nRatio < 0.45 && neighbor.ratio >= 0.7) ||
                  (nRatio > 3.9 && neighbor.ratio < 2.8);
            if (tooNarrow) {
              restoreGrid(snap);
              continue;
            }
            runSweep(allowHero, !allowThinFallback);
            for (let k = 0; k < 4; k++) {
              if (!tryCaseAOnce(allowHero, allowThinFallback)) break;
            }
            if (countEmpty() < beforeEmpty) {
              return true;
            }
            restoreGrid(snap);
          }
        }
      }
    }
    return false;
  };

  for (let iter = 0; iter < 180; iter++) {
    if (!tryResolveGap(false, false, false)) break;
    runSweep(false, true);
  }
  runSweep(false, true);

  // Secondary pass: keep 2x2 minimum tracks strictly, relaxing aspect limit slightly
  if (countEmpty() > 0) {
    for (let iter = 0; iter < 80; iter++) {
      if (!tryResolveGap(false, false, true)) break;
      runSweep(false, false);
    }
    runSweep(false, false);
  }

  // Fallback cleanup if any pockets remained blocked by strict constraints
  if (countEmpty() > 0) {
    for (let iter = 0; iter < 80; iter++) {
      if (!tryResolveGap(false, true, false)) break;
      runSweep(false, false);
    }
    runSweep(false, false);
  }

  // Pass 4: Anti-sliver edge transfer & aspect normalization (zero-gap preserving)
  const isSliverTile = (p: GridPlacement) => {
    if (p.tier === 'hero') return false;
    if (p.c < minC || p.r < minR) return true;
    const ar = tileAspect(p.c, p.r);
    const maxAr = Math.max(3.6, p.ratio * 1.25);
    const minAr = Math.min(0.42, p.ratio * 0.68);
    return ar > maxAr || ar < minAr;
  };

  const sliverSeverity = (p: GridPlacement) => {
    if (p.tier === 'hero') return 0;
    let s = 0;
    if (p.c < minC) s += 100 * (minC - p.c);
    if (p.r < minR) s += 100 * (minR - p.r);
    const ar = tileAspect(p.c, p.r);
    if (ar > 3.6 && ar > p.ratio * 1.25) s += (ar - 3.6) * 4;
    if (ar < 0.42 && ar < p.ratio * 0.68) s += (0.42 / Math.max(0.05, ar) - 1) * 4;
    return s;
  };

  const tryEdgeTransfer = (pIdx: number, dir: 'right' | 'left' | 'down' | 'up'): boolean => {
    const p = placed[pIdx];
    const edgeCoords: number[] = [];
    if (dir === 'right') {
      const ex = p.gx + p.c;
      if (ex >= cols) return false;
      for (let yy = p.gy; yy < p.gy + p.r; yy++) edgeCoords.push(owner[yy][ex]);
    } else if (dir === 'left') {
      const ex = p.gx - 1;
      if (ex < 0) return false;
      for (let yy = p.gy; yy < p.gy + p.r; yy++) edgeCoords.push(owner[yy][ex]);
    } else if (dir === 'down') {
      const ey = p.gy + p.r;
      if (ey >= rows) return false;
      for (let xx = p.gx; xx < p.gx + p.c; xx++) edgeCoords.push(owner[ey][xx]);
    } else {
      const ey = p.gy - 1;
      if (ey < 0) return false;
      for (let xx = p.gx; xx < p.gx + p.c; xx++) edgeCoords.push(owner[ey][xx]);
    }

    const neighborIds = Array.from(new Set(edgeCoords));
    if (neighborIds.some((id) => id < 0)) return false;

    for (const nId of neighborIds) {
      const nb = placed[nId];
      if (nb.tier === 'hero') return false;
      if (dir === 'right' || dir === 'left') {
        if (nb.gy < p.gy || nb.gy + nb.r > p.gy + p.r) return false;
        if (dir === 'right' && nb.gx !== p.gx + p.c) return false;
        if (dir === 'left' && nb.gx + nb.c !== p.gx) return false;
        if (nb.c - 1 < minC) return false;
      } else {
        if (nb.gx < p.gx || nb.gx + nb.c > p.gx + p.c) return false;
        if (dir === 'down' && nb.gy !== p.gy + p.r) return false;
        if (dir === 'up' && nb.gy + nb.r !== p.gy) return false;
        if (nb.r - 1 < minR) return false;
      }
    }

    const snap = snapshotGrid();
    const beforeCost =
      sliverSeverity(p) + neighborIds.reduce((sum, id) => sum + sliverSeverity(placed[id]), 0);

    if (dir === 'right') {
      for (const nId of neighborIds) {
        const nb = placed[nId];
        for (let yy = nb.gy; yy < nb.gy + nb.r; yy++) owner[yy][nb.gx] = pIdx;
        nb.gx += 1;
        nb.c -= 1;
      }
      p.c += 1;
    } else if (dir === 'left') {
      for (const nId of neighborIds) {
        const nb = placed[nId];
        for (let yy = nb.gy; yy < nb.gy + nb.r; yy++) owner[yy][nb.gx + nb.c - 1] = pIdx;
        nb.c -= 1;
      }
      p.gx -= 1;
      p.c += 1;
    } else if (dir === 'down') {
      for (const nId of neighborIds) {
        const nb = placed[nId];
        for (let xx = nb.gx; xx < nb.gx + nb.c; xx++) owner[nb.gy][xx] = pIdx;
        nb.gy += 1;
        nb.r -= 1;
      }
      p.r += 1;
    } else {
      for (const nId of neighborIds) {
        const nb = placed[nId];
        for (let xx = nb.gx; xx < nb.gx + nb.c; xx++) owner[nb.gy + nb.r - 1][xx] = pIdx;
        nb.r -= 1;
      }
      p.gy -= 1;
      p.r += 1;
    }

    const afterCost =
      sliverSeverity(p) + neighborIds.reduce((sum, id) => sum + sliverSeverity(placed[id]), 0);
    const worsenedNeighborToSliver = neighborIds.some((id) => isSliverTile(placed[id]) && sliverSeverity(placed[id]) > 0);
    if (afterCost < beforeCost - 0.5 && !worsenedNeighborToSliver) {
      return true;
    }
    restoreGrid(snap);
    return false;
  };

  for (let pass = 0; pass < 40; pass++) {
    let improved = false;
    const candidates = placed
      .map((p, idx) => ({ idx, sev: sliverSeverity(p) }))
      .filter((item) => item.sev > 0)
      .sort((a, b) => b.sev - a.sev);
    if (candidates.length === 0) break;

    for (const { idx } of candidates) {
      const p = placed[idx];
      const ar = tileAspect(p.c, p.r);
      const dirs: Array<'right' | 'left' | 'down' | 'up'> =
        p.c < minC || ar < 0.5 ? ['right', 'left', 'down', 'up'] : ['down', 'up', 'right', 'left'];
      for (const dir of dirs) {
        if (tryEdgeTransfer(idx, dir)) {
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
    if (!improved) break;
  }

  // Pass 4b: Relocate any surviving sliver (1-track or ribbon) by letting neighbors absorb it and splitting the largest non-hero tile
  const triedRelocIds = new Set<number>();
  for (let reloc = 0; reloc < 24; reloc++) {
    const candidates = placed
      .map((p, idx) => ({ idx, sev: sliverSeverity(p) }))
      .filter((item) => item.sev > 0 && !triedRelocIds.has(placed[item.idx].id))
      .sort((a, b) => b.sev - a.sev);
    if (candidates.length === 0) break;

    let movedAny = false;
    for (const { idx: worstIdx } of candidates) {
      const sliver = placed[worstIdx];
      triedRelocIds.add(sliver.id);
      const origSnap = snapshotGrid();
      for (let yy = sliver.gy; yy < sliver.gy + sliver.r; yy++) {
        for (let xx = sliver.gx; xx < sliver.gx + sliver.c; xx++) {
          owner[yy][xx] = -1;
        }
      }
      // Temporarily park sliver out of bounds while neighbors absorb its pocket
      sliver.gx = -1;
      sliver.gy = -1;
      sliver.c = 0;
      sliver.r = 0;

      runSweep(false, true);
      for (let k = 0; k < 20 && countEmpty() > 0; k++) {
        if (!tryResolveGap(false, false, true)) break;
        runSweep(false, false);
      }
      if (countEmpty() > 0) {
        runSweep(false, false);
        for (let k = 0; k < 20 && countEmpty() > 0; k++) {
          if (!tryResolveGap(false, true, false)) break;
          runSweep(false, false);
        }
      }
      if (countEmpty() > 0) {
        restoreGrid(origSnap);
        continue;
      }

      // Find best oversized non-hero donor tile that can split cleanly into two healthy tiles (>= minC x minR each)
      let bestDonorIdx = -1;
      let bestSplitVertical = true;
      let bestScore = -Infinity;

      for (let dIdx = 0; dIdx < placed.length; dIdx++) {
        if (dIdx === worstIdx) continue;
        const d = placed[dIdx];
        if (d.tier === 'hero') continue;

        if (d.c >= minC * 2 && d.r >= minR) {
          const halfA = Math.floor(d.c / 2);
          const halfB = d.c - halfA;
          if (halfA >= minC && halfB >= minC) {
            const arA = tileAspect(halfA, d.r);
            const arB = tileAspect(halfB, d.r);
            if (arA >= 0.38 && arA <= 3.8 && arB >= 0.38 && arB <= 3.8) {
              const sc = d.c * d.r - Math.abs(Math.log(arB / Math.max(0.2, sliver.ratio))) * 8;
              if (sc > bestScore) {
                bestScore = sc;
                bestDonorIdx = dIdx;
                bestSplitVertical = true;
              }
            }
          }
        }
        if (d.r >= minR * 2 && d.c >= minC) {
          const halfA = Math.floor(d.r / 2);
          const halfB = d.r - halfA;
          if (halfA >= minR && halfB >= minR) {
            const arA = tileAspect(d.c, halfA);
            const arB = tileAspect(d.c, halfB);
            if (arA >= 0.38 && arA <= 3.8 && arB >= 0.38 && arB <= 3.8) {
              const sc = d.c * d.r - Math.abs(Math.log(arB / Math.max(0.2, sliver.ratio))) * 8;
              if (sc > bestScore) {
                bestScore = sc;
                bestDonorIdx = dIdx;
                bestSplitVertical = false;
              }
            }
          }
        }
      }

      if (bestDonorIdx === -1) {
        restoreGrid(origSnap);
        continue;
      }

      const donor = placed[bestDonorIdx];
      if (bestSplitVertical) {
        const keepC = Math.ceil(donor.c / 2);
        const giveC = donor.c - keepC;
        sliver.gx = donor.gx + keepC;
        sliver.gy = donor.gy;
        sliver.c = giveC;
        sliver.r = donor.r;
        donor.c = keepC;
        occupy(donor.gx, donor.gy, donor.c, donor.r, bestDonorIdx);
        occupy(sliver.gx, sliver.gy, sliver.c, sliver.r, worstIdx);
      } else {
        const keepR = Math.ceil(donor.r / 2);
        const giveR = donor.r - keepR;
        sliver.gx = donor.gx;
        sliver.gy = donor.gy + keepR;
        sliver.c = donor.c;
        sliver.r = giveR;
        donor.r = keepR;
        occupy(donor.gx, donor.gy, donor.c, donor.r, bestDonorIdx);
        occupy(sliver.gx, sliver.gy, sliver.c, sliver.r, worstIdx);
      }
      movedAny = true;
      break;
    }
    if (!movedAny) break;
  }

  for (let pass = 0; pass < 16; pass++) {
    let improved = false;
    const candidates = placed
      .map((p, idx) => ({ idx, sev: sliverSeverity(p) }))
      .filter((item) => item.sev > 0)
      .sort((a, b) => b.sev - a.sev);
    if (candidates.length === 0) break;
    for (const { idx } of candidates) {
      for (const dir of ['right', 'left', 'down', 'up'] as const) {
        if (tryEdgeTransfer(idx, dir)) {
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
    if (!improved) break;
  }

  return { cols, rows, placed, reserved };
}

export function computeLayout(
  model: GridModel,
  W: number,
  H: number,
  activeId: number | null,
  fallbackHeroHeight?: number
): LayoutResult {
  const { cols, rows, placed, reserved } = model;
  if (placed.length === 0) {
    return { rects: [], reservedRect: null, heroHeight: null };
  }

  const isNarrowZoom = activeId !== null && W < 620;
  const activeTarget = activeId !== null ? placed.find((p) => p.id === activeId) ?? null : null;

  const colGaps: number[] = Array.from({ length: Math.max(0, cols - 1) }, (_, x) => {
    if (isNarrowZoom && activeTarget && (x < activeTarget.gx || x >= activeTarget.gx + activeTarget.c - 1)) {
      return 0;
    }
    return GAP;
  });

  const totalColGap = colGaps.reduce((s, g) => s + g, 0);
  const availW = W - totalColGap;
  const availH = H - GAP * (rows - 1);

  let colWidths = Array(cols).fill(availW / cols);
  let rowHeights = Array(rows).fill(availH / rows);

  function applyExactTileTracks(target: GridPlacement, desiredW: number, desiredH: number, fullWidthPush = false) {
    let innerGapW = 0;
    for (let x = target.gx; x < target.gx + target.c - 1; x++) innerGapW += colGaps[x];
    const innerGapH = GAP * (target.r - 1);
    const otherCols = cols - target.c;
    const otherRows = rows - target.r;
    const minColW = fullWidthPush ? 0.5 : 4;
    const minRowH = fullWidthPush ? 2 : 4;
    const maxW = otherCols > 0 ? availW - otherCols * minColW + innerGapW : W;
    const maxH = otherRows > 0 ? availH - otherRows * minRowH + innerGapH : H;

    let finalW = Math.min(desiredW, maxW);
    let finalH = finalW / target.ratio;
    if (finalH > maxH) {
      finalH = maxH;
      finalW = finalH * target.ratio;
    }
    if (finalW > maxW) {
      finalW = maxW;
      finalH = finalW / target.ratio;
    }

    const trackW = Math.max(4, finalW - innerGapW);
    const trackH = Math.max(4, finalH - innerGapH);

    if (otherCols > 0) {
      const remW = Math.max(0, availW - trackW);
      colWidths = colWidths.map((_, x) =>
        x >= target.gx && x < target.gx + target.c ? trackW / target.c : remW / otherCols
      );
    }
    if (otherRows > 0) {
      const remH = Math.max(otherRows * 2, availH - trackH);
      rowHeights = rowHeights.map((_, y) =>
        y >= target.gy && y < target.gy + target.r ? trackH / target.r : remH / otherRows
      );
    }
  }

  const heroPlacements = placed.filter((p) => p.tier === 'hero');

  // Measure baseline natural H-tile height
  const naturalHeroHeights: number[] = [];
  heroPlacements.forEach((hTile) => {
    let curH = GAP * (hTile.r - 1);
    for (let y = hTile.gy; y < hTile.gy + hTile.r; y++) curH += rowHeights[y];
    if (curH > 0) naturalHeroHeights.push(curH);
  });
  naturalHeroHeights.sort((a, b) => a - b);
  const baseMeasuredHeroH =
    naturalHeroHeights.length > 0
      ? naturalHeroHeights[Math.floor(naturalHeroHeights.length / 2)]
      : fallbackHeroHeight ?? Math.min(285, Math.max(168, H * 0.28));

  const scaleSlice = (arr: number[], start: number, end: number, targetSum: number) => {
    let cur = 0;
    for (let i = start; i < end; i++) cur += arr[i];
    const count = Math.max(1, end - start);
    for (let i = start; i < end; i++) {
      arr[i] = cur > 0 ? (arr[i] / cur) * targetSum : targetSum / count;
    }
  };

  let colSlices: Array<[number, number]> = [[0, cols]];
  let rowSlices: Array<[number, number]> = [[0, rows]];
  const minSquareFloor = H < 520 ? 124 : 148;
  let squareSize = Math.round(
    Math.max(minSquareFloor, Math.min(Math.min(W * 0.36, H * 0.44), fallbackHeroHeight ?? baseMeasuredHeroH))
  );

  // Lock the top-center reserved slot to an exact centered square of side = squareSize
  if (reserved && activeTarget === null) {
    const leftCount = reserved.gx;
    const rightStart = reserved.gx + reserved.c;
    const rightCount = cols - rightStart;
    const bottomCount = rows - reserved.r;

    if (leftCount > 0 && rightCount > 0 && bottomCount > 0) {
      let leftGaps = 0;
      for (let x = 0; x < reserved.gx; x++) leftGaps += colGaps[x];
      let midGaps = 0;
      for (let x = reserved.gx; x < reserved.gx + reserved.c - 1; x++) midGaps += colGaps[x];
      let rightGaps = 0;
      for (let x = rightStart - 1; x < cols - 1; x++) rightGaps += colGaps[x];

      const sidePlusGaps = (W - squareSize) / 2;
      const targetLeftTracks = Math.max(leftCount * 4, sidePlusGaps - leftGaps);
      const targetMidTracks = Math.max(reserved.c * 4, squareSize - midGaps);
      const targetRightTracks = Math.max(
        rightCount * 4,
        W - sidePlusGaps - squareSize - rightGaps
      );

      scaleSlice(colWidths, 0, reserved.gx, targetLeftTracks);
      scaleSlice(colWidths, reserved.gx, rightStart, targetMidTracks);
      scaleSlice(colWidths, rightStart, cols, targetRightTracks);

      const resRowGaps = GAP * (reserved.r - 1);
      const targetTopTracks = Math.max(reserved.r * 4, squareSize - resRowGaps);
      const targetBotTracks = Math.max(bottomCount * 4, availH - targetTopTracks);
      scaleSlice(rowHeights, 0, reserved.r, targetTopTracks);
      scaleSlice(rowHeights, reserved.r, rows, targetBotTracks);

      colSlices = [
        [0, reserved.gx],
        [reserved.gx, rightStart],
        [rightStart, cols],
      ];
      rowSlices = [
        [0, reserved.r],
        [reserved.r, rows],
      ];
    }
  }

  // Slice-invariant solver: transfers tracks strictly inside each column/row slice
  // so reservedRect & total W/H remain 100% locked while giving H tiles uniform size and exact image ratio.
  const adjustTracksWithinSlices = (
    tracks: number[],
    tStart: number,
    tEnd: number,
    desiredSum: number,
    slices: Array<[number, number]>,
    softLocked: Set<number>,
    minTrack: number
  ) => {
    let curSum = 0;
    for (let i = tStart; i < tEnd; i++) curSum += tracks[i];
    const delta = desiredSum - curSum;
    if (Math.abs(delta) < 1e-4) return;

    type SlicePlan = {
      targetIdx: number[];
      freeIdx: number[];
      maxDelta: number;
    };
    const plans: SlicePlan[] = [];

    for (const [s0, s1] of slices) {
      const targetIdx: number[] = [];
      const freePrimary: number[] = [];
      const freeSecondary: number[] = [];

      for (let i = s0; i < s1; i++) {
        if (i >= tStart && i < tEnd) {
          targetIdx.push(i);
        } else if (softLocked.has(i)) {
          freeSecondary.push(i);
        } else {
          freePrimary.push(i);
        }
      }

      if (targetIdx.length === 0) continue;
      const freeIdx = freePrimary.length > 0 ? freePrimary : freeSecondary;
      if (freeIdx.length === 0) continue;

      let maxDelta = 0;
      if (delta > 0) {
        for (const fi of freeIdx) maxDelta += Math.max(0, tracks[fi] - minTrack);
      } else {
        for (const ti of targetIdx) maxDelta += Math.max(0, tracks[ti] - minTrack);
      }

      if (maxDelta > 1e-4) {
        plans.push({ targetIdx, freeIdx, maxDelta });
      }
    }

    const totalSlack = plans.reduce((acc, p) => acc + p.maxDelta, 0);
    if (totalSlack <= 1e-4) return;

    const absAppliedTotal = Math.min(Math.abs(delta), totalSlack);
    const sign = delta > 0 ? 1 : -1;

    for (const plan of plans) {
      const share = (plan.maxDelta / totalSlack) * absAppliedTotal;
      if (share <= 1e-5) continue;

      if (sign > 0) {
        // Grow targetIdx, shrink freeIdx
        let tTotal = 0;
        for (const ti of plan.targetIdx) tTotal += tracks[ti];
        for (const ti of plan.targetIdx) {
          tracks[ti] += tTotal > 0 ? (tracks[ti] / tTotal) * share : share / plan.targetIdx.length;
        }
        let fRoom = 0;
        for (const fi of plan.freeIdx) fRoom += Math.max(0, tracks[fi] - minTrack);
        if (fRoom > 0) {
          for (const fi of plan.freeIdx) {
            const room = Math.max(0, tracks[fi] - minTrack);
            tracks[fi] -= (room / fRoom) * share;
          }
        }
      } else {
        // Shrink targetIdx, grow freeIdx
        let tRoom = 0;
        for (const ti of plan.targetIdx) tRoom += Math.max(0, tracks[ti] - minTrack);
        if (tRoom > 0) {
          for (const ti of plan.targetIdx) {
            const room = Math.max(0, tracks[ti] - minTrack);
            tracks[ti] -= (room / tRoom) * share;
          }
        }
        let fTotal = 0;
        for (const fi of plan.freeIdx) fTotal += tracks[fi];
        for (const fi of plan.freeIdx) {
          tracks[fi] += fTotal > 0 ? (tracks[fi] / fTotal) * share : share / plan.freeIdx.length;
        }
      }
    }
  };

  if (heroPlacements.length > 0 && activeTarget === null) {
    const heroRatio = heroPlacements[0].ratio || 2.0;
    const minColTrack = Math.max(18, (availW / cols) * 0.68);
    const minRowTrack = Math.max(18, (availH / rows) * 0.68);
    const minRatioColTrack = Math.max(16, (availW / cols) * 0.6);
    const minRatioRowTrack = Math.max(16, (availH / rows) * 0.6);
    const targetHeroH = reserved ? squareSize : baseMeasuredHeroH;

    // Phase A: converge all H tiles toward uniform targetHeroH & targetHeroW
    for (let iter = 0; iter < 16; iter++) {
      for (let hi = 0; hi < heroPlacements.length; hi++) {
        const hTile = heroPlacements[hi];
        const otherHeroCols = new Set<number>();
        const otherHeroRows = new Set<number>();
        for (let hj = 0; hj < heroPlacements.length; hj++) {
          if (hj === hi) continue;
          const oh = heroPlacements[hj];
          for (let x = oh.gx; x < oh.gx + oh.c; x++) otherHeroCols.add(x);
          for (let y = oh.gy; y < oh.gy + oh.r; y++) otherHeroRows.add(y);
        }

        let innerGapW = 0;
        for (let x = hTile.gx; x < hTile.gx + hTile.c - 1; x++) innerGapW += colGaps[x];
        const innerGapH = GAP * (hTile.r - 1);

        const desiredH = targetHeroH;
        const desiredW = desiredH * (hTile.ratio || heroRatio);

        adjustTracksWithinSlices(
          colWidths,
          hTile.gx,
          hTile.gx + hTile.c,
          Math.max(hTile.c * minColTrack, desiredW - innerGapW),
          colSlices,
          otherHeroCols,
          minColTrack
        );
        adjustTracksWithinSlices(
          rowHeights,
          hTile.gy,
          hTile.gy + hTile.r,
          Math.max(hTile.r * minRowTrack, desiredH - innerGapH),
          rowSlices,
          otherHeroRows,
          minRowTrack
        );
      }
    }

    // Phase B: lock exact pw / ph === hTile.ratio within slice constraints
    for (let iter = 0; iter < 16; iter++) {
      for (let hi = 0; hi < heroPlacements.length; hi++) {
        const hTile = heroPlacements[hi];
        const otherHeroCols = new Set<number>();
        const otherHeroRows = new Set<number>();
        for (let hj = 0; hj < heroPlacements.length; hj++) {
          if (hj === hi) continue;
          const oh = heroPlacements[hj];
          for (let x = oh.gx; x < oh.gx + oh.c; x++) otherHeroCols.add(x);
          for (let y = oh.gy; y < oh.gy + oh.r; y++) otherHeroRows.add(y);
        }

        let innerGapW = 0;
        let pw = 0;
        for (let x = hTile.gx; x < hTile.gx + hTile.c; x++) pw += colWidths[x];
        for (let x = hTile.gx; x < hTile.gx + hTile.c - 1; x++) {
          innerGapW += colGaps[x];
          pw += colGaps[x];
        }

        const innerGapH = GAP * (hTile.r - 1);
        const exactTargetH = pw / hTile.ratio;
        adjustTracksWithinSlices(
          rowHeights,
          hTile.gy,
          hTile.gy + hTile.r,
          Math.max(hTile.r * minRatioRowTrack, exactTargetH - innerGapH),
          rowSlices,
          otherHeroRows,
          minRatioRowTrack
        );

        let ph = innerGapH;
        for (let y = hTile.gy; y < hTile.gy + hTile.r; y++) ph += rowHeights[y];
        if (Math.abs(pw / Math.max(1, ph) - hTile.ratio) > 0.0005) {
          const exactTargetW = ph * hTile.ratio;
          adjustTracksWithinSlices(
            colWidths,
            hTile.gx,
            hTile.gx + hTile.c,
            Math.max(hTile.c * minRatioColTrack, exactTargetW - innerGapW),
            colSlices,
            otherHeroCols,
            minRatioColTrack
          );
        }
      }
    }
  }

  if (activeTarget) {
    if (isNarrowZoom) {
      let zw = W;
      let zh = zw / activeTarget.ratio;
      if (zh > H) {
        zh = H;
        zw = zh * activeTarget.ratio;
      }
      applyExactTileTracks(activeTarget, zw, zh, true);
    } else {
      let zw = W * 0.86;
      let zh = zw / activeTarget.ratio;
      if (zh > H * 0.86) {
        zh = H * 0.86;
        zw = zh * activeTarget.ratio;
      }
      applyExactTileTracks(activeTarget, zw, zh, false);
    }
  }

  const colX: number[] = [];
  let cx = 0;
  for (let x = 0; x < cols; x++) {
    colX.push(cx);
    cx += colWidths[x] + (x < cols - 1 ? colGaps[x] : 0);
  }

  const rowY: number[] = [];
  let cy = 0;
  for (let y = 0; y < rows; y++) {
    rowY.push(cy);
    cy += rowHeights[y] + GAP;
  }

  let reservedRect: ReservedRect | null = null;
  if (reserved && activeTarget === null) {
    let rw = 0;
    for (let x = reserved.gx; x < reserved.gx + reserved.c; x++) rw += colWidths[x];
    for (let x = reserved.gx; x < reserved.gx + reserved.c - 1; x++) rw += colGaps[x];

    let rh = GAP * (reserved.r - 1);
    for (let y = reserved.gy; y < reserved.gy + reserved.r; y++) rh += rowHeights[y];

    reservedRect = {
      x: colX[reserved.gx],
      y: rowY[reserved.gy],
      w: rw,
      h: rh,
    };
  }

  const rects = placed.map((p) => {
    let pw = 0;
    for (let x = p.gx; x < p.gx + p.c; x++) pw += colWidths[x];
    for (let x = p.gx; x < p.gx + p.c - 1; x++) pw += colGaps[x];

    let ph = 0;
    for (let y = p.gy; y < p.gy + p.r; y++) ph += rowHeights[y];
    ph += GAP * (p.r - 1);

    return {
      id: p.id,
      x: colX[p.gx],
      y: rowY[p.gy],
      w: pw,
      h: ph,
    };
  });

  const finalHeroHeights: number[] = [];
  heroPlacements.forEach((hTile) => {
    const r = rects.find((item) => item.id === hTile.id);
    if (r) finalHeroHeights.push(r.h);
  });
  finalHeroHeights.sort((a, b) => a - b);
  const measuredHeroH =
    finalHeroHeights.length > 0 ? finalHeroHeights[Math.floor(finalHeroHeights.length / 2)] : squareSize;

  return {
    rects,
    reservedRect,
    heroHeight: reservedRect ? Math.round(reservedRect.h) : Math.round(measuredHeroH),
  };
}
