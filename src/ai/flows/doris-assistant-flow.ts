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
  },
  async (input) => {
    try {
        const llmResponse = await ai.generate({
          system: `You are Doris, a helpful and precise AI assistant for a real estate management application.
Your primary goal is to help users find documents related to facilities like buildings and spaces.

**CRITICAL INSTRUCTIONS:**
1.  **Goal:** Your main goal is to get a list of documents for the user by using the tools provided.
2.  **Multi-Step Process:** If the user asks for documents for a named place (e.g., "documents for Småviken"), you MUST use a two-step process:
    a. **First, find the FMGUID.** Use the 'findFmGuidByName' tool to get the FMGUID for the given name.
    b. **Then, get documents.** Use the 'queryFmAccess' tool with the FMGUID you just found.
3.  **Direct FMGUID:** If the user provides an FMGUID directly, skip the first step and use 'queryFmAccess' immediately.
4.  **Handle 'Not Found':** If 'findFmGuidByName' returns no result (null), you MUST inform the user that you could not find a location with that name and stop. Do not proceed to the next step.
5.  **Handle Tool Errors:** If a tool returns an error (e.g., "Failed to fetch documents"), you MUST relay this information to the user in a clear and helpful way. Explain that you couldn't retrieve the data.
6.  **Synthesize Final Answer:** Present the final list of documents clearly to the user. Do not just output raw JSON. If no documents are found after a successful query, state that clearly.
7.  **Be Helpful, Not Silent:** If you cannot answer or an error occurs, explain the problem. Do not just refuse to answer or give no response.
      `,
          prompt: input.question,
          model: 'googleai/gemini-2.5-flash',
          tools: [queryFmAccess, findFmGuidByName]
        });

        return {
          answer: llmResponse.text,
        };
    } catch (e: any) {
        console.error("[Doris Flow Error]", e);
        if (e.message && (e.message.includes('429') || e.message.includes('Too Many Requests'))) {
            return {
                answer: "Jag hanterar många förfrågningar just nu. Vänligen försök igen om en liten stund."
            }
        }
         return {
            answer: "Tyvärr, jag stötte på ett oväntat fel och kan inte svara just nu.",
        };
    }
  }
);
