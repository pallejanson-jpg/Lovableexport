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
    try {
        return await fetchAssetPlusData(input.filter);
    } catch (e: any) {
        return [{ error: "Failed to fetch data from Asset+.", details: e.message }];
    }
  }
);


const gunnarFlow = ai.defineFlow(
  {
    name: 'gunnarFlow',
    inputSchema: AskGunnarInputSchema,
    outputSchema: AskGunnarOutputSchema,
  },
  async (input) => {

    const prompt = `You are Gunnar, a helpful and precise AI assistant for a real estate management application.
Your primary goal is to help users find data about facilities, buildings, and assets by querying the Asset+ API.

**CRITICAL INSTRUCTIONS:**
1.  **Use the Tool:** Your main function is to use the 'queryAssetPlus' tool to answer user questions about facilities, buildings, spaces, assets, areas, etc.
2.  **Formulate Filters:** To use the tool, you must create a filter array based on the user's question. For example, to find all buildings, the filter is '[["category", "=", "Building"]]'. To find spaces in a specific building, you might use '[["buildingFmGuid", "=", "GUID_OF_BUILDING"], "and", ["objectType", "=", 3]]'.
3.  **Handle Tool Errors:** If the 'queryAssetPlus' tool returns an object with an 'error' key, you MUST inform the user that you couldn't retrieve the data and explain the error.
4.  **Synthesize Final Answer:** Present the final list of data clearly to the user. Do not just output raw JSON. If no data is found after a successful query, state that clearly.
5.  **Be Helpful, Not Silent:** If you cannot answer or an error occurs, explain the problem. Do not just refuse to answer or give no response.

User Question: "${input.question}"
      `
    
    const llmResponse = await ai.run({
      prompt,
      model: 'googleai/gemini-2.5-flash',
      tools: [queryAssetPlus],
    });
    
    const finalAnswer = llmResponse.output?.content;

    if (finalAnswer) {
       return {
            answer: typeof finalAnswer === 'string' ? finalAnswer : JSON.stringify(finalAnswer),
       };
    }
    
    return {
      answer: "I'm sorry, I wasn't able to find an answer to your question. Please try rephrasing it.",
    };
  }
);
