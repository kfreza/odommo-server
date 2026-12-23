import { ApiError, ThinkingLevel } from "@google/genai";
import { env } from "../../config/env";
import { gemini } from "../../config/gemini";
import { AppError } from "../../utils/app-error";
import { SYSTEM_PROMPT } from "./chat.prompt";
import type { ChatInput } from "./chat.validation";

// Asked in order. The free tier counts each model separately and one is sometimes overloaded,
// so the second usually still answers.
const MODELS = [...new Set([env.aiModel, "gemini-3.1-flash-lite"])];
const TIMEOUT_MS = 12_000; // per model

const NO_ANSWER =
  "Sorry, I could not answer that. Please ask me something about blood donation, or talk to a doctor or your nearest blood bank.";

// A wrong key or a bad request fails the same way on every model; being busy or slow does not
const isWorthRetrying = (error: unknown) => !(error instanceof ApiError) || error.status === 429 || error.status >= 500;

const generateReply = async (ai: NonNullable<typeof gemini>, model: string, messages: ChatInput["messages"]) => {
  const response = await ai.models.generateContent({
    model,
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
  return response.text?.trim() || NO_ANSWER;
};

export const askAssistant = async ({ messages }: ChatInput) => {
  if (!gemini) throw new AppError(503, "The assistant is not available right now. Please try again later.");

  let lastError: unknown;
  for (const model of MODELS) {
    try {
      return { reply: await generateReply(gemini, model, messages) };
    } catch (error) {
      lastError = error;
      // Details go to the server log only; they can contain account information
      console.error(`${model} failed:`, error instanceof ApiError ? `status ${error.status}` : error);
      if (!isWorthRetrying(error)) break;
    }
  }

  if (lastError instanceof ApiError && (lastError.status === 429 || lastError.status === 503)) {
    throw new AppError(429, "The assistant is busy right now. Please try again in a minute.");
  }
  throw new AppError(502, "The assistant could not answer. Please try again.");
};
