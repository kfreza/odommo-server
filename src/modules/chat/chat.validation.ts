import { z } from "zod";

const MAX_QUESTION_LENGTH = 500;
const MAX_MESSAGES = 20;

const messageSchema = z.object({
  role: z.enum(["user", "assistant"], "Invalid message role"),
  content: z.string("Message is required").trim().min(1, "Please write a question").max(4000, "Message is too long"),
});

// The conversation so far, oldest first. The server stores nothing, so the client sends it every time.
export const chatSchema = z
  .object({
    messages: z
      .array(messageSchema)
      .min(1, "Please write a question")
      .max(MAX_MESSAGES, "This conversation is too long. Please start a new one."),
  })
  .refine(({ messages }) => messages[messages.length - 1]?.role === "user", {
    path: ["messages"],
    message: "The last message must be a question",
  })
  .refine(
    ({ messages }) => messages.every(({ role, content }) => role !== "user" || content.length <= MAX_QUESTION_LENGTH),
    { path: ["messages"], message: `Please keep questions under ${MAX_QUESTION_LENGTH} characters` },
  );

export type ChatInput = z.infer<typeof chatSchema>;
