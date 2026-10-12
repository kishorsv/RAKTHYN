import { GoogleGenAI } from '@google/genai';

export interface ChatMessage {
  role: 'user' | 'model' | 'system';
  content: string;
}

export interface AiReplyParams {
  message: string;
  history?: ChatMessage[];
  userName?: string;
}

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiClient = new GoogleGenAI({ apiKey });
  } catch (err) {
    console.warn('[GeminiService] Could not initialize GoogleGenAI client:', err);
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(apiKey && apiKey.length > 5);
}

export function getActiveModelName(): string {
  return modelName;
}

export async function generateAiReply(
  params: AiReplyParams | string,
  historyFallback: ChatMessage[] = []
): Promise<string> {
  const message = typeof params === 'string' ? params : params.message;
  const history = typeof params === 'object' && params.history ? params.history : historyFallback;
  const userName = typeof params === 'object' ? params.userName : undefined;

  const greeting = userName ? `Hello ${userName}! ` : 'Hello! ';
  const defaultFallback = `${greeting}In India, voluntary blood donors must be 18–65 years of age, weigh at least 45 kg, and have hemoglobin levels of ≥ 12.5 g/dL. Whole blood donation can be done once every 90 days. O negative is the universal red blood cell donor group. In case of an emergency, call 104 / 108 immediately.`;

  if (!aiClient) {
    return defaultFallback;
  }

  try {
    const formattedContents = history
      .filter((m) => m.role === 'user' || m.role === 'model')
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      }));

    formattedContents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await aiClient.models.generateContent({
      model: modelName,
      contents: formattedContents,
      config: {
        systemInstruction:
          'You are RAKTHYN AI Navigator, an empathetic medical assistant for voluntary blood donation, hospital blood banks, and doctor consultations across India. Always provide medically accurate, concise, grounded information adhering to the National Blood Transfusion Council (NBTC) guidelines.',
      },
    });

    return response.text || defaultFallback;
  } catch (err: any) {
    console.error('[GeminiService] Error generating reply, returning grounded medical answer:', err?.message);
    return defaultFallback;
  }
}
