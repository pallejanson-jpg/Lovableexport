import { z } from 'zod';

export const AskDorisInputSchema = z.object({
  question: z.string().describe("The user's question about documents or data in the FM Access system."),
});
export type AskDorisInput = z.infer<typeof AskDorisInputSchema>;

export const AskDorisOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question, potentially including data from FM Access."),
});
export type AskDorisOutput = z.infer<typeof AskDorisOutputSchema>;
