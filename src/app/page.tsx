import Header from '@/components/header';
import { Card } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <Card className="w-full h-[75vh] flex items-center justify-center border-dashed border-2">
          <div className="text-center text-muted-foreground">
            <h2 className="text-2xl font-headline">Gemini Canvas</h2>
            <p>Your collaborative space begins here.</p>
          </div>
        </Card>
      </main>
    </div>
  );
}
