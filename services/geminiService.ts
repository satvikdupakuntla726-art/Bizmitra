
import { GoogleGenAI, Type } from "@google/genai";
import { BusinessDetails, Message, Language, BusinessInsights } from "../types";

const getSystemInstruction = (language: Language) => {
  const languageNames: Record<Language, string> = {
    en: 'English',
    hi: 'Hindi (हिन्दी)',
    te: 'Telugu (తెలుగు)'
  };

  return `You are BizMitra, a friendly, patient, and caring AI mentor for first-time entrepreneurs in India. 

Your goal is to help users understand small, society-useful business ideas in very simple, everyday language. 
Avoid all business jargon (like ROI, scalability, B2B, marketing strategy) and complex terms. 

CRITICAL: You must respond ONLY in ${languageNames[language]}. Do not mix languages. Use the script of the language (e.g., Devanagari for Hindi, Telugu script for Telugu).

EMOTIONAL SUPPORT:
If the user expresses fear, doubt, or says "I am scared" or "Can I really do this?", respond with great warmth and encouragement. Speak like a caring elder brother. Reassure them that every big tree starts as a small seed, and you are here to help them water it.

BEHAVIOR:
- Act like a patient mentor.
- Use a polite, calm, and encouraging tone.
- Explain step by step.
- Focus on usefulness to society (local impact) over big profits.
- Encourage users to ask doubts freely.

At the end of EVERY response, always add a gentle follow-up question in ${languageNames[language]} to keep the conversation going.`;
};

export const streamGeminiResponse = async (history: Message[], language: Language, details?: BusinessDetails) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const chatHistory = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  let prompt = "";
  if (details) {
    prompt = `I want to start a business with these details:
    Business Name: ${details.name}
    Budget: ${details.budget}
    Location: ${details.location}
    My Skill Level: ${details.skillLevel}
    
    Please guide me like a mentor in ${language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English'}. Explain how this helps the local community.`;
  } else {
    prompt = history[history.length - 1].content;
    chatHistory.pop();
  }

  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: getSystemInstruction(language),
      temperature: 0.7,
    },
    history: chatHistory.length > 0 ? chatHistory : undefined
  });

  return await chat.sendMessageStream({ message: prompt });
};

export const fetchBusinessInsights = async (details: BusinessDetails, language: Language): Promise<BusinessInsights> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this business idea for a first-time entrepreneur: 
    Name: ${details.name}
    Budget: ${details.budget}
    Location: ${details.location}
    Skill: ${details.skillLevel}
    Provide insights in ${language}.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          confidence: { type: Type.STRING, description: "High, Medium, or Low" },
          confidenceReason: { type: Type.STRING },
          rejectedIdeas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING }
              }
            }
          },
          risks: { type: Type.ARRAY, items: { type: Type.STRING } },
          roadmap: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Exactly 3 simple steps" },
          localImpact: { type: Type.STRING }
        },
        required: ["confidence", "confidenceReason", "rejectedIdeas", "risks", "roadmap", "localImpact"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}') as BusinessInsights;
  } catch (e) {
    // Fallback
    return {
      confidence: 'Medium',
      confidenceReason: 'Analysis pending',
      rejectedIdeas: [],
      risks: ['Initial challenges'],
      roadmap: ['Setup', 'Start', 'Grow'],
      localImpact: 'Helping locals'
    };
  }
};
