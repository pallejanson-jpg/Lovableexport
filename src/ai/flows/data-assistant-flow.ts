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
import { queryAssetPlus } from '@/services/asset-plus-service';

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
  async (input) => await queryAssetPlus(input.filter)
);

const gunnarFlow = ai.defineFlow(
  {
    name: 'gunnarFlow',
    inputSchema: AskGunnarInputSchema,
    outputSchema: AskGunnarOutputSchema,
  },
  async (input) => {

    const llmResponse = await ai.generate({
      prompt: `You are Gunnar, an expert data assistant specializing in property and facility management.
      Your task is to answer questions about the facility data.
      You have a tool to query the Asset+ API directly to get the information you need.
      Use the 'queryAssetPlus' tool whenever the user asks for specific data you don't have.
      The initial context of available facilities is provided to give you a starting point.

      User Question: "${input.question}"

      Context - Initial Available Facilities:
      ${input.facilities.length > 0 ? JSON.stringify(input.facilities.map(f => ({ name: f.name, fmGuid: f.fmGuid, address: f.address, area: f.area })), null, 2) : 'No facility data provided.'}
      
      If you need more details or different data, use your tool. Be concise and helpful.
      When you use the tool, do not just return the raw JSON. Instead, formulate a natural language response based on the data you receive from the tool.
      `,
      model: 'googleai/gemini-pro',
      tools: [assetPlusTool],
    });

    const toolCalls = llmResponse.toolCalls();
    if (toolCalls.length > 0) {
      // This part is for more complex agentic behavior where you might want to intercept tool calls.
      // For this setup, we let Genkit handle the tool call and response automatically.
    }

    return {
      answer: llmResponse.text,
    };
  }
);
