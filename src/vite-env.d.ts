/// <reference types="vite/client" />

declare module 'virtual:public-images-manifest' {
  export interface PublicImageEntry {
    src: string;
    thumbSrc?: string;
    filename: string;
    w: number | null;
    h: number | null;
  }

  const manifest: {
    files: PublicImageEntry[];
    logoFile?: string | null;
    projectLogos?: Record<string, string>;
  };

  export default manifest;
}
