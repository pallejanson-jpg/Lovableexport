
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Share2, Copy, ClipboardCheck } from 'lucide-react';

export function ShareDialog() {
  const { toast } = useToast();
  const [hasCopied, setHasCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    // This ensures window is defined, preventing SSR issues.
    setShareUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => {
        setHasCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasCopied]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setHasCopied(true);
    toast({
      title: 'Copied to clipboard!',
      description: 'You can now share the link with others.',
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Share2 />
          <span className="sr-only">Share</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">Share Canvas</DialogTitle>
          <DialogDescription>
            Anyone with this link will be able to view and edit this canvas.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="link" className="sr-only">
              Link
            </Label>
            <Input id="link" defaultValue={shareUrl} readOnly />
          </div>
          <Button type="button" size="icon" onClick={handleCopy} disabled={hasCopied}>
            <span className="sr-only">Copy</span>
            {hasCopied ? <ClipboardCheck /> : <Copy />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
