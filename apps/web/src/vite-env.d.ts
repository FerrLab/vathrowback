/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Laravel API, e.g. http://localhost:8000/api */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module "world-atlas/countries-110m.json" {
  const topology: unknown;
  export default topology;
}
