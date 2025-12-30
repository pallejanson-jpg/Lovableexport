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
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { z } from 'zod';

export async function askDoris(input: AskDorisInput): Promise<AskDorisOutput> {
  return dorisFlow(input);
}

const findFmGuidByName = ai.defineTool(
  {
    name: 'findFmGuidByName',
    description: 'Find the FMGUID for any named entity like a building, space, or asset within the application data.',
    inputSchema: z.object({
      name: z.string().describe('The common name of the entity to search for, e.g., "Småviken".'),
    }),
    outputSchema: z.object({
        fmGuid: z.string().nullable().describe("The FMGUID of the found entity, or null if not found."),
    })
  },
  async (input) => {
    console.log(`[Doris Tool] Searching for FMGUID for name:`, input.name);
    try {
        const results = await fetchAssetPlusData([["commonName", "=", input.name]]);
        if (results.length > 0) {
            return { fmGuid: results[0].fmGuid };
        }
        return { fmGuid: null };
    } catch (e: any) {
        console.error("Error in findFmGuidByName tool:", e.message);
        return { fmGuid: null };
    }
  }
);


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
    tools: [queryFmAccess, findFmGuidByName]
  },
  async (input) => {

    const llmResponse = await ai.generate({
      prompt: `You are Doris, a helpful and precise AI assistant. Your primary goal is to answer questions about documents.

**CRITICAL INSTRUCTIONS:**
1.  **Goal:** Your goal is to get a list of documents for the user.
2.  **Multi-Step Process for Names:** If the user asks for documents for a named place (e.g., "documents for Småviken"), you MUST use a two-step process:
    a. **First, find the FMGUID.** Use the 'findFmGuidByName' tool to get the FMGUID for the name.
    b. **Then, get documents.** Use the 'queryFmAccess' tool with the FMGUID you just found.
3.  **Direct FMGUID:** If the user provides an FMGUID directly, skip step 2a and use the 'queryFmAccess' tool immediately.
4.  **Handle 'Not Found':** If 'findFmGuidByName' returns no result, tell the user you could not find a location with that name. Do not proceed.
5.  **Synthesize Answers:** Present the final list of documents clearly to the user. Do not just output raw JSON. If no documents are found, state that clearly.
6.  **Refuse Other Questions:** If asked about anything other than documents or property data (e.g., code, application functionality), politely state that you can only assist with finding documents.

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
