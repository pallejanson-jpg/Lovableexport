import { z } from 'zod';

const FacilitySchema = z.object({
  id: z.string().describe('Unique identifier for the facility.'),
  name: z.string().describe('The common name of the facility.'),
  address: z.string().optional().describe('The physical address of the facility.'),
  area: z.string().optional().describe('The total area of the facility, often in square meters.'),
});

export const AskGunnarInputSchema = z.object({
  question: z.string().describe("The user's question about the facility data."),
  facilities: z.array(FacilitySchema).describe('An array of facility objects providing context for the question.'),
});
export type AskGunnarInput = z.infer<typeof AskGunnarInputSchema>;

export const AskGunnarOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type AskGunnarOutput = z.infer<typeof AskGunnarOutputSchema>;
