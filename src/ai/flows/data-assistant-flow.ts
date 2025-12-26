'use server';
/**
 * @fileOverview A data assistant AI agent.
 *
 * - askGunnar - A function that handles the data assistant logic.
 */

import { ai } from '@/ai/genkit';
import type { AskGunnarInput, AskGunnarOutput } from '@/ai/schema/data-assistant-schema';
import { AskGunnarInputSchema, AskGunnarOutputSchema } from '@/ai/schema/data-assistant-schema';

export async function askGunnar(input: AskGunnarInput): Promise<AskGunnarOutput> {
  return gunnarFlow(input);
}

const gunnarFlow = ai.defineFlow(
  {
    name: 'gunnarFlow',
    inputSchema: AskGunnarInputSchema,
    outputSchema: AskGunnarOutputSchema,
  },
  async (input) => {
    const prompt = `You are Gunnar, an expert data assistant specializing in property and facility management.
    Your task is to answer questions based on the provided facility data.
    Be concise, helpful, and use the data to back up your answers.

    User Question: "${input.question}"

    Context - Available Facilities:
    ${input.facilities.length > 0 ? JSON.stringify(input.facilities, null, 2) : 'No facility data provided.'}

    Your Answer:
    `;

    const llmResponse = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-pro',
    });

    return {
      answer: llmResponse.text,
    };
  }
);