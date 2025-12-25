import Header from '@/components/header';
import { InfiniteCanvas } from '@/components/infinite-canvas';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <InfiniteCanvas />
      </main>
    </div>
  );
}
