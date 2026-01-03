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
    setIsRightSidebarExpanded: (updater: (prev: boolean) => boolean) => void;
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
    setEditingObject,
    setIsRightSidebarExpanded
}) => {
    const { theme } = useContext(AppContext);
    const { user } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [globalSearch, setGlobalSearch] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const t = THEMES[theme];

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
        <header className={`h-16 border-b ${t.border} flex items-center px-2 sm:px-4 justify-between ${t.bgSec} z-30 shrink-0 sticky top-0`}>
            <div className="flex items-center gap-1 sm:gap-2">
                 <AppButton onClick={() => setActiveApp('home')} variant="ghost" className="md:hidden h-10 w-10"> <Home size={20} /> </AppButton>
                 <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                    <AppButton title="Portfolio" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={(activeApp === 'portfolio' && viewMode === 'grid') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><LayoutGrid size={16}/></AppButton>
                    <AppButton title="Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={(activeApp === 'portfolio' && viewMode === 'map') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Globe size={16}/></AppButton>
                    <AppButton title="Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Network size={16}/></AppButton>
                    <AppButton title="3D Viewer" onClick={() => setActiveApp('assetplus_3d')} variant={activeApp === 'assetplus_3d' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Cuboid size={16}/></AppButton>
                </div>
            </div>

            <div ref={searchRef} className="flex-1 flex justify-center px-1 sm:px-4">
               <div className="relative group w-full max-w-xs">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${t.textSec}`} size={14}/>
                    <input 
                        className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-full outline-none ${t.text} transition-all focus:ring-1 focus:ring-blue-600`} 
                        placeholder="Search anything..." 
                        value={globalSearch} 
                        onChange={(e) => handleGlobalSearchChange(e.target.value)} 
                        onFocus={() => setIsSearchFocused(true)}
                    />
                    {isSearchFocused && searchResults.length > 0 && (
                        <div className={`absolute top-full mt-2 w-full ${t.bgSec} border ${t.border} rounded-xl shadow-lg z-50 max-h-80 overflow-y-auto scrollbar-thin`}>
                            <ul>
                                {searchResults.map(item => (
                                    <li key={item.fmGuid} onClick={() => handleSearchResultClick(item)} className={`px-4 py-3 ${t.hover} cursor-pointer border-b ${t.border} last:border-b-0`}>
                                        <p className={`font-bold text-sm ${t.text} truncate`}>{item.commonName || item.name}</p>
                                        <p className={`text-xs ${t.textSec} font-mono truncate`}>{item.designation || item.categoryName}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
                <div className="relative">
                    <AppButton onClick={() => setUserMenuOpen(!userMenuOpen)} variant="ghost" className={`w-9 h-9 p-0 rounded-full ${t.card} border ${t.border}`}>
                         {user ? (
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                                <AvatarFallback className="text-muted-foreground">{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                         ) : (
                            <UserIcon size={18} />
                         )}
                    </AppButton>
                    {userMenuOpen && (
                        <div className={`absolute right-0 top-12 w-64 ${t.bgSec} border ${t.border} rounded-xl shadow-2xl py-2 z-50 ${t.text}`}>
                            { user ? (
                                <>
                                    <div className={`px-4 py-3 border-b ${t.border} mb-1 flex items-center gap-3`}>
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage src={user.photoURL || ''} alt={user.displayName || 'User'} />
                                            <AvatarFallback className="text-muted-foreground">{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-bold truncate">{user.displayName}</p>
                                            <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                                        </div>
                                    </div>
                                    <AppButton onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><Settings size={14} /> Appinställningar</AppButton>
                                    <AppButton onClick={() => { setApiConfigOpen(true); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><KeyRound size={14} /> API-inställningar</AppButton>
                                    <AppButton onClick={() => { setMapConfigOpen(true); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><MapIcon size={14} /> Kartinställningar</AppButton>
                                    <AppButton onClick={() => { setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><UserCog size={14} /> Användaradministration</AppButton>
                                    <AppButton onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"> {theme === 'dark' ? <Sun size={14}/> : <Moon size={14}/>} Ändra tema</AppButton>
                                    <div className={`h-px ${t.border} my-1`}/>
                                    <AppButton onClick={handleLogout} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2 text-red-500 hover:!bg-red-500/10 hover:!text-red-500"><LogOut size={14} /> Logga ut</AppButton>
                                </>
                            ) : (
                                <AppButton onClick={handleLogin} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><LogIn size={14} /> Logga in</AppButton>
                            )}
                        </div>
                    )}
                </div>
                <AppButton onClick={() => setIsRightSidebarExpanded(prev => !prev)} variant="ghost" className="h-10 w-10"> <MenuIcon size={20} /> </AppButton>
            </div>
        </header>
    );
}

export default Header;
