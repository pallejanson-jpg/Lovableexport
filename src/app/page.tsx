
'use client';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
    MessageSquare, Search, Sparkles, LayoutDashboard, Box, Settings, 
    User, Bell, Database, FileQuestion, CheckCircle2, 
    Sun, Moon, MoreVertical, Menu as MenuIcon, Activity, Archive, X as XIcon, ExternalLink, 
    ChevronRight, FileText, ArrowLeft, MapPin, Home,
    Building2, LayoutGrid, Globe, AlertTriangle, Info,
    User as UserIcon, KeyRound, RefreshCw, CheckCircle, HelpCircle,
    Network, Server, Bot, Table as TableIcon, DoorOpen,
    Maximize2 as Maximize2Icon, Minimize2 as Minimize2Icon,
    Plus, Edit3, ArrowUpRight, BarChart, View, Cuboid,
    MoreVertical as MoreVerticalIcon, Radar, Code
} from 'lucide-react';
import ErrorBoundary from '@/components/app/ErrorBoundary';
import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { buildTree, filterTree, getRandomImage, getRandomizedCoordinates } from '@/lib/app-utils';
import { fetchAssetPlusData, updateAssetPlus } from '@/services/asset-plus-service';
import { AppButton } from '@/components/app/common/AppButton';
import { ScrollArea } from '@/components/app/common/ScrollArea';
import CesiumViewer from '@/components/app/map/CesiumViewer';
import UrlConfigModal from '@/components/app/modals/UrlConfigModal';
import ObjectEditModal from '@/components/app/modals/ObjectEditModal';
import FacilityLandingPage from '@/components/app/landing/FacilityLandingPage';
import AiAssistantModal from '@/components/app/modals/AiAssistantModal';
import InsightsDashboard from '@/components/app/views/InsightsDashboard';
import TreeNode from '@/components/app/tree/TreeNode';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';
import AssetListModal from '@/components/app/modals/AssetListModal';
import RoomListModal from '@/components/app/modals/RoomListModal';
import CreateAssetModal from '@/components/app/modals/CreateAssetModal';
import ApiDocViewer from '@/components/app/views/ApiDocViewer';

export const AppContext = React.createContext<{ theme: string; allData?: any[] }>({ theme: 'dark', allData: [] });

function AppContent() {
    const { toast } = useToast();
    const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
    const [theme, setTheme] = useState('dark');
    const [activeApp, setActiveApp] = useState('home');
    const [viewMode, setViewMode] = useState('grid');
    const [isConfigOpen, setConfigOpen] = useState(false);
    const [editingObject, setEditingObject] = useState<any>(null);
    const [selectedFacility, setSelectedFacility] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error' | 'warning'>('idle');
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [aiAssistantType, setAiAssistantType] = useState<string | null>(null);
    const [globalSearch, setGlobalSearch] = useState('');
    const [zoomTarget, setZoomTarget] = useState(null);
    const [appConfigs, setAppConfigs] = useState(DEFAULT_APP_CONFIGS);
    const [allData, setAllData] = useState<any[]>([]);
    const [treeData, setTreeData] = useState<{ tree: any[], facilities: any[] }>({ tree: [], facilities: [] });
    const [treeSearch, setTreeSearch] = useState('');
    const [isAssetListOpen, setIsAssetListOpen] = useState(false);
    const [isRoomListOpen, setIsRoomListOpen] = useState(false);
    const [isCreateAssetOpen, setIsCreateAssetOpen] = useState(false);
    const [modalFacility, setModalFacility] = useState<any>(null);

    const t = THEMES[theme];

    const fetchPortfolioData = useCallback(async () => {
        setIsLoadingData(true);
        setSyncStatus('loading');
        try {
            // This specialized filter fetches only objects of type 2 (Buildings)
            const buildingFilter = [["objectType", "=", 2]];
            const allObjects = await fetchAssetPlusData(buildingFilter);

            console.log(`API found ${allObjects.length} buildings.`);

            if (allObjects.length === 0) {
                 toast({
                    variant: "default",
                    title: "Inga byggnader hittades",
                    description: "API-anropet lyckades men returnerade inga byggnader.",
                });
                setSyncStatus('warning');
                setTreeData({ tree: [], facilities: [] });
                return;
            }

            const facilitiesWithImages = allObjects.map((f:any) => ({
                ...f,
                name: f.buildingCommonName || f.name || 'Unnamed Building',
                image: f.image || getRandomImage(f.fmGuid),
                 coordinates: f.coordinates?.lat ? f.coordinates : getRandomizedCoordinates(),
                area: 'N/A' // Placeholder, will be calculated in buildTree if full data is loaded
            }));
            
            facilitiesWithImages.sort((a,b) => (a.name || "").localeCompare(b.name || ""));

            setTreeData(prev => ({...prev, facilities: facilitiesWithImages }));
            setSyncStatus('success');
        } catch (e: any) {
             toast({
                variant: "destructive",
                title: "Portfolio could not be loaded",
                description: e.message || 'Unknown error fetching buildings',
            });
            setSyncStatus('error');
        } finally {
            setIsLoadingData(false);
        }
    }, [toast]);

    const updateData = useCallback(async (manual = false) => {
        setIsLoadingData(true);
        setSyncStatus('loading');
        if (manual) toast({ title: "Updating data...", description: "Connecting to Asset+ API." });

        try {
            // Fetches all relevant data for the tree (buildings, levels, spaces)
            const dataArray = await fetchAssetPlusData();

            console.log('Fetched data:', dataArray); // <-- ADDED THIS LINE

            const normalizedData = dataArray.map((item: any) => ({
                ...item
            }));

            setAllData(normalizedData);
            const { tree, facilities } = buildTree(normalizedData);
            setTreeData({ tree, facilities });

            if (manual) {
                if (facilities.length > 0) {
                     toast({
                        title: "Sync successful!",
                        description: `Fetched ${facilities.length} buildings and ${normalizedData.length - facilities.length} other objects.`,
                    });
                    setSyncStatus('success');
                } else {
                    toast({
                        variant: "destructive",
                        title: "Connection OK, but no buildings were returned.",
                        description: `API response contained ${normalizedData.length} objects total.`,
                    });
                     setSyncStatus('warning');
                }
            } else {
                 setSyncStatus('success');
            }

        } catch (e: any) {
            console.error("Sync Error:", e);
            setSyncStatus('error');
            toast({
                variant: "destructive",
                title: "Sync Error",
                description: e.message || 'Unknown error during synchronization',
            });
            setTreeData({ tree: [], facilities: [] });
        } finally {
            setIsLoadingData(false);
            if (manual) {
                setTimeout(() => setSyncStatus('idle'), 5000);
            }
        }
    }, [toast]);


    useEffect(() => {
        fetchPortfolioData();
    }, [fetchPortfolioData]);

    const handleSaveObject = async (updatedData: any) => {
        try {
            await updateAssetPlus(updatedData);
            toast({ title: "Saved!", description: `${updatedData.name || 'Object'} has been updated.` });
            setEditingObject(null);
            // Decide whether to refresh portfolio or full tree
            if (updatedData.objectType === 2) {
                await fetchPortfolioData();
            } else {
                await updateData(false); // Quick refresh of the tree data
            }
        } catch (e: any) {
            toast({ variant: "destructive", title: "Save failed", description: e.message });
        }
    };
    
    const handleCreateAsset = async (newAssetData: any) => {
         try {
            console.log("Creating asset (simulated):", newAssetData);
            toast({ title: "Asset created!", description: `${newAssetData.commonName} has been added (simulated).` });
            setIsCreateAssetOpen(false);
            await updateData(true);
        } catch (e: any) {
            toast({ variant: "destructive", title: "Failed", description: e.message });
        }
    };

    const handleSearch = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const term = globalSearch.toLowerCase();
            const match = treeData.facilities.find(f => (f.name || f.buildingMetaDataName || '').toLowerCase().includes(term));
            if (match && match.coordinates) {
                if (activeApp === 'portfolio' && viewMode === 'map') {
                    setZoomTarget(match.coordinates);
                } else {
                    setActiveApp('portfolio');
                    setViewMode('map');
                    setZoomTarget(match.coordinates);
                }
                toast({ title: `Found: ${match.name}` });
            } else {
                toast({ variant: "destructive", title: 'Building not found.' });
            }
        }
    };
    
    const openAssistant = (type: string) => {
        setAiAssistantType(type);
        setIsAiOpen(true);
    };

    const visibleTree = useMemo(() => {
        if (!treeSearch) return treeData.tree;
        return filterTree(treeData.tree, treeSearch);
    }, [treeData.tree, treeSearch]);
    
    const handleNodeClick = (node: any) => {
        if (node.type === 'building' || node.type === 'group') {
             const facility = treeData.facilities.find(f => f.fmGuid === (node.buildingFmGuid || node.fmGuid));
             if(facility) setSelectedFacility(facility);
        } else {
             setEditingObject(node);
        }
    };

    const openAssetList = (facility: any) => { setModalFacility(facility); setIsAssetListOpen(true); }
    const openRoomList = (facility: any) => { setModalFacility(facility); setIsRoomListOpen(true); }
    const openCreateAsset = (facility: any) => { setModalFacility(facility); setIsCreateAssetOpen(true); }

    const renderHomePage = () => {
        return (
            <div className="h-full relative overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)', filter: 'brightness(0.3)' }} />
                <div className="relative h-full flex flex-col items-center justify-start text-center p-8 pt-[15vh] space-y-6">
                    <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to<br />My SWG</h1>
                    <p className="max-w-xl text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twin and property data</p>

                    <div className="pt-12 w-full max-w-2xl mx-auto">
                        <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-center gap-2"><Sparkles className="text-purple-400"/> AI Assistants</h3>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button onClick={() => openAssistant('gunnar')} className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                                    <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white"><Database size={20} /></div>
                                    <div className="text-left"><div className="font-bold text-white">Gunnar</div><div className="text-xs text-zinc-400">Data Assistant</div></div>
                                </button>
                                <button onClick={() => openAssistant('ilean')} className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                                    <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white"><FileQuestion size={20} /></div>
                                    <div className="text-left"><div className="font-bold text-white">Ilean</div><div className="text-xs text-zinc-400">Document Assistant</div></div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const renderContent = () => {
        if (activeApp === 'insights') return <InsightsDashboard />;
        if (activeApp === 'api_docs') return <ApiDocViewer />;

        if (selectedFacility) {
            return (
                <FacilityLandingPage
                    facility={selectedFacility}
                    onClose={() => setSelectedFacility(null)}
                    onEdit={(f:any) => setEditingObject(f)}
                    onOpenMap={() => { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(selectedFacility.coordinates); setSelectedFacility(null); }}
                    onOpenNavigator={(f:any) => { setActiveApp('navigation'); setTreeSearch(f.name); setSelectedFacility(null); }}
                    onOpen2D={() => { setActiveApp('portfolio'); setViewMode('2d'); setSelectedFacility(null); }}
                    onOpen3D={() => { setActiveApp('portfolio'); setViewMode('3d'); setSelectedFacility(null); }}
                    onShowInsights={() => setActiveApp('insights')}
                    onOpen360={() => { setActiveApp('portfolio'); setViewMode('360'); setSelectedFacility(null); }}
                    onShowAssets={openAssetList}
                    onShowRooms={openRoomList}
                    onCreateAsset={openCreateAsset}
                />
            );
        }
        if (activeApp === 'home') return renderHomePage();
        if (activeApp === 'portfolio') {
            if (viewMode === 'map' || viewMode === '360' || viewMode === '2d' || viewMode === '3d') return <CesiumViewer facilities={treeData.facilities} onSearchAndZoom={zoomTarget} viewMode={viewMode} activeFacility={selectedFacility} onSelectFacility={(f:any) => setSelectedFacility(f)} />;
            return (
                <ScrollArea className="h-full p-8">
                    <div className="flex justify-between items-center mb-8"><h2 className={`text-3xl font-bold tracking-tight ${t.text}`}>Portfolio Overview</h2><AppButton variant="primary" onClick={() => { setEditingObject({}); }}><Plus size={18} className="mr-2" /> Add Building</AppButton></div>
                    {isLoadingData ? <div className="flex flex-col items-center justify-center h-64 gap-2 text-zinc-500"><Loader2 className="animate-spin text-blue-500" size={48} /><span className="font-medium">Loading buildings...</span></div> :
                     syncStatus === 'error' ? <div className="col-span-full text-center text-red-500 bg-red-500/10 p-10 font-mono rounded-lg border border-red-500/20">Portfolio could not be loaded. Check API settings.</div> :
                     treeData.facilities.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {treeData.facilities.map((f: any) => (
                                <div key={f.fmGuid || Math.random()} onClick={() => setSelectedFacility(f)} className={`${t.card} border ${t.border} rounded-2xl overflow-hidden group hover:border-blue-500/50 transition-all shadow-md hover:shadow-xl cursor-pointer`}>
                                    <div className="h-40 bg-zinc-800 relative"><img src={f.image || getRandomImage(f.fmGuid)} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt={f.name} /><div className="absolute top-2 right-2 flex gap-1"><AppButton variant="ghost" className="bg-black/40 backdrop-blur text-white h-8 w-8 p-0" onClick={(e) => { e.stopPropagation(); setEditingObject(f); }} title="Edit"><Edit3 size={14} /></AppButton></div></div>
                                    <div className="p-4"><h3 className={`text-lg font-bold mb-1 ${t.text}`}>{f.name}</h3><p className={`text-xs font-mono mb-3 ${t.textSec}`}>{f.fmGuid}</p><div className="flex justify-between items-end border-t border-zinc-800 pt-3"><div className="space-y-0"><p className="text-[10px] text-zinc-500 uppercase font-black">Area</p><p className="text-xs text-blue-500 font-bold">{f.area}</p></div><AppButton variant="ghost" className="text-xs uppercase font-bold text-blue-600 flex items-center gap-1 -mr-2">View <ArrowUpRight size={12} /></AppButton></div></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                         <div className="col-span-full text-center text-zinc-500 p-10 font-mono">No buildings found. Run a manual sync for the full tree.</div>
                    )}
                </ScrollArea>
            );
        }
        if (activeApp === 'navigation') {
            return (
                <div className={`h-full flex flex-col ${t.bg}`}>
                    <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-4">
                        <div className="flex-shrink-0">
                           <h2 className="text-base font-black italic uppercase whitespace-nowrap text-white">Building Navigator</h2>
                           <p className="text-xs text-zinc-500">Building &gt; Level &gt; Space</p>
                        </div>
                        <AppButton onClick={() => updateData(true)} variant="ghost" title="Refresh Hierarchy">{isLoadingData ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}</AppButton>
                        <div className="relative flex-1 max-w-xs"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/><input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-full outline-none ${t.text}`} placeholder="Filter hierarchy..." value={treeSearch} onChange={e => setTreeSearch(e.target.value)} /></div>
                     </div>
                    <ScrollArea className="flex-1 p-4">
                        {isLoadingData && treeData.tree.length === 0 ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-blue-600" size={32} /></div> : visibleTree.length > 0 ? visibleTree.map(node => (
                           <TreeNode key={node.id} node={node} onShowMatrix={setEditingObject} onNodeClick={handleNodeClick} />
                        )) : <div className="text-center text-zinc-500 mt-20 font-medium italic">No hierarchy to display.</div>}
                    </ScrollArea>
                </div>
            );
        }

        const currentAppConfig = appConfigs[activeApp];
        if (currentAppConfig && currentAppConfig.url) {
            return (
                <div className="h-full w-full bg-white flex flex-col">
                    <div className="h-10 bg-zinc-100 border-b border-zinc-200 flex items-center px-4 justify-between text-xs text-zinc-500">
                        <span className="flex items-center gap-2 truncate max-w-[70%]"><Globe size={12}/> {currentAppConfig.url}</span>
                        <span>External Module (Iframe)</span>
                    </div>
                    <iframe src={currentAppConfig.url} className="flex-1 w-full h-full border-0" title={currentAppConfig.label} sandbox="allow-same-origin allow-scripts allow-forms" />
                </div>
            );
        }

        return <div className="h-full flex items-center justify-center text-zinc-500 font-medium italic">Application "{currentAppConfig?.label || activeApp}" has no URL configured.</div>;
    };

    return (
        <AppContext.Provider value={{ theme, allData }}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans relative`}>

                {isSidebarExpanded && <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setIsSidebarExpanded(false)} />}
                
                <aside className={`fixed md:static inset-y-0 left-0 z-30 transition-all duration-300 ${isSidebarExpanded ? 'translate-x-0 w-56' : '-translate-x-full md:translate-x-0 md:w-16'} ${t.bgSec} border-r ${t.border} flex flex-col shadow-lg md:shadow-none`}>
                    <div className="p-2 flex h-16 border-b border-zinc-800 items-center justify-center">
                        <AppButton onClick={() => setIsSidebarExpanded(!isSidebarExpanded)} variant="ghost" className="h-10 w-10"> <MenuIcon size={20} /> </AppButton>
                    </div>
                    <nav className="flex-1 p-2 space-y-1">
                        <AppButton onClick={() => { setActiveApp('home'); }} variant={activeApp === 'home' ? 'default' : 'ghost'} className={`w-full !justify-start gap-3`} title={isSidebarExpanded ? "" : "Home"}><Home size={18} /><span className={`${!isSidebarExpanded && 'hidden'}`}>Home</span></AppButton>
                        <div className={`h-px bg-zinc-800 my-2 mx-1`} />
                        {Object.entries(appConfigs).map(([key, cfg]) => {
                            const IconComp = cfg.icon || Box;
                            return (
                                <AppButton key={key} onClick={() => { if (cfg.openMode === 'external' && cfg.url) { window.open(cfg.url, '_blank'); } else { setActiveApp(key); } }} variant={activeApp === key ? 'default' : 'ghost'} className="w-full !justify-start gap-3" title={isSidebarExpanded ? "" : String(cfg.label)} >
                                    <IconComp size={18} /> <span className={`${!isSidebarExpanded && 'hidden'}`}>{String(cfg.label)}</span>
                                    {cfg.openMode === 'external' && <ExternalLink size={12} className={`ml-auto ${!isSidebarExpanded && 'hidden'}`} />}
                                </AppButton>
                            );
                        })}
                         <div className={`h-px bg-zinc-800 my-2 mx-1`} />
                        <AppButton onClick={() => { setActiveApp('api_docs'); }} variant={activeApp === 'api_docs' ? 'default' : 'ghost'} className="w-full !justify-start gap-3" title={isSidebarExpanded ? "" : "API Docs"}><Code size={18} /><span className={`${!isSidebarExpanded && 'hidden'}`}>API Docs</span></AppButton>
                    </nav>
                </aside>
                
                <div className="flex-1 flex flex-col min-w-0 w-full relative">
                    <header className={`h-16 border-b ${t.border} flex items-center px-4 justify-between ${t.bgSec} z-10 shrink-0`}>
                        <div className="flex items-center gap-2">
                             <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                                <AppButton title="Portfolio" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={(activeApp === 'portfolio' && viewMode === 'grid') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><LayoutGrid size={16}/></AppButton>
                                <AppButton title="Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={(activeApp === 'portfolio' && viewMode === 'map') ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Globe size={16}/></AppButton>
                                <AppButton title="Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 w-8 p-0"><Network size={16}/></AppButton>
                            </div>
                            <AppButton title="Synchronize Data" onClick={() => updateData(true)} variant="ghost" className="h-9 w-9 p-0">
                                {syncStatus === 'loading' ? <Loader2 size={18} className="animate-spin text-blue-500" /> : <RefreshCw size={18} className="text-zinc-400" />}
                            </AppButton>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="relative group hidden sm:block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/><input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-56 outline-none ${t.text} transition-all focus:ring-1 focus:ring-blue-600`} placeholder="Search buildings..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} onKeyDown={handleSearch} /></div>
                            <div className="relative">
                                <AppButton onClick={() => setUserMenuOpen(!userMenuOpen)} variant="ghost" className={`w-9 h-9 p-0 rounded-full ${t.card} border ${t.border}`}><UserIcon size={16} className={t.text} /></AppButton>
                                {userMenuOpen && <div className="absolute right-0 top-12 w-60 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 text-white"><div className="px-4 py-2 border-b border-zinc-800 mb-1"><p className="text-sm font-bold">Admin Session</p></div><AppButton onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><Settings size={14} /> Settings</AppButton><AppButton onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setUserMenuOpen(false); }} variant="ghost" className="w-full !justify-start gap-3 text-sm px-3 py-2"><Moon size={14} /> Change Theme</AppButton></div>}
                            </div>
                        </div>
                    </header>
                    <main className="flex-1 relative overflow-auto bg-[#050505] flex flex-row">
                        <div className="flex-1 overflow-auto h-full">{renderContent()}</div>
                         <aside className="w-80 border-l border-zinc-800 bg-zinc-900/50 p-6 hidden lg:block">
                            <h3 className="text-lg font-bold text-white mb-4">Right Menu</h3>
                            <div className="text-sm text-zinc-400">
                                Content for the right menu can be placed here.
                            </div>
                        </aside>
                    </main>
                </div>
                 <UrlConfigModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} configs={appConfigs} onSave={(c) => setAppConfigs(c)} />
                {editingObject && <ObjectEditModal isOpen={!!editingObject} onClose={() => setEditingObject(null)} object={editingObject} onSave={handleSaveObject} />}
                <AiAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} facilities={treeData.facilities} initialAssistant={aiAssistantType} />
                {modalFacility && <AssetListModal isOpen={isAssetListOpen} onClose={() => setIsAssetListOpen(false)} facility={modalFacility} allData={allData} />}
                {modalFacility && <RoomListModal isOpen={isRoomListOpen} onClose={() => setIsRoomListOpen(false)} facility={modalFacility} allData={allData} />}
                {modalFacility && <CreateAssetModal isOpen={isCreateAssetOpen} onClose={() => setIsCreateAssetOpen(false)} facility={modalFacility} onSave={handleCreateAsset} />}
            </div>
        </AppContext.Provider>
    );
}

export default function App() { return <ErrorBoundary><AppContent /></ErrorBoundary>; }

