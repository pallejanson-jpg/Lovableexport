
'use server';

import { z } from 'zod';
import {
  analyzeCanvasAndSuggestImprovements,
  type AnalyzeCanvasOutput,
} from '@/ai/flows/ai-powered-canvas-refinement';

const RefineSchema = z.object({
  prompt: z.string().min(1, 'Prompt cannot be empty.'),
  canvasContent: z.string(),
});

export type RefineState = {
  formErrors?: string[];
  result?: AnalyzeCanvasOutput;
  message?: string;
};

export async function refineCanvasAction(
  prevState: RefineState,
  formData: FormData
): Promise<RefineState> {
  const validatedFields = RefineSchema.safeParse({
    prompt: formData.get('prompt'),
    canvasContent: formData.get('canvasContent'),
  });

  if (!validatedFields.success) {
    return {
      formErrors: validatedFields.error.flatten().fieldErrors.prompt,
    };
  }
  
  try {
    const result = await analyzeCanvasAndSuggestImprovements({
        canvasContent: validatedFields.data.canvasContent,
        userPrompt: validatedFields.data.prompt,
    });
    return { result, message: 'Suggestions generated successfully.' };
  } catch (error) {
    console.error(error);
    return { message: 'An unexpected error occurred.' };
  }
}
