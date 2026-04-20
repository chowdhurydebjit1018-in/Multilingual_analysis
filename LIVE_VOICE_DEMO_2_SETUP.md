# Live Voice Demo 2 Setup (Zero STT Hinglish)

This project now uses:
- `shunyalabs/zero-stt-hinglish`
- Proxy server at `http://localhost:8787`
- Frontend page: `Live Voice 2` (microphone transcription)

## 1) Prerequisites

1. Model folder cloned/downloaded at `live-voice-demo-2/`.
2. Node dependencies installed.
3. Internet access for Hugging Face inference API.

## 2) Environment

Use `.env.local`:

```env
VITE_VOXTRAL_PROXY_URL=http://localhost:8787
VOXTRAL_PROXY_PORT=8787
ZERO_STT_MODEL=shunyalabs/zero-stt-hinglish
# Required for Hugging Face router inference
HF_TOKEN=
```

## 3) Start services

From project root:

```bash
npm install
npm run api:voxtral
npm run dev
```

## 4) Use feature

1. Open app and navigate to Live Voice 2.
2. Press the mic button and speak in Hinglish.
3. Press stop to process transcription.
4. If proxy or model endpoint is unavailable, Deepgram fallback is used when API key exists.

## Troubleshooting

- If status says server unavailable, verify `npm run api:voxtral` is running.
- Set `HF_TOKEN` in `.env.local` or the proxy will receive 401 from Hugging Face router.
- If mic capture fails, use latest Chrome or Edge and allow microphone permission.
