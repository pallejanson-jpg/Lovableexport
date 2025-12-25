
import { Card } from '@/components/ui/card';

export default function EmbedPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background w-full h-full items-center justify-center">
        <Card className="w-full h-full flex-1 items-center justify-center border-0 flex rounded-none">
          <div className="text-center text-muted-foreground">
            <h2 className="text-2xl font-headline">Embedded Gemini Canvas</h2>
            <p>This is an embedded view of the canvas.</p>
          </div>
        </Card>
    </div>
  );
}
