
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Code, Copy, ClipboardCheck } from 'lucide-react';

export function EmbedDialog() {
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);
  const [embedUrl, setEmbedUrl] = useState('');

  useEffect(() => {
    // This ensures window is defined
    if (typeof window !== 'undefined') {
        const url = new URL('/embed', window.location.origin);
        setEmbedUrl(url.href);
    }
  }, []);
  
  const iframeCode = `<iframe src="${embedUrl}" width="100%" height="600" frameborder="0"></iframe>`;

  useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => {
        setHasCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasCopied]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(iframeCode);
    setHasCopied(true);
    toast({
      title: 'Copied to clipboard!',
      description: 'You can now embed the canvas in your website.',
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Code />
          <span className="sr-only">Embed</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Embed Canvas</DialogTitle>
          <DialogDescription>
            Copy and paste this code into your website to embed the canvas.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
            <Textarea 
                value={iframeCode} 
                readOnly 
                rows={5}
                className="font-code text-sm"
            />
        </div>
        <DialogFooter>
            <Button onClick={handleCopy} disabled={hasCopied} className="w-full sm:w-auto">
                {hasCopied ? <ClipboardCheck /> : <Copy />}
                {hasCopied ? 'Copied!' : 'Copy Code'}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
