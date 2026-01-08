import { z } from 'zod';

const MessageSchema = z.object({
  role: z.enum(['user', 'gunnar', 'system']),
  content: z.string(),
});

export const AskGunnarInputSchema = z.object({
  history: z.array(MessageSchema).describe("The entire conversation history between the user and the assistant."),
});
export type AskGunnarInput = z.infer<typeof AskGunnarInputSchema>;

export const AskGunnarOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type AskGunnarOutput = z.infer<typeof AskGunnarOutputSchema>;
