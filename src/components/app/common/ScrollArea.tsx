

'use client';
import { AppContext } from '@/context/AppContext';
import React from 'react';

export const ScrollArea = ({ children, className = '', scrollClassName = '' }: {children: React.ReactNode, className?: string, scrollClassName?: string}) => (
    <div className={`overflow-auto scrollbar-thin scrollbar-thumb-zinc-500 scrollbar-track-transparent ${className}`}>
        <div className={scrollClassName}>
            {children}
        </div>
    </div>
);
