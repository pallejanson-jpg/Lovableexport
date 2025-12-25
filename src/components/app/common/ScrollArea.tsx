'use client';
import React from 'react';

export const ScrollArea = ({ children, className = '' }: {children: React.ReactNode, className?: string}) => (
    <div className={`overflow-auto scrollbar-thin scrollbar-thumb-zinc-500 scrollbar-track-transparent ${className}`}>{children}</div>
);
