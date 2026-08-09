/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da API (sem barra final). Vazio nesta fase — dados mockados. */
  readonly VITE_API_BASE_URL?: string;
  /** Versão da API consumida, ex.: "v1". */
  readonly VITE_API_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
