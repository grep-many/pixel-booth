/// <reference types="vite/client" />

declare module "*.glb" {
  const src: string;
  export default src;
}

interface ImportMetaEnv {
  readonly VITE_VIVERSE_APP_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
