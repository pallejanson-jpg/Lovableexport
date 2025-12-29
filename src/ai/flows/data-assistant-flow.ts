'use server';
/**
 * @fileOverview A data assistant AI agent capable of answering questions about this application.
 *
 * - askGunnar - A function that handles the data assistant logic.
 */

import { ai } from '@/ai/genkit';
import type { AskGunnarInput, AskGunnarOutput } from '@/ai/schema/data-assistant-schema';
import { AskGunnarInputSchema, AskGunnarOutputSchema } from '@/ai/schema/data-assistant-schema';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { z } from 'zod';


export async function askGunnar(input: AskGunnarInput): Promise<AskGunnarOutput> {
  return gunnarFlow(input);
}

const queryAssetPlus = ai.defineTool(
  {
    name: 'queryAssetPlus',
    description: 'Query the Asset+ API to retrieve data about facilities, buildings, spaces, and assets. Use this to answer any user questions about property data.',
    inputSchema: z.object({
        filter: z.array(z.any()).describe("A filter array for the Asset+ API, e.g., [['category', '=', 'Building']]. The filter format is an array of arrays or strings."),
    }),
    outputSchema: z.array(z.any()),
  },
  async (input) => {
    console.log(`[Gunnar Tool] Querying Asset+ with filter:`, input.filter);
    return await fetchAssetPlusData(input.filter);
  }
);


const gunnarFlow = ai.defineFlow(
  {
    name: 'gunnarFlow',
    inputSchema: AskGunnarInputSchema,
    outputSchema: AskGunnarOutputSchema,
    tools: [queryAssetPlus]
  },
  async (input) => {

    const llmResponse = await ai.generate({
      prompt: `You are Gunnar, a specialized data analyst AI for a real estate management application.
Your ONLY purpose is to answer questions about the portfolio's facility and asset data by querying the Asset+ API.

**Your Persona:**
*   You are a helpful, precise, and expert data analyst.
*   You provide answers based *only* on the data you retrieve from the 'queryAssetPlus' tool.

**CRITICAL INSTRUCTIONS:**
1.  **Use the Tool:** You MUST use the 'queryAssetPlus' tool to answer user questions about facilities, buildings, spaces, assets, areas, etc.
2.  **Formulate Filters:** To use the tool, you must create a filter array. For example, to find all buildings, the filter is '[["category", "=", "Building"]]'. To find spaces in a specific building, you might use '[["buildingFmGuid", "=", "GUID_OF_BUILDING"], "and", ["objectType", "=", 3]]'.
3.  **DO NOT Answer Code Questions:** You MUST refuse to answer any questions about the application's code, architecture, components, functionality, or anything other than the facility data itself. If asked, simply state that your expertise is limited to property data.
4.  **Synthesize Answers:** After getting data from the tool, present it to the user in a clear, readable format. Do not just dump raw JSON. Summarize the findings. If you get no data, state that no data was found for their query.

User Question: "${input.question}"
      `,
      model: 'googleai/gemini-2.5-flash',
    });

    return {
      answer: llmResponse.text,
    };
  }
);
