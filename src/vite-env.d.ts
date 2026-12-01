/// <reference types="vite/client" />

declare module 'virtual:public-images-manifest' {
  export interface PublicImageEntry {
    src: string;
    filename: string;
    w: number | null;
    h: number | null;
  }

  const manifest: {
    files: PublicImageEntry[];
  };

  export default manifest;
}
