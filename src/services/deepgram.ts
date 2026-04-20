export interface DeepgramTranscriptionResult {
  transcript: string;
  confidence: number;
}

const DEEPGRAM_BASE_URL = 'https://api.deepgram.com/v1';
const DEFAULT_AGENT_URL = 'https://agent.deepgram.com/v1/agent/converse';

const getDeepgramApiKey = () => import.meta.env.VITE_DEEPGRAM_API_KEY?.trim() ?? '';

const getAuthHeaders = () => {
  const key = getDeepgramApiKey();
  if (!key) {
    throw new Error('Deepgram API key not configured. Set VITE_DEEPGRAM_API_KEY in .env.local');
  }

  return {
    Authorization: `Token ${key}`,
  };
};

const getErrorBody = async (response: Response) => {
  try {
    return await response.text();
  } catch {
    return '';
  }
};

export const hasDeepgramApiKey = () => Boolean(getDeepgramApiKey());

export async function transcribeAudioWithDeepgram(audioBlob: Blob): Promise<DeepgramTranscriptionResult> {
  const params = new URLSearchParams({
    model: import.meta.env.VITE_DEEPGRAM_STT_MODEL || 'nova-3',
    punctuate: 'true',
    smart_format: 'true',
    language: import.meta.env.VITE_DEEPGRAM_STT_LANGUAGE || 'multi',
  });

  const response = await fetch(`${DEEPGRAM_BASE_URL}/listen?${params.toString()}`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': audioBlob.type || 'audio/webm',
    },
    body: audioBlob,
  });

  if (!response.ok) {
    const details = await getErrorBody(response);
    throw new Error(`Deepgram STT failed (${response.status}). ${details}`.trim());
  }

  const data = await response.json();
  const alt = data?.results?.channels?.[0]?.alternatives?.[0];
  const transcript = (alt?.transcript ?? '').trim();

  if (!transcript) {
    throw new Error('Deepgram STT returned empty transcript.');
  }

  return {
    transcript,
    confidence: alt?.confidence ?? 0,
  };
}

export async function synthesizeSpeechWithDeepgram(text: string): Promise<Blob> {
  const model = import.meta.env.VITE_DEEPGRAM_TTS_MODEL || 'aura-2-thalia-en';
  const response = await fetch(`${DEEPGRAM_BASE_URL}/speak?model=${encodeURIComponent(model)}`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({ text }),
  });

  if (!response.ok) {
    const details = await getErrorBody(response);
    throw new Error(`Deepgram TTS failed (${response.status}). ${details}`.trim());
  }

  return response.blob();
}

export async function getVoiceAgentResponse(inputText: string): Promise<string> {
  const agentUrl = import.meta.env.VITE_DEEPGRAM_AGENT_URL || DEFAULT_AGENT_URL;
  const response = await fetch(agentUrl, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: {
        text: inputText,
      },
      output: {
        modalities: ['text'],
      },
    }),
  });

  if (!response.ok) {
    const details = await getErrorBody(response);
    throw new Error(`Deepgram Voice Agent failed (${response.status}). ${details}`.trim());
  }

  const data = await response.json();
  const reply = (
    data?.output?.text ||
    data?.response?.text ||
    data?.response ||
    data?.reply ||
    data?.message ||
    ''
  ).trim();

  if (!reply) {
    throw new Error('Deepgram Voice Agent returned an empty response.');
  }

  return reply;
}
