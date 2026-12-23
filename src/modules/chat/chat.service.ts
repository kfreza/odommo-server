import { ApiError, ThinkingLevel } from "@google/genai";
import { env } from "../../config/env";
import { gemini } from "../../config/gemini";
import { AppError } from "../../utils/app-error";
import { SYSTEM_PROMPT } from "./chat.prompt";
import type { ChatInput } from "./chat.validation";

const TIMEOUT_MS = 20_000;
const NO_ANSWER =
  "Sorry, I could not answer that. Please ask me something about blood donation, or talk to a doctor or your nearest blood bank.";

export const askAssistant = async ({ messages }: ChatInput) => {
  if (!gemini) throw new AppError(503, "The assistant is not available right now. Please try again later.");

  try {
    const response = await gemini.models.generateContent({
      model: env.aiModel,
      contents: messages.map(({ role, content }) => ({
        role: role === "assistant" ? "model" : "user",
        parts: [{ text: content }],
      })),
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 1000, // includes the model's thinking, so more than the short answer needs
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      },
    });
    // Empty when Gemini's own safety filter stops the answer
    return { reply: response.text?.trim() || NO_ANSWER };
  } catch (error) {
    // Details go to the server log only; they can contain account information
    console.error("Gemini request failed:", error instanceof Error ? error.message : error);
    if (error instanceof ApiError && error.status === 429) {
      throw new AppError(429, "The assistant is busy right now. Please try again in a minute.");
    }
    throw new AppError(502, "The assistant could not answer. Please try again.");
  }
};
