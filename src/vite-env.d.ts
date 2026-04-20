/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEEPGRAM_API_KEY?: string;
  readonly VITE_DEEPGRAM_STT_MODEL?: string;
  readonly VITE_DEEPGRAM_STT_LANGUAGE?: string;
  readonly VITE_DEEPGRAM_TTS_MODEL?: string;
  readonly VITE_DEEPGRAM_AGENT_URL?: string;
  readonly VITE_VOXTRAL_PROXY_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
