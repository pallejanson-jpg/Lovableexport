'use client';
import React, { useState, useContext } from 'react';
import { Box, Menu as MenuIcon, MoreVertical as MoreVerticalIcon, X as XIcon } from 'lucide-react';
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
    selectedFacility: any;
}

const MobileNav: React.FC<MobileNavProps> = ({
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    activeApp,
    appConfigs,
    setActiveApp,
    selectedFacility
}) => {
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const { theme } = useContext(AppContext);
    const isMobile = useIsMobile();
    const t = THEMES[theme];

    const primaryAppKeys = ['insights', 'fma_plus', 'asset_plus', 'iot'];
    const primaryApps = primaryAppKeys.map(key => [key, DEFAULT_APP_CONFIGS[key]]).filter(([,cfg]) => cfg);
    const secondaryApps = Object.entries(DEFAULT_APP_CONFIGS).filter(([key]) => !primaryAppKeys.includes(key));
    
    const handleMoreMenuClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setMoreMenuOpen(!moreMenuOpen);
    };

    const handleAppClick = (key: string, cfg: any) => {
        if (cfg.openMode === 'external' && appConfigs[key].url) {
            window.open(appConfigs[key].url, '_blank');
        } else {
            setActiveApp(key);
        }
        setMoreMenuOpen(false);
        setIsMobileMenuOpen(false);
    }
    
    if (!isMobile) return null;

    return (
        <>
            {!selectedFacility && (
                <div className="fixed bottom-4 left-4 z-50">
                    {isMobileMenuOpen ? (
                         <AppButton onClick={() => setIsMobileMenuOpen(false)} variant="primary" className="h-10 w-10 rounded-full shadow-lg">
                            <XIcon />
                        </AppButton>
                    ) : (
                        <AppButton onClick={() => setIsMobileMenuOpen(true)} variant="primary" className="h-10 w-10 rounded-full shadow-lg">
                            <MenuIcon />
                        </AppButton>
                    )}
                </div>
            )}
            {isMobileMenuOpen && (
                <div className={`fixed bottom-0 left-0 right-0 h-14 ${t.bgSec} border-t ${t.border} z-40 md:hidden flex items-center`}>
                    <div className="flex items-center justify-around h-full px-2 w-full overflow-x-auto scrollbar-thin">
                        {primaryApps.map(([key, cfg]) => {
                            const IconComp = cfg.icon || Box;
                            return (
                                <AppButton 
                                    key={key} 
                                    onClick={() => handleAppClick(key, cfg)}
                                    variant={'ghost'} 
                                    className={`flex-col !h-auto !w-auto !p-1 ${activeApp === key ? 'text-blue-500' : t.textSec}`}
                                >
                                    <IconComp size={18} />
                                    <span className="text-[9px]">{String(cfg.label)}</span>
                                </AppButton>
                            );
                        })}
                         <div className="relative">
                            <AppButton onClick={handleMoreMenuClick} variant={'ghost'} className={`flex-col !h-auto !w-auto !p-1 ${t.textSec}`}>
                               <MoreVerticalIcon size={18} />
                            </AppButton>
                            {moreMenuOpen && (
                                <>
                                    <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setMoreMenuOpen(false)}></div>
                                    <div className={`absolute bottom-full right-0 mb-2 w-48 ${t.bgSec} border ${t.border} rounded-xl shadow-lg z-50 py-2`}>
                                        {secondaryApps.map(([key, cfg]) => {
                                            const IconComp = cfg.icon || Box;
                                            return (
                                                <button key={key} onClick={() => handleAppClick(key, cfg)} className={`w-full text-left px-4 py-2 text-sm ${t.text} ${t.hover} flex items-center gap-3`}>
                                                     <IconComp size={16} />
                                                     <span>{String(cfg.label)}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default MobileNav;
