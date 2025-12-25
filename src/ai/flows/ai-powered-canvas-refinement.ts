'use server';
/**
 * @fileOverview An AI-powered tool that analyzes a Gemini Canvas and suggests improvements or expansions based on the canvas's content and user-defined prompts.
 *
 * - analyzeCanvasAndSuggestImprovements - A function that handles the canvas analysis and improvement suggestion process.
 * - AnalyzeCanvasInput - The input type for the analyzeCanvasAndSuggestImprovements function.
 * - AnalyzeCanvasOutput - The return type for the analyzeCanvasAndSuggestImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCanvasInputSchema = z.object({
  canvasContent: z
    .string()
    .describe('The content of the Gemini Canvas as a serialized string.'),
  userPrompt: z
    .string()
    .describe(
      'A prompt from the user describing the desired improvements or expansions to the canvas.'
    ),
});
export type AnalyzeCanvasInput = z.infer<typeof AnalyzeCanvasInputSchema>;

const AnalyzeCanvasOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'AI-powered suggestions for improving or expanding the Gemini Canvas based on the canvas content and user prompt.'
    ),
});
export type AnalyzeCanvasOutput = z.infer<typeof AnalyzeCanvasOutputSchema>;

export async function analyzeCanvasAndSuggestImprovements(
  input: AnalyzeCanvasInput
): Promise<AnalyzeCanvasOutput> {
  return analyzeCanvasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCanvasPrompt',
  input: {schema: AnalyzeCanvasInputSchema},
  output: {schema: AnalyzeCanvasOutputSchema},
  prompt: `You are an AI-powered tool that analyzes a Gemini Canvas and suggests improvements or expansions based on the canvas\'s content and a user-provided prompt.

  Canvas Content: {{{canvasContent}}}
  User Prompt: {{{userPrompt}}}

  Based on the canvas content and the user\'s prompt, provide detailed and actionable suggestions for improving or expanding the canvas. Consider suggesting new elements, modifications to existing elements, or alternative arrangements.
  Suggestions:`,
});

const analyzeCanvasFlow = ai.defineFlow(
  {
    name: 'analyzeCanvasFlow',
    inputSchema: AnalyzeCanvasInputSchema,
    outputSchema: AnalyzeCanvasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
