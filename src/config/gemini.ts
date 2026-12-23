import { GoogleGenAI } from "@google/genai";
import { env } from "./env";

// null when AI_API_KEY is not set: the rest of the API still works, only the chat answers 503
export const gemini = env.aiApiKey ? new GoogleGenAI({ apiKey: env.aiApiKey }) : null;
