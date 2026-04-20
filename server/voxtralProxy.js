import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json({ limit: '30mb' }));

const PORT = Number(process.env.VOXTRAL_PROXY_PORT || 8787);
const HF_MODEL = process.env.ZERO_STT_MODEL || 'shunyalabs/zero-stt-hinglish';
const HF_TOKEN = process.env.HF_TOKEN || '';
const HF_INFERENCE_BASE_URL = 'https://router.huggingface.co/hf-inference/models';

app.get('/health', async (_req, res) => {
  try {
    const response = await fetch(`${HF_INFERENCE_BASE_URL}/${encodeURIComponent(HF_MODEL)}`, {
      method: 'GET',
      headers: {
        ...(HF_TOKEN ? { Authorization: `Bearer ${HF_TOKEN}` } : {}),
      },
    });

    if (!response.ok) {
      const details = await response.text();
      return res.status(502).json({ ok: false, message: `HF inference endpoint responded ${response.status}`, details });
    }

    return res.json({ ok: true, message: 'Zero STT proxy is ready', provider: 'huggingface', model: HF_MODEL });
  } catch (error) {
    return res.status(502).json({ ok: false, message: 'Could not reach Hugging Face inference endpoint', details: error instanceof Error ? error.message : String(error) });
  }
});

app.post('/api/live-voice-2/transcribe', async (req, res) => {
  const { audioBase64, mimeType = 'audio/webm' } = req.body ?? {};

  if (!audioBase64 || typeof audioBase64 !== 'string') {
    return res.status(400).json({ message: '"audioBase64" is required.' });
  }

  try {
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const upstream = await fetch(`${HF_INFERENCE_BASE_URL}/${encodeURIComponent(HF_MODEL)}`, {
      method: 'POST',
      headers: {
        'Content-Type': mimeType,
        ...(HF_TOKEN ? { Authorization: `Bearer ${HF_TOKEN}` } : {}),
      },
      body: audioBuffer,
    });

    if (!upstream.ok) {
      const details = await upstream.text();
      return res.status(502).json({ message: `Zero STT request failed with ${upstream.status}`, details });
    }

    const data = await upstream.json();
    const text = (data?.text || data?.generated_text || data?.[0]?.text || '').trim();

    if (!text) {
      return res.status(502).json({ message: 'Zero STT returned an empty transcription.', details: JSON.stringify(data) });
    }

    return res.json({
      text,
      raw: data,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to transcribe with Zero STT.', details: error instanceof Error ? error.message : String(error) });
  }
});

const server = app.listen(PORT, () => {
  console.log(`[voxtral-proxy] listening on http://localhost:${PORT}`);
  console.log(`[voxtral-proxy] provider: huggingface`);
  console.log(`[voxtral-proxy] model: ${HF_MODEL}`);
});

server.on('error', error => {
  if (error?.code === 'EADDRINUSE') {
    console.log(`[voxtral-proxy] port ${PORT} is already in use. Assuming proxy is already running.`);
    process.exit(0);
  }

  console.error('[voxtral-proxy] startup failed:', error);
  process.exit(1);
});
