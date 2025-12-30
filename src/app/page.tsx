'use client';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
    MessageSquare, Search, Sparkles, LayoutDashboard, Box, Settings, 
    Bell, Database, FileQuestion, CheckCircle2, 
    Sun, Moon, MoreVertical, Menu as MenuIcon, Activity, Archive, X as XIcon, ExternalLink, 
    ChevronRight, FileText, ArrowLeft, MapPin, Home,
    Building2, LayoutGrid, Globe, AlertTriangle, Info,
    User as UserIcon, KeyRound, CheckCircle, HelpCircle,
    Network, Server, Bot, Table as TableIcon, DoorOpen,
    Maximize2 as Maximize2Icon, Minimize2 as Minimize2Icon,
    Plus, Edit3, ArrowUpRight, BarChart, View, Cuboid, LogOut, LogIn,
    MoreVertical as MoreVerticalIcon, Radar, Code, LifeBuoy, BookOpen,
    PanelBottomOpen, UserCog, UserX, Map as MapIcon
} from 'lucide-react';
import ErrorBoundary from '@/components/app/ErrorBoundary';
import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { getRandomImage, getRandomizedCoordinates } from '@/lib/app-utils';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { AppButton } from '@/components/app/common/AppButton';
import { ScrollArea } from '@/components/app/common/ScrollArea';
import CesiumViewer from '@/components/app/map/CesiumViewer';
import UrlConfigModal from '@/components/app/modals/UrlConfigModal';
import ObjectEditModal from '@/components/app/modals/ObjectEditModal';
import FacilityLandingPage from '@/components/app/landing/FacilityLandingPage';
import AiAssistantModal from '@/components/app/modals/AiAssistantModal';
import InsightsDashboard from '@/components/app/views/InsightsDashboard';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';
import AssetListModal from '@/components/app/modals/AssetListModal';
import SpaceListModal from '@/components/app/modals/SpaceListModal';
import CreateAssetModal from '@/components/app/modals/CreateAssetModal';
import DocsPlusModal from '@/components/app/modals/DocsPlusModal';
import ApiDocViewer from '@/components/app/views/ApiDocViewer';
import NavigatorView from '@/components/app/views/NavigatorView';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { useUser, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ApiConfigModal from '@/components/app/modals/ApiConfigModal';
import MapConfigModal from '@/components/app/modals/MapConfigModal';
import PdfViewerModal from '@/components/app/modals/PdfViewerModal';


export const AppContext = React.createContext<{ theme: string; allData?: any[] }>({ theme: 'dark', allData: [] });

type GroupedFacilities = {
    [key: string]: any[];
};


function AppContent() {
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const router = useRouter();

    const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
    const [isRightSidebarExpanded, setIsRightSidebarExpanded] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [theme, setTheme] = useState('dark');
    const [activeApp, setActiveApp] = useState('home');
    const [viewMode, setViewMode] = useState('grid');
    const [isConfigOpen, setConfigOpen] = useState(false);
    const [isApiConfigOpen, setApiConfigOpen] = useState(false);
    const [isMapConfigOpen, setMapConfigOpen] = useState(false);
    const [editingObject, setEditingObject] = useState<any>(null);
    const [selectedFacility, setSelectedFacility] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [aiAssistantType, setAiAssistantType] = useState<string | null>(null);
    const [globalSearch, setGlobalSearch] = useState('');
    const [zoomTarget, setZoomTarget] = useState(null);

    const [navigatorTreeData, setNavigatorTreeData] = useState<any[]>([]);
    const [isNavigatorLoading, setIsNavigatorLoading] = useState(false);
    
    // Store only the serializable config values, not the components.
    const [appConfigs, setAppConfigs] = useState(() => {
        const initialConfigs: Record<string, any> = {};
        for (const key in DEFAULT_APP_CONFIGS) {
            const { icon, label, ...serializableConfig } = DEFAULT_APP_CONFIGS[key];
            initialConfigs[key] = serializableConfig;
        }
        return initialConfigs;
    });

    const [allData, setAllData] = useState<any[]>([]);
    const [facilities, setFacilities] = useState<any[]>([]);
    const [groupedFacilities, setGroupedFacilities] = useState<GroupedFacilities>({});
    const [isAssetListOpen, setIsAssetListOpen] = useState(false);
    const [isRoomListOpen, setIsRoomListOpen] = useState(false);
    const [isDocsPlusOpen, setIsDocsPlusOpen] = useState(false);
    const [isCreateAssetOpen, setIsCreateAssetOpen] = useState(false);
    const [modalFacility, setModalFacility] = useState<any>(null);
    const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);
    const [moreMenuOpen, setMoreMenuOpen] = useState(false);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const isMobile = useIsMobile();
    const isLight = theme === 'light';
    const [drawingViewerUrl, setDrawingViewerUrl] = useState<string | null>(null);

    const t = THEMES[theme];

    const buildNavigatorTree = useCallback((items: any[]) => {
        const buildings = items.filter(item => item.category === 'Building');
        const storeys = items.filter(item => item.category === 'Building Storey');
    
        const buildingMap = new Map();
        buildings.forEach(building => {
            buildingMap.set(building.commonName || building.name, {
                ...building,
                children: []
            });
        });
    
        storeys.forEach(storey => {
            const parentBuilding = buildingMap.get(storey.buildingCommonName);
            if (parentBuilding) {
                parentBuilding.children.push(storey);
            }
        });
    
        const sortedTree = Array.from(buildingMap.values());
        sortedTree.forEach(building => {
            building.children.sort((a: any, b: any) => 
                (a.commonName || a.name || '').localeCompare(b.commonName || b.name || '', undefined, { numeric: true })
            );
        });
        sortedTree.sort((a,b) => (a.commonName || a.name || '').localeCompare(b.commonName || b.name || ''));
        return sortedTree;
    }, []);

    const fetchPortfolioData = useCallback(async () => {
        setIsLoadingData(true);
        try {
            // More targeted fetch to avoid 500 errors.
            const facilityObjects = await fetchAssetPlusData([
                ["category", "=", "Building"], "or", 
                ["category", "=", "Building Storey"]
            ]);
            
            if (!facilityObjects || facilityObjects.length === 0) {
                 toast({
                    variant: "default",
                    title: "Inga byggnader hittades",
                    description: "API-anropet lyckades men returnerade inga byggnader. Kontrollera API-konfigurationen.",
                });
                setFacilities([]);
                setGroupedFacilities({});
                setIsLoadingData(false);
                return;
            }
            
            // This contains all foundational data (buildings, storeys) for Doris
            setAllData(facilityObjects); 
            
            const buildings = facilityObjects.filter(item => item.category === 'Building');

            const facilitiesWithImages = buildings.map((f:any) => ({
                ...f,
                name: f.commonName || f.buildingCommonName || f.name || 'Unnamed Building',
                image: f.image || getRandomImage(f.fmGuid),
                coordinates: f.coordinates?.lat ? f.coordinates : getRandomizedCoordinates(),
                area: f.area || 'N/A',
                numberOfLevels: 'N/A',
                numberOfSpaces: 0 
            }));
            
            facilitiesWithImages.sort((a,b) => (a.name || "").localeCompare(b.name || ""));
            setFacilities(facilitiesWithImages);
            
            const grouped = facilitiesWithImages.reduce((Acc: GroupedFacilities, facility) => {
                const siteName = facility.complexCommonName || 'Uncategorized';
                if (!Acc[siteName]) {
                    Acc[siteName] = [];
                }
                Acc[siteName].push(facility);
                return Acc;
            }, {});
            setGroupedFacilities(grouped);

        } catch (e: any) {
             toast({
                variant: "destructive",
                title: "Portfolio could not be loaded",
                description: e.message || 'Unknown error fetching data',
            });
        } finally {
            setIsLoadingData(false);
        }
    }, [toast]);
    
    const fetchNavigatorData = useCallback(async () => {
        // Reuse the data already fetched by fetchPortfolioData if available
        if (allData.length > 0) {
             const constructedTree = buildNavigatorTree(allData);
             setNavigatorTreeData(constructedTree);
             return;
        }
        
        setIsNavigatorLoading(true);
        try {
            const navigatorObjects = await fetchAssetPlusData([
                ["category", "=", "Building"], "or",
                ["category", "=", "Building Storey"]
            ]);
            const constructedTree = buildNavigatorTree(navigatorObjects);
            setNavigatorTreeData(constructedTree);
        } catch (e: any) {
            toast({
                variant: "destructive",
                title: "Navigator could not be loaded",
                description: e.message || 'Unknown error fetching navigator data',
            });
        } finally {
            setIsNavigatorLoading(false);
        }
    }, [toast, allData, buildNavigatorTree]);

    useEffect(() => {
        if(user) {
           fetchPortfolioData();
           fetchNavigatorData();
        }
    }, [fetchPortfolioData, fetchNavigatorData, user]);


    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchFocused(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSaveObject = async (updatedData: any) => {
        try {
            await (await import('@/services/asset-plus-service')).updateAssetPlus(updatedData);
            toast({ title: "Saved!", description: `${updatedData.name || 'Object'} has been updated.` });
            setEditingObject(null);
            await fetchPortfolioData();
        } catch (e: any) {
            toast({ variant: "destructive", title: "Save failed", description: e.message });
        }
    };
    
    const handleCreateAsset = async (newAssetData: any) => {
         try {
            console.log("Creating asset (simulated):", newAssetData);
            toast({ title: "Asset created!", description: `${newAssetData.commonName} has been added (simulated).` });
            setIsCreateAssetOpen(false);
        } catch (e: any) {
            toast({ variant: "destructive", title: "Failed", description: e.message });
        }
    };
    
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

    const handleNavigatorNodeClick = (node: any) => {
        if (node.category === 'Building' || node.category === 'Building Storey') {
            setSelectedFacility(node);
        } else {
            setEditingObject(node);
        }
    };

    const filteredGroupedFacilities = useMemo(() => {
        if (!globalSearch || !(activeApp === 'portfolio' && viewMode === 'grid')) {
            return groupedFacilities;
        }
        const term = globalSearch.toLowerCase();
        const filteredGroups: GroupedFacilities = {};
        for (const siteName in groupedFacilities) {
            const matchingFacilities = groupedFacilities[siteName].filter(f =>
                (f.name || '').toLowerCase().includes(term)
            );
            if (matchingFacilities.length > 0) {
                filteredGroups[siteName] = matchingFacilities;
            }
        }
        return filteredGroups;
    }, [globalSearch, groupedFacilities, activeApp, viewMode]);
    
    const openAssistant = (type: string) => {
        setAiAssistantType(type);
        setIsAiOpen(true);
    };
    
    const openAssetList = (facility: any) => { setModalFacility(facility); setIsAssetListOpen(true); }
    const openRoomList = (facility: any) => { setModalFacility(facility); setIsRoomListOpen(true); }
    const openCreateAsset = (facility: any) => { setModalFacility(facility); setIsCreateAssetOpen(true); }
    const openDocsPlus = (facility: any) => { setModalFacility(facility); setIsDocsPlusOpen(true); }

     const handleLogin = () => {
        router.push('/login');
        setUserMenuOpen(false);
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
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

    const renderHomePage = () => {
        return (
            <ScrollArea className="h-full relative">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)', filter: 'brightness(0.3)' }} />
                <div className="relative h-full flex flex-col items-center justify-start text-center p-4 sm:p-8 pt-[15vh] space-y-6">
                    <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to<br />My SWG</h1>
                    <p className="max-w-xl text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twin and property data</p>

                    <div className="pt-8 sm:pt-12 w-full max-w-2xl mx-auto">
                        <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-center gap-2"><Sparkles className="text-purple-400"/> AI Assistants</h3>
                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                <button onClick={() => openAssistant('gunnar')} className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                                    <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white"><Database size={20} /></div>
                                    <div className="text-left"><div className="font-bold text-white">Gunnar</div><div className="text-xs text-zinc-400">Data Assistant</div></div>
                                </button>
                                <button onClick={() => openAssistant('ilean')} className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white"><FileQuestion size={20} /></div>
                                    <div className="text-left"><div className="font-bold text-white">Ilean</div><div className="text-xs text-zinc-400">Document Assistant</div></div>
                                </button>
                                <button onClick={() => openAssistant('doris')} className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10 sm:col-span-2 lg:col-span-1">
                                    <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-white"><Server size={20} /></div>
                                    <div className="text-left"><div className="font-bold text-white">Doris</div><div className="text-xs text-zinc-400">FM Access Assistant</div></div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </ScrollArea>
        );
    }

    const renderContent = () => {
        if (isUserLoading) {
            return <div className={`h-full w-full flex items-center justify-center ${t.bg} gap-3 ${t.text}`}><Loader2 className="animate-spin text-blue-500"/> Loading session...</div>;
        }
        if (!user) {
             return <div className="h-full flex items-center justify-center flex-col gap-4 text-center p-8">
                <UserX size={48} className="text-red-500" />
                <h2 className="text-2xl font-bold">You are not logged in</h2>
                <p className={t.textSec}>Please log in to access the application.</p>
                <Button variant="default" onClick={handleLogin}>
                    <LogIn className="mr-2"/> Log in
                </Button>
            </div>
        }

        if (activeApp === 'insights') return <InsightsDashboard />;
        
        if (selectedFacility) {
            return (
                <FacilityLandingPage
                    facility={selectedFacility}
                    onClose={() => setSelectedFacility(null)}
                    onEdit={(f:any) => setEditingObject(f)}
                    onOpenMap={() => { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(selectedFacility.coordinates); setSelectedFacility(null); }}
                    onOpenNavigator={(f:any) => { setActiveApp('navigation'); setSelectedFacility(null); }}
                    onOpen360={() => { setActiveApp('portfolio'); setViewMode('360'); setSelectedFacility(null); }}
                    onShowAssets={openAssetList}
                    onShowRooms={openRoomList}
                    onCreateAsset={openCreateAsset}
                    onShowDocs={openDocsPlus}
                />
            );
        }
        if (activeApp === 'home') return renderHomePage();
        if (activeApp === 'portfolio') {
            if (viewMode === 'map' || viewMode === '360' || viewMode === '2d') return <CesiumViewer facilities={facilities} onSearchAndZoom={zoomTarget} viewMode={viewMode} activeFacility={selectedFacility} onSelectFacility={setSelectedFacility} />;
            return (
                <ScrollArea className="h-full">
                    <div className="p-4 sm:p-8 space-y-10">
                        {isLoadingData ? (
                            <div className={`flex flex-col items-center justify-center h-96 gap-2 ${t.textSec}`}>
                                <Loader2 className="animate-spin text-blue-500" size={48} />
                                <span className="font-medium">Loading Portfolio...</span>
                            </div>
                        ) : Object.keys(filteredGroupedFacilities).length > 0 ? (
                            Object.entries(filteredGroupedFacilities).map(([siteName, buildings]) => (
                                <div key={siteName}>
                                    <div className="mb-4">
                                        <h2 className={`text-lg font-bold tracking-tight ${t.text}`}>{siteName}</h2>
                                        <div className="flex items-center gap-1.5 mt-1.5">
                                            {buildings.map((building: any) => (
                                                <div 
                                                    key={building.fmGuid} 
                                                    className={`h-1.5 w-1.5 rounded-full transition-colors ${hoveredBuilding === building.fmGuid ? t.text : 'bg-zinc-700'}`} 
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex overflow-x-auto gap-4 sm:gap-6 pb-4 -mb-4 scrollbar-thin">
                                        {buildings.map((f: any) => (
                                            <div
                                                key={f.fmGuid}
                                                onClick={() => setSelectedFacility(f)}
                                                onMouseEnter={() => setHoveredBuilding(f.fmGuid)}
                                                onMouseLeave={() => setHoveredBuilding(null)}
                                                className={`w-40 shrink-0 ${t.card} border ${t.border} rounded-lg overflow-hidden group hover:border-blue-500/50 transition-all shadow-md hover:shadow-lg cursor-pointer`}
                                            >
                                                <div className={`h-24 ${t.card} relative`}>
                                                    <img
                                                        src={f.image || getRandomImage(f.fmGuid)}
                                                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                                                        alt={f.name}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                                    <div className="absolute bottom-3 left-3 right-3">
                                                         <h3 className={`text-sm font-bold text-white`}>{f.name}</h3>
                                                         <p className={`text-[10px] font-sans text-zinc-400 truncate`}>{f.address || 'No address'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className={`col-span-full text-center ${t.textSec} p-10 font-mono`}>
                                {globalSearch ? `No buildings found for "${globalSearch}".` : "No buildings found in portfolio."}
                            </div>
                        )}
                    </div>
                </ScrollArea>
            );
        }
        if (activeApp === 'navigation') {
            return (
                <NavigatorView
                    treeData={navigatorTreeData}
                    isLoading={isNavigatorLoading}
                    onNodeClick={handleNavigatorNodeClick}
                    onShowMatrix={(node) => setEditingObject(node)}
                    onShowDrawing={(url) => setDrawingViewerUrl(url)}
                />
            );
        }

        const currentAppConfig = appConfigs[activeApp];
        if (currentAppConfig && currentAppConfig.url) {
            return (
                <div className={`h-full w-full ${t.bg} flex flex-col`}>
                    <div className={`${t.bgSec} h-10 border-b ${t.border} flex items-center px-4 justify-between text-xs ${t.textSec}`}>
                        <span className="flex items-center gap-2 truncate max-w-[70%]"><Globe size={12}/> {currentAppConfig.url}</span>
                        <span>External Module (Iframe)</span>
                    </div>
                    <iframe src={currentAppConfig.url} className="flex-1 w-full h-full border-0" title={DEFAULT_APP_CONFIGS[activeApp]?.label} sandbox="allow-same-origin allow-scripts allow-forms" />
                </div>
            );
        }

        return <div className={`h-full flex items-center justify-center ${t.textSec} font-medium italic`}>Application "{DEFAULT_APP_CONFIGS[activeApp]?.label || activeApp}" has no URL configured.</div>;
    };
    
    const renderMobileNav = () => {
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

        if (!isMobileMenuOpen) return null;

        return (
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
        );
    };

    return (
        <AppContext.Provider value={{ theme, allData }}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans relative`}>
                 {isMobile && !selectedFacility && (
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
                

                <aside className={`fixed md:static inset-y-0 left-0 z-40 transition-all duration-300 ${isSidebarExpanded ? 'translate-x-0 w-48' : '-translate-x-full md:translate-x-0 md:w-16'} ${isMobile ? 'hidden' : ''} ${t.bgSec} border-r ${t.border} flex flex-col shadow-lg md:shadow-none`}>
                    <div className={`p-2 flex h-16 border-b ${t.border} items-center justify-center`}>
                        <AppButton onClick={() => setIsSidebarExpanded(!isSidebarExpanded)} variant="ghost" className="h-10 w-10"> <MenuIcon size={20} /> </AppButton>
                    </div>
                    <div className={`transition-opacity duration-200 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:opacity-100'}`}>
                        <nav className="flex-1 p-2 space-y-1">
                            <AppButton onClick={() => { setActiveApp('home'); setSelectedFacility(null); }} variant={activeApp === 'home' ? 'default' : 'ghost'} className={`w-full !justify-start gap-3`} title={isSidebarExpanded ? "" : "Home"}><Home size={18} /><span className={`${!isSidebarExpanded && 'hidden'}`}>Home</span></AppButton>
                            <div className={`h-px ${t.border} my-2 mx-1`} />
                            {Object.entries(DEFAULT_APP_CONFIGS).map(([key, cfg]: [string, any]) => {
                                const IconComp = cfg.icon || Box;
                                const currentAppConfig = appConfigs[key] || {};
                                return (
                                    <AppButton key={key} onClick={() => { if (cfg.openMode === 'external' && currentAppConfig.url) { window.open(currentAppConfig.url, '_blank'); } else { setActiveApp(key); } }} variant={activeApp === key ? 'default' : 'ghost'} className="w-full !justify-start gap-3" title={isSidebarExpanded ? "" : String(cfg.label)} >
                                        <IconComp size={18} /> <span className={`${!isSidebarExpanded && 'hidden'}`}>{String(cfg.label)}</span>
                                        {cfg.openMode === 'external' && <ExternalLink size={12} className={`ml-auto ${!isSidebarExpanded && 'hidden'}`} />}
                                    </AppButton>
                                );
                            })}
                        </nav>
                    </div>
                </aside>
                
                <div className="flex-1 flex flex-col min-w-0 w-full relative">
                    <header className={`h-16 border-b ${t.border} flex items-center px-2 sm:px-4 justify-between ${t.bgSec} z-30 shrink-0 sticky top-0`}>
                        <div className="flex items-center gap-1 sm:gap-2">
                             <AppButton onClick={() => setActiveApp('home')} variant="ghost" className="md:hidden h-10 w-10"> <Home size={20} /> </AppButton>
                             <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                                <AppButton title="Portfolio" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={(activeApp === 'portfolio' && viewMode === 'grid') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><LayoutGrid size={16}/></AppButton>
                                <AppButton title="Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={(activeApp === 'portfolio' && viewMode === 'map') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Globe size={16}/></AppButton>
                                <AppButton title="Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Network size={16}/></AppButton>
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
                            <AppButton onClick={() => setIsRightSidebarExpanded(!isRightSidebarExpanded)} variant="ghost" className="h-10 w-10"> <MenuIcon size={20} /> </AppButton>
                        </div>
                    </header>
                    <main className={`flex-1 relative overflow-auto ${isLight ? 'bg-zinc-100' : 'bg-[#050505]'} flex flex-row`}>
                        <div className={`flex-1 overflow-auto h-full ${t.bg} ${isMobile ? 'pb-14' : ''}`}>{renderContent()}</div>
                         <aside className={`transition-all duration-300 ${isRightSidebarExpanded ? 'w-80' : 'w-0'} border-l ${t.border} ${t.bgSec} flex flex-col overflow-hidden`}>
                            <Accordion type="single" collapsible className="w-full" defaultValue="">
                                <AccordionItem value="item-1">
                                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><LifeBuoy className="text-blue-500" size={18}/> Support</div></AccordionTrigger>
                                    <AccordionContent className={`p-4 text-center ${t.textSec} text-xs`}>
                                        Support functionality coming soon.
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="item-2">
                                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><BookOpen className="text-cyan-500" size={18}/> Dokumentation</div></AccordionTrigger>
                                    <AccordionContent className="p-0 h-[60vh]">
                                        <ApiDocViewer />
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="item-3">
                                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><MessageSquare className="text-purple-500" size={18}/> Chat</div></AccordionTrigger>
                                    <AccordionContent className={`p-4 text-center ${t.textSec} text-xs`}>
                                        Chat functionality coming soon.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </aside>
                    </main>
                </div>
                {renderMobileNav()}
                <UrlConfigModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} configs={appConfigs} onSave={(c) => setAppConfigs(c)} />
                <ApiConfigModal isOpen={isApiConfigOpen} onClose={() => setApiConfigOpen(false)} />
                <MapConfigModal isOpen={isMapConfigOpen} onClose={() => setMapConfigOpen(false)} />
                {editingObject && <ObjectEditModal isOpen={!!editingObject} onClose={() => setEditingObject(null)} object={editingObject} onSave={handleSaveObject} />}
                <AiAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} initialAssistant={aiAssistantType} allData={allData} />
                {modalFacility && <AssetListModal isOpen={isAssetListOpen} onClose={() => setIsAssetListOpen(false)} facility={modalFacility} allData={allData} />}
                {modalFacility && <SpaceListModal isOpen={isRoomListOpen} onClose={() => setIsRoomListOpen(false)} facility={modalFacility} />}
                {modalFacility && <CreateAssetModal isOpen={isCreateAssetOpen} onClose={() => setIsCreateAssetOpen(false)} facility={modalFacility} onSave={handleCreateAsset} />}
                {modalFacility && <DocsPlusModal isOpen={isDocsPlusOpen} onClose={() => setIsDocsPlusOpen(false)} facility={modalFacility} />}
                {drawingViewerUrl && <PdfViewerModal url={drawingViewerUrl} onClose={() => setDrawingViewerUrl(null)} />}
            </div>
        </AppContext.Provider>
    );
}

export default function App() { return <ErrorBoundary><AppContent /></ErrorBoundary>; }
