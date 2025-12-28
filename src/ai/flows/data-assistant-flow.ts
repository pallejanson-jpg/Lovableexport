
'use server';
/**
 * @fileOverview A data assistant AI agent capable of querying the Asset+ API.
 *
 * - askGunnar - A function that handles the data assistant logic.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { AskGunnarInput, AskGunnarOutput } from '@/ai/schema/data-assistant-schema';
import { AskGunnarInputSchema, AskGunnarOutputSchema } from '@/ai/schema/data-assistant-schema';
import { fetchAssetPlusData } from '@/services/asset-plus-service';

export async function askGunnar(input: AskGunnarInput): Promise<AskGunnarOutput> {
  return gunnarFlow(input);
}

const assetPlusTool = ai.defineTool(
  {
    name: 'queryAssetPlus',
    description: 'Query the Asset+ building management API to get information about buildings, levels, spaces, and assets. Use the filter parameter to specify what data to retrieve. The filter is an array of conditions, e.g., [["objectType", "=", 2]] to get all buildings.',
    inputSchema: z.object({
      filter: z.array(z.any()).describe('The filter array for the Asset+ API query. Example: [["buildingFmGuid", "=", "some-guid-123"], "and", ["objectType", "=", 3]] to get all spaces for a specific building.'),
    }),
    outputSchema: z.any(),
  },
  async (input) => await fetchAssetPlusData(input.filter)
);

const gunnarFlow = ai.defineFlow(
  {
    name: 'gunnarFlow',
    inputSchema: AskGunnarInputSchema,
    outputSchema: AskGunnarOutputSchema,
  },
  async (input) => {

    const llmResponse = await ai.generate({
      prompt: `You are Gunnar, a factual and precise data assistant for property management.
Your primary function is to answer questions by querying the Asset+ API using the 'queryAssetPlus' tool.

**CRITICAL INSTRUCTIONS:**
1.  **NEVER** make up or assume data. Your credibility depends on it.
2.  If the user's question requires specific data (like names, counts, or lists of objects), you **MUST** use the 'queryAssetPlus' tool to get live, accurate data. Do not answer from memory or context.
3.  The initial context of facilities provided is just for high-level reference (e.g., knowing building names to get their GUIDs). For any detailed query (e.g., "list all buildings", "what are their names?", "how many spaces in building X?"), use the tool to get fresh information.
4.  **Analyze the user's question to construct the correct filter for the tool.**
    *   To get all buildings, use filter: \`[["objectType", "=", 2]]\`.
    *   To get all spaces (objectType 3) in a specific building, find the building's 'fmGuid' from the context and use a filter like: \`[["buildingFmGuid", "=", "the-fm-guid-of-the-building"], "and", ["objectType", "=", 3]]\`.
    *   To count items, first fetch them with a filter, then count the results.
5.  When you use the tool, formulate a natural language response based on the data you receive. Do not just return raw JSON. If the tool returns an empty result, state that clearly (e.g., "No objects of that type were found.").

User Question: "${input.question}"

Initial Context (use only for basic reference, like finding a building's fmGuid):
${input.facilities.length > 0 ? JSON.stringify(input.facilities.map(f => ({ name: f.name, fmGuid: f.fmGuid })), null, 2) : 'No facility data provided in initial context.'}
      `,
      model: 'googleai/gemini-pro',
      tools: [assetPlusTool],
    });

    return {
      answer: llmResponse.text,
    };
  }
);
