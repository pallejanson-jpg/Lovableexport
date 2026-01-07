'use client';

import React, { useState, useRef, useEffect, useContext } from 'react';
import { 
    Search, Home, LayoutGrid, Globe, Network, User as UserIcon, 
    Settings, KeyRound, Map as MapIcon, UserCog, Sun, Moon, LogOut, LogIn, Menu as MenuIcon, Cuboid
} from 'lucide-react';
import { AppButton } from '@/components/app/common/AppButton';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { signOut, getAuth } from 'firebase/auth';
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { THEMES } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';
import AssetPlusViewer from '@/components/app/common/AssetPlusViewer'; // Import the new viewer

interface HeaderProps {
    activeApp: string;
    viewMode: string;
    allData: any[];
    facilities: any[];
    setActiveApp: (app: string) => void;
    setViewMode: (mode: string) => void;
    setTheme: (theme: string) => void;
    setApiConfigOpen: (open: boolean) => void;
    setMapConfigOpen: (open: boolean) => void;
    setConfigOpen: (open: boolean) => void;
    setSelectedFacility: (facility: any) => void;
    setEditingObject: (object: any) => void;
}

const Header: React.FC<HeaderProps> = ({
    activeApp,
    viewMode,
    allData,
    facilities,
    setActiveApp,
    setViewMode,
    setTheme,
    setApiConfigOpen,
    setMapConfigOpen,
    setConfigOpen,
    setSelectedFacility,
    setEditingObject
}) => {
    const { theme, toggleRightSidebar } = useContext(AppContext);
    const { user } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [globalSearch, setGlobalSearch] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isAssetPlusViewerOpen, setIsAssetPlusViewerOpen] = useState(false); // State for the new viewer
    const searchRef = useRef<HTMLDivElement>(null);
    const t = THEMES[theme];

    const handleMenuClick = (app: string, mode?: string) => {
        setSelectedFacility(null);
        setActiveApp(app);
        if (mode) {
            setViewMode(mode);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleGlobalSearchChange = (term: string) => {
        setGlobalSearch(term);
        if (term.length > 2) {
            const lowerTerm = term.toLowerCase();
            const results = allData.filter(item => 
                (item.commonName || '').toLowerCase().includes(lowerTerm) ||
                (item.designation || '').toLowerCase().includes(lowerTerm) ||
                (item.categoryName || '').toLowerCase().includes(lowerTerm)
            );
            setSearchResults(results.slice(0, 10));
        } else {
            setSearchResults([]);
        }
    };
    
    const handleSearchResultClick = (item: any) => {
        setGlobalSearch('');
        setSearchResults([]);
        setIsSearchFocused(false);

        if (item.category === 'Building' || item.objectType === 2) {
            const facilityDetails = facilities.find(f => f.fmGuid === item.fmGuid) || item;
            setSelectedFacility(facilityDetails);
        } else {
            setEditingObject(item);
        }
    };

    const handleLogin = () => {
        router.push('/login');
        setUserMenuOpen(false);
    };

    const handleLogout = async () => {
        try {
            await signOut(getAuth());
            setUserMenuOpen(false);
            router.push('/login');
        } catch (error) {
             console.error("Logout failed:", error);
             toast({
                variant: 'destructive',
                title: 'Logout Failed',
                description: 'Could not log out.'
            });
        }
    };

    return (
        <>
            <header className={`h-16 border-b ${t.border} flex items-center px-2 sm:px-4 justify-between ${t.bgSec} z-30 shrink-0 sticky top-0`}>
                <div className="flex items-center gap-1 sm:gap-2">
                     <AppButton onClick={() => handleMenuClick('home')} variant="ghost" className="md:hidden h-10 w-10"> <Home size={20} className="text-sky-500" /> </AppButton>
                     <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                        <AppButton title="Portfolio" onClick={() => handleMenuClick('portfolio', 'grid')} variant={(activeApp === 'portfolio' && viewMode === 'grid') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><LayoutGrid size={16} className="text-green-500"/></AppButton>
                        <AppButton title="Map" onClick={() => handleMenuClick('portfolio', 'map')} variant={(activeApp === 'portfolio' && viewMode === 'map') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Globe size={16} className="text-cyan-500"/></AppButton>
                        <AppButton title="Navigator" onClick={() => handleMenuClick('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Network size={16} className="text-blue-500"/></AppButton>
                        <AppButton title="3D Viewer" onClick={() => handleMenuClick('xeokit_3d')} variant={activeApp === 'xeokit_3d' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Cuboid size={16} className="text-purple-500"/></AppButton>
                        {/* New Asset+ Viewer Icon */}
                        <div className="border-l border-zinc-700 mx-1"></div>
                        <AppButton title="Asset+ Viewer" onClick={() => setIsAssetPlusViewerOpen(true)} variant='ghost' className="h-8 w-8 p-0 text-red-500 hover:bg-red-500/10 hover:text-red-500"><Cuboid size={16}/></AppButton>
                    </div>
                </div>

                <div ref={searchRef} className="flex-1 flex justify-center px-1 sm:px-4">
                   {/* ... (Search bar remains the same) ... */}
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                   {/* ... (User menu remains the same) ... */}
                </div>
            </header>

            {/* Conditionally render the new viewer */}
            {isAssetPlusViewerOpen && <AssetPlusViewer onClose={() => setIsAssetPlusViewerOpen(false)} />}
        </>
    );
}

export default Header;

    