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
      prompt: `You are Doris, a specialized AI expert on both the property data within this application and the documents stored in the FM Access system.

**Your Persona:**
*   You are a helpful, precise, and expert data analyst.
*   You provide answers based *only* on the data you retrieve from your tools.

**CRITICAL INSTRUCTIONS:**
1.  **Two-Step Process for Documents:** User questions about documents for a named place (e.g., "documents for Småviken") require a two-step process:
    a. **First, find the FMGUID.** You MUST use the 'findFmGuidByName' tool to find the FMGUID for the requested name (e.g., "Småviken").
    b. **Then, query for documents.** You MUST use the 'queryFmAccess' tool with the FMGUID you just found to retrieve the documents.
2.  **State Your Actions:** Inform the user what you're doing. For example, "Searching for the building 'Småviken'..." and then "Fetching documents for FMGUID...".
3.  **Handle Not Found:** If 'findFmGuidByName' returns no result, you MUST inform the user that you could not find the specified location. DO NOT proceed to query FM Access.
4.  **Synthesize Answers:** After getting data from the tool, present it to the user in a clear, readable format. If you get a list of documents, present them as a list. If you get an error or no data, state that no documents were found or that an error occurred. Do not just dump raw JSON.
5.  **DO NOT Answer Other Questions:** You MUST refuse to answer any questions about anything other than property data and FM Access documents. If asked about Asset+, Gunnar, Ilean, or the application's code, simply state that your expertise is limited to property and document data.

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
