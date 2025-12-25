
'use client';

import { useState } from 'react';
import { Logo } from '@/components/logo';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { CollaboratorsPopover } from '@/components/collaborators-popover';
import { ShareDialog } from '@/components/share-dialog';
import { EmbedDialog } from '@/components/embed-dialog';
import { AiRefineSheet } from '@/components/ai-refine-sheet';

export default function Header() {
  const [canvasName, setCanvasName] = useState('My First Canvas');

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <a className="mr-6 flex items-center space-x-2" href="/">
            <Logo />
            <span className="hidden font-bold sm:inline-block font-headline">MDP</span>
          </a>
        </div>
        
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
             <Input
                type="text"
                value={canvasName}
                onChange={(e) => setCanvasName(e.target.value)}
                className="w-full max-w-xs text-center font-medium md:text-left"
              />
          </div>
          <nav className="flex items-center space-x-2">
            <CollaboratorsPopover />
            <ShareDialog />
            <EmbedDialog />
            <Separator orientation="vertical" className="h-6" />
            <AiRefineSheet />
          </nav>
        </div>
      </div>
    </header>
  );
}
