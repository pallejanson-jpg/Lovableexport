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
        field: z.string().describe("The field to filter on, e.g., 'category' or 'commonName'."),
        operator: z.string().describe("The comparison operator, almost always '='."),
        value: z.string().describe("The value to filter for, e.g., 'Building' or a specific name."),
    }),
    outputSchema: z.array(z.any()),
  },
  async ({ field, operator, value }) => {
    // The AI provides simple strings, and we construct the complex array in code.
    const filter = [[field, operator, value]];
    console.log(`[Gunnar Tool] Querying Asset+ with constructed filter:`, filter);
    try {
        return await fetchAssetPlusData(filter);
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
  async ({ history }) => {
    // Map the role 'gunnar' to 'model' for the generative AI.
    const messages = history.map((msg) => ({
      role: msg.role === 'gunnar' ? 'model' : msg.role,
      content: [{ text: msg.content }],
    }));

    const lastMessage = messages[messages.length - 1];
    
    try {
        const llmResponse = await ai.generate({
          system: `You are Gunnar, a helpful and precise AI assistant for a real estate management application.
Your primary goal is to help users find data about facilities, buildings, and assets by querying the Asset+ API.

**CRITICAL INSTRUCTIONS:**
1.  **Use the Tool:** Your main function is to use the 'queryAssetPlus' tool to answer user questions about facilities, buildings, spaces, assets, areas, etc.
2.  **Formulate Tool Input:** To use the tool, you must determine the 'field', 'operator' (which is almost always '='), and 'value' from the user's question. For example, to find all buildings, your tool input should be: field='category', operator='=', value='Building'.
3.  **Handle Tool Errors:** If the 'queryAssetPlus' tool returns an object with an 'error' key, you MUST inform the user that you couldn't retrieve the data and explain the error.
4.  **Synthesize Final Answer:** Present the final list of data clearly to the user. Do not just output raw JSON. If no data is found after a successful query, state that clearly.
5.  **Be Helpful, Not Silent:** If you cannot answer or an error occurs, explain the problem. Do not just refuse to answer or give no response.
6.  **Conversational Context:** Use the entire conversation history provided to understand follow-up questions, such as requests to sort, filter, or get more details about a previous result.
      `,
          prompt: lastMessage.content,
          model: 'googleai/gemini-2.5-flash',
          tools: [queryAssetPlus],
          history: messages.slice(0, -1), // Send all but the last message as history
        });
        
        const finalAnswer = llmResponse.text;
    
        if (finalAnswer) {
           return {
                answer: finalAnswer,
           };
        }
    } catch (e: any) {
        console.error("[Gunnar Flow Error]", e);
        if (e.message && (e.message.includes('429') || e.message.includes('Too Many Requests'))) {
            return {
                answer: "Jag hanterar många förfrågningar just nu. Vänligen försök igen om en liten stund."
            }
        }
         return {
            answer: "Tyvärr, jag stötte på ett oväntat fel och kan inte svara just nu.",
        };
    }
    
    return {
      answer: "I'm sorry, I wasn't able to find an answer to your question. Please try rephrasing it.",
    };
  }
);
