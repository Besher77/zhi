/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY?: string;
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Moyasar Payment Form (loaded from CDN in index.html) */
interface MoyasarGlobal {
  init: (opts: Record<string, unknown>) => void;
}

interface Window {
  Moyasar?: MoyasarGlobal;
}
