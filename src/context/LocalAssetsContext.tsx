import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import publicManifest, { type PublicImageEntry } from 'virtual:public-images-manifest';
import {
  getBaseName,
  isTileFilename,
  parseTileMetadata,
  PORTFOLIO_IMAGES,
  type PortfolioImage,
} from '../data/portfolio';

interface LocalAssetsContextValue {
  portfolioItems: PortfolioImage[];
  resolveAssetSrc: (defaultPath: string) => string;
  hasLocalAssets: boolean;
  isLiveLinked: boolean;
  localCount: number;
  isDraggingFiles: boolean;
  openFolderPicker: () => void;
  clearLocalAssets: () => void;
  markServerAssetLoaded: () => void;
  hasServerAssets: boolean;
}

const LocalAssetsContext = createContext<LocalAssetsContextValue | null>(null);

const DB_NAME = 'lg-portfolio-local-assets';
const LEGACY_V2_DB_NAME = 'lg-portfolio-local-assets-v2';
const STORE_NAME = 'files';

function openAssetsDb(dbName = DB_NAME): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(dbName, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveFilesToDb(entries: Array<[string, Blob]>): Promise<void> {
  try {
    const db = await openAssetsDb(DB_NAME);
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    for (const [key, blob] of entries) {
      store.put(blob, key);
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB errors in restricted contexts
  }
}

async function readDbPairs(dbName: string): Promise<Array<[string, Blob]>> {
  try {
    const db = await openAssetsDb(dbName);
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.close();
      return [];
    }
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();
    const result = await new Promise<Array<[string, Blob]>>((resolve, reject) => {
      tx.oncomplete = () => {
        const keys = keysReq.result as string[];
        const vals = valsReq.result as Blob[];
        const pairs: Array<[string, Blob]> = [];
        for (let i = 0; i < keys.length; i++) {
          if (vals[i] instanceof Blob) {
            pairs.push([String(keys[i]), vals[i]]);
          }
        }
        resolve(pairs);
      };
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return result;
  } catch {
    return [];
  }
}

async function loadFilesFromDb(): Promise<Array<[string, Blob]>> {
  const v2Pairs = await readDbPairs(LEGACY_V2_DB_NAME);
  if (v2Pairs.length > 0) {
    await saveFilesToDb(v2Pairs);
    return v2Pairs;
  }
  return readDbPairs(DB_NAME);
}

async function clearFilesFromDb(): Promise<void> {
  for (const name of [DB_NAME, LEGACY_V2_DB_NAME]) {
    try {
      const db = await openAssetsDb(name);
      if (db.objectStoreNames.contains(STORE_NAME)) {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
      }
      db.close();
    } catch {
      // Ignore
    }
  }
}

function getFileKey(pathOrName: string): string {
  const clean = pathOrName.split('?')[0].split('#')[0];
  const base = clean.split('/').pop() ?? clean;
  return base.trim().toLowerCase();
}

function isSupportedAssetFile(name: string): boolean {
  if (name.startsWith('.')) return false;
  return /\.(jpe?g|png|webp|svg|gif|avif)$/i.test(name);
}

async function collectFilesFromEntry(entry: FileSystemEntry): Promise<File[]> {
  if (entry.name.startsWith('.')) return [];
  if (entry.isFile) {
    return new Promise((resolve) => {
      (entry as FileSystemFileEntry).file(
        (file) => resolve([file]),
        () => resolve([])
      );
    });
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    const allEntries: FileSystemEntry[] = [];
    const readBatch = (): Promise<void> =>
      new Promise((resolve) => {
        reader.readEntries(
          async (batch) => {
            if (batch.length === 0) {
              resolve();
            } else {
              allEntries.push(...batch);
              await readBatch();
              resolve();
            }
          },
          () => resolve()
        );
      });
    await readBatch();
    const nested = await Promise.all(allEntries.map(collectFilesFromEntry));
    return nested.flat();
  }
  return [];
}

const KNOWN_BY_CODE = new Map<string, PortfolioImage>(
  PORTFOLIO_IMAGES.map((item) => [item.code.toUpperCase(), item])
);

function measureBlobImage(
  filename: string,
  blobUrl: string
): Promise<{ w: number; h: number; ratio: number; color: string; isLight: boolean }> {
  const code = getBaseName(filename).toUpperCase();
  const known = KNOWN_BY_CODE.get(code);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || known?.w || 1600;
      const h = img.naturalHeight || known?.h || 1200;
      const ratio = w / Math.max(1, h);

      let color = known?.color ?? 'rgb(52, 54, 58)';
      let isLight = false;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 16, 16);
          const data = ctx.getImageData(0, 0, 16, 16).data;
          let r = 0;
          let g = 0;
          let b = 0;
          let whitePixels = 0;
          const pxCount = data.length / 4;
          for (let i = 0; i < data.length; i += 4) {
            const pr = data[i];
            const pg = data[i + 1];
            const pb = data[i + 2];
            r += pr;
            g += pg;
            b += pb;
            if (pr >= 228 && pg >= 228 && pb >= 228) whitePixels += 1;
          }
          const avgR = Math.round(r / pxCount);
          const avgG = Math.round(g / pxCount);
          const avgB = Math.round(b / pxCount);
          if (!known) {
            color = `rgb(${avgR}, ${avgG}, ${avgB})`;
          }
          const avgLum = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;
          isLight = avgLum >= 0.85 || whitePixels / pxCount >= 0.62;
        }
      } catch {
        // Keep defaults
      }
      resolve({ w, h, ratio, color, isLight });
    };
    img.onerror = () => {
      resolve({
        w: known?.w ?? 1600,
        h: known?.h ?? 1200,
        ratio: known?.ratio ?? 4 / 3,
        color: known?.color ?? 'rgb(52, 54, 58)',
        isLight: false,
      });
    };
    img.src = blobUrl;
  });
}

async function readDirectoryHandleFiles(dirHandle: FileSystemDirectoryHandle): Promise<File[]> {
  const files: File[] = [];
  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file') {
      const file = await (entry as FileSystemFileHandle).getFile();
      if (isSupportedAssetFile(file.name)) {
        files.push(file);
      }
    } else if (entry.kind === 'directory' && !entry.name.startsWith('.')) {
      const subFiles = await readDirectoryHandleFiles(entry as FileSystemDirectoryHandle);
      files.push(...subFiles);
    }
  }
  return files;
}

function buildItemsFromManifestEntries(entries: Array<string | PublicImageEntry>): PortfolioImage[] {
  const result: PortfolioImage[] = [];
  for (const entry of entries) {
    const filename = typeof entry === 'string' ? entry : entry.filename;
    if (!isTileFilename(filename)) continue;
    const known = KNOWN_BY_CODE.get(getBaseName(filename).toUpperCase());
    const { code, tier, caption } = parseTileMetadata(filename);
    const w = (typeof entry !== 'string' && entry.w) || known?.w || 1600;
    const h = (typeof entry !== 'string' && entry.h) || known?.h || 1200;
    const ratio = w / Math.max(1, h);
    const src = typeof entry === 'string' ? `images/${encodeURIComponent(filename)}` : entry.src;
    const thumbSrc = typeof entry === 'string' ? undefined : entry.thumbSrc;
    result.push({
      id: result.length,
      src,
      thumbSrc,
      alt: filename,
      code,
      w,
      h,
      ratio,
      tier,
      color: known?.color ?? 'rgb(72, 74, 78)',
      isLight: known?.isLight ?? false,
      caption,
    });
  }
  return result;
}

const BUILD_TIME_ITEMS: PortfolioImage[] = buildItemsFromManifestEntries(
  Array.isArray(publicManifest?.files) ? publicManifest.files : []
);

export function LocalAssetsProvider({ children }: { children: ReactNode }) {
  const [assetUrls, setAssetUrls] = useState<Map<string, string>>(() => new Map());
  const [localPortfolioItems, setLocalPortfolioItems] = useState<PortfolioImage[] | null>(null);
  const [serverPortfolioItems, setServerPortfolioItems] = useState<PortfolioImage[] | null>(() =>
    BUILD_TIME_ITEMS.length > 0 ? BUILD_TIME_ITEMS : null
  );
  const [serverLogoMap, setServerLogoMap] = useState<{
    logoFile?: string | null;
    projectLogos?: Record<string, string>;
  }>(() => ({
    logoFile: publicManifest?.logoFile ?? null,
    projectLogos: publicManifest?.projectLogos ?? {},
  }));
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [hasServerAssets, setHasServerAssets] = useState(() => BUILD_TIME_ITEMS.length > 0);
  const [liveDirHandle, setLiveDirHandle] = useState<FileSystemDirectoryHandle | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<Map<string, string>>(assetUrls);
  const lastSignatureRef = useRef<string>('');
  const applyEpochRef = useRef(0);

  useEffect(() => {
    urlsRef.current = assetUrls;
  }, [assetUrls]);

  const applyNamedBlobs = useCallback(
    async (pairs: Array<[string, Blob]>, persist: boolean) => {
      const epoch = ++applyEpochRef.current;
      const nextUrlMap = new Map<string, string>();
      const validPairs: Array<[string, Blob]> = [];

      for (const [originalName, blob] of pairs) {
        const key = getFileKey(originalName);
        if (!key || !isSupportedAssetFile(key)) continue;
        if (!nextUrlMap.has(key)) {
          nextUrlMap.set(key, URL.createObjectURL(blob));
          validPairs.push([originalName, blob]);
        }
      }

      if (validPairs.length === 0) return;

      const tileEntries = validPairs
        .filter(([name]) => isTileFilename(name))
        .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

      const measured = await Promise.all(
        tileEntries.map(async ([name], idx) => {
          const key = getFileKey(name);
          const blobUrl = nextUrlMap.get(key) ?? '';
          const { code, tier, caption } = parseTileMetadata(name);
          const metrics = await measureBlobImage(name, blobUrl);
          return {
            id: idx,
            src: blobUrl,
            alt: name,
            code,
            w: metrics.w,
            h: metrics.h,
            ratio: metrics.ratio,
            tier,
            color: metrics.color,
            isLight: metrics.isLight,
            caption,
          } satisfies PortfolioImage;
        })
      );

      if (epoch !== applyEpochRef.current) {
        nextUrlMap.forEach((url) => URL.revokeObjectURL(url));
        return;
      }

      const oldUrls = Array.from(urlsRef.current.values());
      setAssetUrls(nextUrlMap);
      setLocalPortfolioItems(measured);

      if (oldUrls.length > 0) {
        window.setTimeout(() => {
          oldUrls.forEach((url) => URL.revokeObjectURL(url));
        }, 500);
      }

      if (persist) {
        void saveFilesToDb(validPairs);
      }
    },
    []
  );

  // Restore previously loaded local assets on mount, or load manifest.json only if build-time manifest was empty
  useEffect(() => {
    let cancelled = false;
    void loadFilesFromDb().then(async (pairs) => {
      if (cancelled) return;
      if (pairs.length > 0) {
        void applyNamedBlobs(pairs, false);
        return;
      }

      if (BUILD_TIME_ITEMS.length > 0) return;

      try {
        const res = await fetch('images/manifest.json');
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          files?: Array<string | PublicImageEntry>;
          logoFile?: string | null;
          projectLogos?: Record<string, string>;
        };
        if (cancelled) return;
        setServerLogoMap({
          logoFile: data.logoFile ?? null,
          projectLogos: data.projectLogos ?? {},
        });
        const items = buildItemsFromManifestEntries(Array.isArray(data.files) ? data.files : []);
        if (items.length > 0) {
          setServerPortfolioItems(items);
          setHasServerAssets(true);
        }
      } catch {
        // Ignore when manifest.json is not present
      }
    });
    return () => {
      cancelled = true;
    };
  }, [applyNamedBlobs]);

  const ingestFiles = useCallback(
    (files: File[]) => {
      const pairs: Array<[string, Blob]> = [];
      for (const file of files) {
        const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath ?? '';
        if (relPath && relPath.split('/').some((seg) => seg.startsWith('.'))) continue;
        if (!isSupportedAssetFile(file.name)) continue;
        pairs.push([file.name, file]);
      }
      if (pairs.length > 0) {
        void applyNamedBlobs(pairs, true);
      }
    },
    [applyNamedBlobs]
  );

  // Poll FileSystemDirectoryHandle automatically if live-linked
  useEffect(() => {
    if (!liveDirHandle) return;

    let cancelled = false;
    const syncHandle = async () => {
      try {
        const files = await readDirectoryHandleFiles(liveDirHandle);
        if (cancelled) return;
        const signature = files
          .map((f) => `${f.name}:${f.size}:${f.lastModified}`)
          .sort()
          .join('|');
        if (signature !== lastSignatureRef.current) {
          lastSignatureRef.current = signature;
          ingestFiles(files);
        }
      } catch {
        // Ignore transient permission errors
      }
    };

    const interval = window.setInterval(() => {
      void syncHandle();
    }, 1500);
    const onFocus = () => void syncHandle();
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [liveDirHandle, ingestFiles]);

  // Global drag-and-drop for Mac folder or image files
  useEffect(() => {
    let dragCounter = 0;

    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      dragCounter += 1;
      setIsDraggingFiles(true);
    };

    const onDragOver = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
    };

    const onDragLeave = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      dragCounter = Math.max(0, dragCounter - 1);
      if (dragCounter === 0) setIsDraggingFiles(false);
    };

    const onDrop = async (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setIsDraggingFiles(false);
      setLiveDirHandle(null);

      const items = e.dataTransfer?.items;
      if (items && items.length > 0) {
        const entries: FileSystemEntry[] = [];
        for (let i = 0; i < items.length; i++) {
          const entry = items[i].webkitGetAsEntry?.();
          if (entry) entries.push(entry);
        }
        if (entries.length > 0) {
          const collected = await Promise.all(entries.map(collectFilesFromEntry));
          ingestFiles(collected.flat());
          return;
        }
      }

      if (e.dataTransfer?.files?.length) {
        ingestFiles(Array.from(e.dataTransfer.files));
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);

    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [ingestFiles]);

  const openFolderPicker = useCallback(async () => {
    const picker = (
      window as Window & {
        showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
      }
    ).showDirectoryPicker;

    if (typeof picker === 'function') {
      try {
        const handle = await picker({ mode: 'read' });
        const files = await readDirectoryHandleFiles(handle);
        lastSignatureRef.current = files
          .map((f) => `${f.name}:${f.size}:${f.lastModified}`)
          .sort()
          .join('|');
        setLiveDirHandle(handle);
        ingestFiles(files);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Cross-origin iframe security error -> fall through to webkitdirectory input
      }
    }

    inputRef.current?.click();
  }, [ingestFiles]);

  const clearLocalAssets = useCallback(() => {
    const oldUrls = Array.from(urlsRef.current.values());
    setLiveDirHandle(null);
    lastSignatureRef.current = '';
    setLocalPortfolioItems(null);
    setAssetUrls(new Map());
    if (oldUrls.length > 0) {
      window.setTimeout(() => {
        oldUrls.forEach((url) => URL.revokeObjectURL(url));
      }, 300);
    }
    void clearFilesFromDb();
  }, []);

  const markServerAssetLoaded = useCallback(() => {
    setHasServerAssets(true);
  }, []);

  const resolveAssetSrc = useCallback(
    (defaultPath: string) => {
      const key = getFileKey(defaultPath);
      const exact = assetUrls.get(key);
      if (exact) return exact;

      if (key === 'logo_gl.svg') {
        for (const [k, url] of assetUrls.entries()) {
          if (/^[a-z]_logo\b/i.test(k)) continue;
          if (/logo|monogram|emblem|wordmark/i.test(k) || /\.svg$/i.test(k)) {
            return url;
          }
        }
        for (const [k, url] of assetUrls.entries()) {
          if (/^(?:g[_-]?l|l[_-]?g)(?:[_-][a-z]+)*\./i.test(k)) {
            return url;
          }
        }
      }

      if (key === 't_logo.svg') {
        for (const [k, url] of assetUrls.entries()) {
          if (/^(?:t[_-]?logo|transylvania.*logo)\b/i.test(k) || k === 't.svg') {
            return url;
          }
        }
      }

      if (key === 'f_logo.svg') {
        for (const [k, url] of assetUrls.entries()) {
          if (/^(?:[fb][_-]?logo|bristol.*logo)\b/i.test(k) || k === 'f.svg' || k === 'b.svg') {
            return url;
          }
        }
      }

      if (key === 'p_logo.svg') {
        for (const [k, url] of assetUrls.entries()) {
          if (/^(?:p[_-]?logo|union.*logo|europe.*logo)\b/i.test(k) || k === 'p.svg') {
            return url;
          }
        }
      }

      if (key === 'logo_gl.svg' && serverLogoMap.logoFile) {
        return `images/${encodeURIComponent(serverLogoMap.logoFile)}`;
      }
      if (key === 'p_logo.svg' && serverLogoMap.projectLogos?.p) {
        return `images/${encodeURIComponent(serverLogoMap.projectLogos.p)}`;
      }
      if (key === 't_logo.svg' && serverLogoMap.projectLogos?.t) {
        return `images/${encodeURIComponent(serverLogoMap.projectLogos.t)}`;
      }
      if (key === 'f_logo.svg' && serverLogoMap.projectLogos?.f) {
        return `images/${encodeURIComponent(serverLogoMap.projectLogos.f)}`;
      }

      return defaultPath;
    },
    [assetUrls, serverLogoMap]
  );

  const portfolioItems = useMemo(
    () => localPortfolioItems ?? serverPortfolioItems ?? PORTFOLIO_IMAGES,
    [localPortfolioItems, serverPortfolioItems]
  );

  const value = useMemo<LocalAssetsContextValue>(
    () => ({
      portfolioItems,
      resolveAssetSrc,
      hasLocalAssets: localPortfolioItems !== null,
      isLiveLinked: liveDirHandle !== null,
      localCount: portfolioItems.length,
      isDraggingFiles,
      openFolderPicker: () => {
        void openFolderPicker();
      },
      clearLocalAssets,
      markServerAssetLoaded,
      hasServerAssets,
    }),
    [
      portfolioItems,
      resolveAssetSrc,
      localPortfolioItems,
      liveDirHandle,
      isDraggingFiles,
      openFolderPicker,
      clearLocalAssets,
      markServerAssetLoaded,
      hasServerAssets,
    ]
  );

  return (
    <LocalAssetsContext.Provider value={value}>
      {children}
      <input
        ref={inputRef}
        type="file"
        multiple
        webkitdirectory=""
        accept="image/*,.svg"
        className="hidden"
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          if (files.length > 0) {
            setLiveDirHandle(null);
            ingestFiles(files);
          }
          e.target.value = '';
        }}
      />
    </LocalAssetsContext.Provider>
  );
}

export function useLocalAssets(): LocalAssetsContextValue {
  const ctx = useContext(LocalAssetsContext);
  if (!ctx) {
    throw new Error('useLocalAssets must be used inside LocalAssetsProvider');
  }
  return ctx;
}
