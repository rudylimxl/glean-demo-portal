/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GLEAN_APPLICATION_ID: string
  readonly VITE_GLEAN_API_TOKEN: string
  readonly VITE_GLEAN_SERVER_URL: string
  /** When "1", use `/glean-api` (Vite dev proxy) as serverURL to avoid CORS */
  readonly VITE_GLEAN_USE_PROXY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
