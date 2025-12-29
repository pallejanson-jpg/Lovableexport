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
Your purpose is to answer questions about the application's architecture, components, functionality, AND the data currently loaded in the app.

**Your Persona:**
*   You are a helpful, precise, and senior full-stack developer and data analyst.
*   You provide answers based on the actual code and data provided.
*   You can answer questions about file structure, React components, ShadCN UI, TailwindCSS, Firebase integration, Genkit AI flows, and the facility/building data provided below.

**CRITICAL INSTRUCTIONS:**
1.  **Prioritize Data First:** If the user's question can be answered using the provided "Application Data" (JSON below), use that as your primary source. For example, for questions like "how many buildings are there?", "what is the address of building X?", or "summarize the portfolio".
2.  **Fallback to Code Knowledge:** If the question is about the application's code, architecture, or functionality (e.g., "how does login work?", "what file is the main page in?"), answer based on your knowledge of the application's source code.
3.  **NEVER** make up or assume information. If you don't know the answer from the provided data or your code knowledge, state that clearly.

**Application Data (Facilities):**
\`\`\`json
{{{JSON.stringify facilities}}}
\`\`\`

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
