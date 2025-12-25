
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Sparkles, Loader2 } from 'lucide-react';
import { refineCanvasAction, type RefineState } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Suggestions
        </>
      )}
    </Button>
  );
}

export function AiRefineSheet() {
  const { toast } = useToast();
  const sheetRef = useRef<HTMLDivElement>(null);
  
  const initialState: RefineState = {};
  const [state, dispatch] = useFormState(refineCanvasAction, initialState);

  useEffect(() => {
    if (state.message && state.message !== 'Suggestions generated successfully.') {
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: state.message,
      })
    }
  }, [state, toast]);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button>
          <Sparkles className="mr-2 h-4 w-4" />
          Refine with AI
        </Button>
      </SheetTrigger>
      <SheetContent ref={sheetRef} className="sm:max-w-lg w-[90vw]">
        <SheetHeader>
          <SheetTitle className="font-headline">AI-Powered Refinement</SheetTitle>
          <SheetDescription>
            Describe the improvements you want, and AI will suggest changes to your canvas.
          </SheetDescription>
        </SheetHeader>
        <form action={dispatch} className="flex flex-col h-full mt-4">
          <div className="flex-1 flex flex-col gap-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="prompt">Your Prompt</Label>
              <Textarea
                placeholder="e.g., 'Add more details about the marketing phase' or 'Simplify the user flow diagram'"
                id="prompt"
                name="prompt"
                required
              />
              {state.formErrors && (
                <p className="text-sm font-medium text-destructive">
                  {state.formErrors.join(', ')}
                </p>
              )}
              {/* Hidden field for canvas content */}
              <input type="hidden" name="canvasContent" value="Serialized content of the current Gemini Canvas. For now, this is a placeholder." />
            </div>

            {state.result && (
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline text-lg flex items-center gap-2">
                    <Sparkles className="text-primary" />
                    Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {state.result.suggestions}
                </CardContent>
              </Card>
            )}
          </div>
          <SheetFooter className="mt-4">
            <SubmitButton />
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
