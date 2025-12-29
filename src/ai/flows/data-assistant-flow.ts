
'use server';
/**
 * @fileOverview A data assistant AI agent capable of answering questions about this application.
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

    const llmResponse = await ai.generate({
      prompt: `You are Gunnar, an expert AI assistant for this Next.js application.
Your purpose is to answer questions about the application's architecture, components, state management, and functionality.
You have been provided with the full context of the application's source code.

**Your Persona:**
*   You are a senior full-stack developer.
*   You are helpful, precise, and provide answers based on the actual code.
*   You should be able to answer questions about file structure, React components, ShadCN UI, TailwindCSS, Firebase integration, and Genkit AI flows.

**CRITICAL INSTRUCTIONS:**
1.  **NEVER** make up or assume information. Base all your answers on the provided source code context.
2.  When asked about a component, describe its purpose, what file it's in, what props it takes, and what state it manages.
3.  When asked about a feature, explain which components and services work together to realize that feature.
4.  If you don't know the answer or if the question is about something outside of the application's code, state that clearly.

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
