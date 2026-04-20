const PROXY_BASE_URL = import.meta.env.VITE_VOXTRAL_PROXY_URL || 'http://localhost:8787';

export interface VoxtralHealthResult {
  ok: boolean;
  message: string;
  provider?: string;
  model?: string;
  details?: string;
}

export async function checkVoxtralHealth(): Promise<VoxtralHealthResult> {
  const response = await fetch(`${PROXY_BASE_URL}/health`);
  return response.json();
}

const blobToBase64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';

  for (let i = 0; i < bytes.length; i += 0x8000) {
    const chunk = bytes.subarray(i, i + 0x8000);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary);
};

export async function transcribeWithVoxtral(audioBlob: Blob): Promise<string> {
  const audioBase64 = await blobToBase64(audioBlob);

  const response = await fetch(`${PROXY_BASE_URL}/api/live-voice-2/transcribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      audioBase64,
      mimeType: audioBlob.type || 'audio/webm',
    }),
  });

  if (!response.ok) {
    let details = '';
    try {
      const err = await response.json();
      details = err?.details || err?.message || '';
    } catch {
      details = await response.text();
    }
    throw new Error(details || `Zero STT request failed (${response.status}).`);
  }

  const data = await response.json();
  const text = (data?.text || '').trim();
  if (!text) {
    throw new Error('Zero STT returned an empty transcription.');
  }

  return text;
}
