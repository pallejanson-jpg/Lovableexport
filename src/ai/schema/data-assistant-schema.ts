import { z } from 'zod';

export const AskGunnarInputSchema = z.object({
  question: z.string().describe("The user's question about the application."),
  facilities: z.array(z.any()).describe("An array of facility/building objects currently loaded in the application."),
});
export type AskGunnarInput = z.infer<typeof AskGunnarInputSchema>;

export const AskGunnarOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type AskGunnarOutput = z.infer<typeof AskGunnarOutputSchema>;
