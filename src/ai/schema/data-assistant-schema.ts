import { z } from 'zod';

export const AskGunnarInputSchema = z.object({
  question: z.string().describe("The user's question about the application's facility data."),
});
export type AskGunnarInput = z.infer<typeof AskGunnarInputSchema>;

export const AskGunnarOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type AskGunnarOutput = z.infer<typeof AskGunnarOutputSchema>;
