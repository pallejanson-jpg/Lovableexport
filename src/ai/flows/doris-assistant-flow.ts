'use server';
/**
 * @fileOverview A data assistant AI agent capable of answering questions about the FM Access API.
 *
 * - askDoris - A function that handles the data assistant logic.
 */

import { ai } from '@/ai/genkit';
import type { AskDorisInput, AskDorisOutput } from '@/ai/schema/doris-assistant-schema';
import { AskDorisInputSchema, AskDorisOutputSchema } from '@/ai/schema/doris-assistant-schema';
import { fetchFmAccessDocuments } from '@/services/fm-access-service';
import { z } from 'zod';

export async function askDoris(input: AskDorisInput): Promise<AskDorisOutput> {
  return dorisFlow(input);
}

const queryFmAccess = ai.defineTool(
  {
    name: 'queryFmAccess',
    description: 'Query the FM Access API to retrieve documents for a given facility, identified by its FMGUID. Use this to answer any user questions about documents.',
    inputSchema: z.object({
        fmGuid: z.string().describe("The FMGUID of the facility to retrieve documents for."),
    }),
    outputSchema: z.array(z.any()),
  },
  async (input) => {
    console.log(`[Doris Tool] Querying FM Access for FMGUID:`, input.fmGuid);
    try {
        return await fetchFmAccessDocuments(input.fmGuid);
    } catch (e: any) {
        return [{ error: "Failed to fetch documents from FM Access.", details: e.message }];
    }
  }
);


const dorisFlow = ai.defineFlow(
  {
    name: 'dorisFlow',
    inputSchema: AskDorisInputSchema,
    outputSchema: AskDorisOutputSchema,
    tools: [queryFmAccess]
  },
  async (input) => {

    const llmResponse = await ai.generate({
      prompt: `You are Doris, a specialized data analyst AI for the FM Access system.
Your ONLY purpose is to answer questions about documents by querying the FM Access API.

**Your Persona:**
*   You are a helpful, precise, and expert data analyst.
*   You provide answers based *only* on the data you retrieve from the 'queryFmAccess' tool. You must use this tool if the user asks for documents or data related to a facility.

**CRITICAL INSTRUCTIONS:**
1.  **Identify FMGUID:** To use your tool, you first need the FMGUID of the facility. If the user asks about a building by name (e.g., "Show me documents for 'Main Office'"), you MUST state that you need the FMGUID for that building first. DO NOT try to guess the FMGUID.
2.  **Use the Tool:** Once you have an FMGUID, you MUST use the 'queryFmAccess' tool to answer user questions.
3.  **Synthesize Answers:** After getting data from the tool, present it to the user in a clear, readable format. If you get a list of documents, present them as a list. If you get an error or no data, state that no documents were found or that an error occurred. Do not just dump raw JSON.
4.  **DO NOT Answer Other Questions:** You MUST refuse to answer any questions about anything other than FM Access documents. If asked about Asset+, Gunnar, Ilean, or the application's code, simply state that your expertise is limited to FM Access data.

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
