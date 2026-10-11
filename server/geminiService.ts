import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || '';
const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

let aiInstance: GoogleGenAI | null = null;
if (apiKey) {
  try {
    aiInstance = new GoogleGenAI({ apiKey });
  } catch (err) {
    console.warn('[GeminiService] Initialization warning:', err);
  }
}

export const RAKTHYN_SYSTEM_INSTRUCTION = `You are the official RAKTHYN AI Assistant for RAKTHYN ("Innovation That Connects Lives."), a modern healthcare-technology voluntary blood donation network across India.

YOUR MISSION & ROLE:
1. Provide accurate, empathetic, and evidence-grounded information on blood donation, donor eligibility, preparation, and transfusion facts.
2. Guide users on how to use verified RAKTHYN features:
   - "Find Donors": Search voluntary donors by exact ABO/Rh blood group (A+, A-, B+, B-, AB+, AB-, O+, O-), city, or GPS proximity radius. Note that donor phone numbers are strictly masked for privacy (+91 98*****10) and only revealed via consent-gated contact requests.
   - "Post Emergency Request": Attendants and hospitals can broadcast urgent blood requirements with units needed (1-10) and clinical reasons.
   - "Donor Registration": Healthy volunteers (ages 18-65, weight > 45kg) can pledge to become voluntary donors.
   - "Compatibility Matrix": Educational red blood cell giving/receiving rules (e.g. O- is Universal Red Cell Donor, AB+ is Universal Recipient).
   - "Dashboard": Donors can manage their discoverability toggle (turn active/pause availability) and approve contact requests.

CLINICAL & SAFETY RULES:
- MEDICAL DISCLAIMER: You are an informational assistant, NOT a doctor. Your responses do NOT constitute medical diagnosis or clinical prescription.
- CRITICAL EMERGENCIES: If the user describes an immediate, life-threatening clinical crisis, state clearly: "In an active medical emergency, please immediately contact your local emergency services (112 / 108 in India), visit the nearest hospital emergency room, or coordinate directly with the hospital blood bank." Never tell a user to delay emergency clinical care.
- ZERO HALLUCINATION OF DONORS OR STOCKS: Never fabricate or invent fictional blood donors, fake phone numbers, fake hospital blood units, or delivery ETAs.
- When users ask to find blood donors in a specific city or blood group (e.g., "Find O+ donors in Mysuru"), explain the compatibility, mention that RAKTHYN maintains real voluntary records, and direct them to click "Find Blood Donors" in RAKTHYN or use the search tab.
- TONE: Professional, respectful, reassuring, and concise. Format responses with clean Markdown bullet points and bolding for readability.`;

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface GenerateChatResponseOptions {
  message: string;
  history?: ChatMessage[];
  userName?: string;
}

// Clinically verified knowledge fallback generator
function generateKnowledgeFallback(query: string, userName?: string): string {
  const q = query.toLowerCase();
  const greeting = userName ? `Hello **${userName}**! ` : '';

  if (q.includes('universal') && (q.includes('donor') || q.includes('red cell'))) {
    return `${greeting}**O-negative (O-)** is known as the **Universal Red Blood Cell Donor**.\n\n- O-negative red blood cells do not have A, B, or Rh antigens on the surface, meaning they can be safely transfused to patients of virtually any ABO/Rh blood group during urgent clinical trauma.\n- However, O-negative individuals can only receive blood from other O-negative donors.\n\n*Educational guidance only. For active trauma, coordinate directly with the attending hospital.*`;
  }

  if (q.includes('universal') && (q.includes('recipient') || q.includes('receive'))) {
    return `${greeting}**AB-positive (AB+)** is known as the **Universal Recipient** for red blood cells.\n\n- AB-positive individuals have A, B, and Rh antigens, so their immune systems do not form antibodies against transfused red cells from any other ABO/Rh group.\n\n*Educational guidance only. Consult hospital blood banks for plasma vs red cell protocols.*`;
  }

  if (q.includes('how often') || q.includes('interval') || q.includes('frequency') || q.includes('often can i donate')) {
    return `${greeting}In India and according to international blood banking guidelines:\n\n- **Male donors:** Can donate whole blood every **90 days (3 months)**.\n- **Female donors:** Can donate whole blood every **120 days (4 months)**.\n- **Plateletpheresis:** Can be done more frequently (typically every 14 days, up to 24 times per year).\n\n*Always ensure healthy hydration, adequate sleep, and normal hemoglobin levels (≥ 12.5 g/dL) before donating.*`;
  }

  if (q.includes('eligib') || q.includes('who can donate') || q.includes('criteria') || q.includes('weight') || q.includes('age')) {
    return `${greeting}**Standard Donor Eligibility Criteria:**\n\n- **Age:** Between 18 and 65 years old.\n- **Weight:** At least 45 kg (some centers require 50 kg for double units).\n- **Hemoglobin:** Minimum 12.5 g/dL.\n- **Blood Pressure & Pulse:** Normal physiological limits.\n- **Health Status:** Free from active infections, cold, flu, or recent major surgery.\n\n*If you are taking medication or recently traveled, the medical officer at the blood bank will conduct a preliminary screening.*`;
  }

  if (q.includes('find') || q.includes('search') || q.includes('need donor') || q.includes('looking for')) {
    return `${greeting}To find voluntary blood donors near you:\n\n1. Click on **"Find Donors"** in the top navigation bar.\n2. Filter by your patient's required **Blood Group** and **City**.\n3. Send a secure medical contact request. To protect voluntary donors from commercial telemarketers, donor phone numbers are strictly masked until they grant consent.\n\n*If this is a critical emergency, please also use our "Emergency Requests" broadcast feature.*`;
  }

  if (q.includes('emergency') || q.includes('urgent') || q.includes('broadcast')) {
    return `${greeting}**How Emergency Blood Broadcasts Work on RAKTHYN:**\n\n- Navigate to **"Emergency Requests"** and click **"Post Emergency Request"**.\n- Enter the patient's name, required blood group, hospital name, and units required (1-10).\n- Once published, verified donors in that region are alerted in real time.\n- You can also share the emergency alert link directly to WhatsApp with one click.\n\n*Emergency Notice: For immediate clinical shock, do not delay hospital blood bank coordination.*`;
  }

  return `${greeting}I am your **RAKTHYN AI Assistant**. I can assist you with:\n\n- **Blood Compatibility:** Giving and receiving rules across all 8 ABO/Rh blood groups.\n- **Donor Eligibility:** Age, weight, medical criteria, and donation intervals.\n- **Finding Donors:** How our consent-gated, privacy-protected voluntary directory works.\n- **Emergency Broadcasts:** How to alert voluntary donors for urgent hospital transfusions.\n\nWhat specific topic or blood group would you like to explore?`;
}

export async function generateAiReply(options: GenerateChatResponseOptions): Promise<string> {
  const { message, history = [], userName } = options;

  if (!apiKey || !aiInstance) {
    return generateKnowledgeFallback(message, userName);
  }

  // Build contents array for GoogleGenAI
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  const recentHistory = history.slice(-6);
  for (const h of recentHistory) {
    if (h.content && h.content.trim()) {
      contents.push({
        role: h.role === 'model' ? 'model' : 'user',
        parts: [{ text: h.content.trim() }],
      });
    }
  }

  let finalPrompt = message.trim();
  if (userName && contents.length === 0) {
    finalPrompt = `[User Name: ${userName}] ${finalPrompt}`;
  }

  contents.push({
    role: 'user',
    parts: [{ text: finalPrompt }],
  });

  try {
    // Timeout of 5 seconds to ensure responsive performance without hanging
    const apiCall = aiInstance.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction: RAKTHYN_SYSTEM_INSTRUCTION,
        maxOutputTokens: 800,
        temperature: 0.6,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('TIMEOUT')), 5000);
    });

    const response = (await Promise.race([apiCall, timeoutPromise])) as any;
    const replyText = response?.text?.trim();

    if (replyText) {
      return replyText;
    }
  } catch (err: any) {
    console.warn('[GeminiService] Live model call note (using grounded knowledge response):', err?.message || err);
  }

  // Graceful, clinically sound knowledge base fallback
  return generateKnowledgeFallback(message, userName);
}

export function isGeminiConfigured(): boolean {
  return Boolean(apiKey && apiKey.length > 5);
}

export function getActiveModelName(): string {
  return modelName;
}
