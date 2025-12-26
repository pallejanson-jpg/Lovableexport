'use client';
import React from 'react';
import { Tooltip as ShadTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const Tooltip = ({ children, text }: {children: React.ReactNode, text: string}) => {
    if (!text) return <>{children}</>;
    return (
        <TooltipProvider>
            <ShadTooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent>
                    <p>{text}</p>
                </TooltipContent>
            </ShadTooltip>
        </TooltipProvider>
    );
};


export const AppButton = React.forwardRef<HTMLButtonElement, {
  children: React.ReactNode, 
  onClick?: (e: React.MouseEvent) => void, 
  className?: string, 
  variant?: string, 
  disabled?: boolean, 
  title?: string
}>(({ children, onClick, className = '', variant = 'default', disabled = false, title = '' }, ref) => {
    const variants: Record<string, string> = {
        default: 'bg-zinc-800 hover:bg-zinc-700 text-white',
        ghost: 'hover:bg-white/10 hover:text-current opacity-80 hover:opacity-100',
        primary: 'bg-blue-600 hover:bg-blue-500 text-white',
        sparkle: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 text-white shadow-lg'
    };
    const handleClick = (e: React.MouseEvent) => { 
        if(e) e.stopPropagation(); // Stop propagating clicks by default
        if (onClick) onClick(e); 
    };
    const btn = <button ref={ref} disabled={disabled} onClick={handleClick} className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-all p-2 ${variants[variant] || variants.default} ${className}`}>{children}</button>;
    return title ? <Tooltip text={String(title)}>{btn}</Tooltip> : btn;
});

AppButton.displayName = 'AppButton';

    