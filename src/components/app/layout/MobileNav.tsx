'use client';
import React, { useState, useContext } from 'react';
import { Box, Menu as MenuIcon, MoreVertical as MoreVerticalIcon, X as XIcon, LayoutGrid, Globe, Network, Cuboid, Home } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { useIsMobile } from '@/hooks/use-mobile';
import { AppContext } from '@/context/AppContext';

interface MobileNavProps {
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    activeApp: string;
    appConfigs: Record<string, any>;
    setActiveApp: (app: string) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    activeApp,
    appConfigs,
    setActiveApp
}) => {
    const { theme } = useContext(AppContext);
    const isMobile = useIsMobile();
    const t = THEMES[theme];
    
    const handleAppClick = (key: string) => {
        setActiveApp(key);
        setIsMobileMenuOpen(false);
    }
    
    if (!isMobile) return null;

    return (
        <>
            {isMobileMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black/60 z-30" onClick={() => setIsMobileMenuOpen(false)}></div>
                    <div className={`fixed bottom-0 left-0 right-0 p-4 ${t.bgSec} border-t ${t.border} z-40 md:hidden flex flex-col rounded-t-2xl animate-in slide-in-from-bottom-20 duration-300`}>
                        <div className="grid grid-cols-4 gap-4 text-center">
                             <AppButton onClick={() => handleAppClick('home')} variant={'ghost'} className={`flex-col !h-auto !w-auto !p-2 ${activeApp === 'home' ? 'text-blue-500' : t.textSec}`}>
                                <Home size={22} />
                                <span className="text-[10px] mt-1">Home</span>
                            </AppButton>
                             <AppButton onClick={() => handleAppClick('portfolio')} variant={'ghost'} className={`flex-col !h-auto !w-auto !p-2 ${activeApp === 'portfolio' ? 'text-blue-500' : t.textSec}`}>
                                <LayoutGrid size={22} />
                                <span className="text-[10px] mt-1">Portfolio</span>
                            </AppButton>
                             <AppButton onClick={() => handleAppClick('navigation')} variant={'ghost'} className={`flex-col !h-auto !w-auto !p-2 ${activeApp === 'navigation' ? 'text-blue-500' : t.textSec}`}>
                                <Network size={22} />
                                <span className="text-[10px] mt-1">Navigator</span>
                            </AppButton>
                             <AppButton onClick={() => handleAppClick('assetplus_viewer')} variant={'ghost'} className={`flex-col !h-auto !w-auto !p-2 ${activeApp === 'assetplus_viewer' ? 'text-blue-500' : t.textSec}`}>
                                <Cuboid size={22} />
                                <span className="text-[10px] mt-1">3D Viewer</span>
                            </AppButton>
                        </div>
                    </div>
                </>
            )}
        </>
    );
};

export default MobileNav;
