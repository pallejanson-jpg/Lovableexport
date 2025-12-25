
'use client';

import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Users } from 'lucide-react';
import Image from 'next/image';

const users = PlaceHolderImages.slice(0, 4);

export function CollaboratorsPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="relative hidden md:flex">
          <div className="flex -space-x-2">
            {users.slice(0, 3).map((user, index) => (
              <Avatar key={user.id} className="h-6 w-6 border-2 border-background">
                <Image 
                  src={user.imageUrl} 
                  alt={user.description} 
                  width={24} 
                  height={24}
                  data-ai-hint={user.imageHint}
                />
                <AvatarFallback>{user.description.charAt(0)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
          {users.length > 3 && (
            <div className="ml-2 flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
              +{users.length - 3}
            </div>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverTrigger asChild>
         <Button variant="ghost" size="icon" className="md:hidden">
            <Users />
            <span className="sr-only">Collaborators</span>
          </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none font-headline">Collaborators</h4>
            <p className="text-sm text-muted-foreground">
              Users currently active on this canvas.
            </p>
          </div>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center space-x-3">
                <Avatar>
                  <Image 
                    src={user.imageUrl} 
                    alt={user.description} 
                    width={40} 
                    height={40}
                    data-ai-hint={user.imageHint}
                  />
                  <AvatarFallback>{user.description.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">User {user.id.replace('avatar', '')}</p>
                  <p className="text-xs text-muted-foreground">Viewing</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
