'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    MessageSquare, Send, Search, Sparkles, LayoutDashboard, Box, Shield, Settings, 
    User, Bell, Database, Share2, FileJson, CheckCircle2, GitBranch, 
    Sun, Moon, Menu as MenuIcon, Activity, Archive, X, Link, ExternalLink, 
    ChevronRight, Minimize2, Maximize2, FileText, ArrowLeft, ArrowRight, MapPin, Clock, MoreHorizontal, 
    Building2, LayoutGrid, Globe, Map as MapIcon, AlertTriangle, Info, Eye, EyeOff, Lock, 
    User as UserIcon, Key, RefreshCw, Check, XCircle, HelpCircle, Settings2, Scan, 
    Navigation, Plus, Trash2, Edit3, Image as ImageIcon, Hash, Layers, FileText as DocIcon, 
    Cuboid, File, Download, Filter, BarChart2, TrendingUp, Zap, ClipboardList, AlertCircle, 
    Sliders, ListPlus, Monitor, Camera, ChevronDown, Droplets, Wind, Gauge, Thermometer,
    Bug, Home, ChevronLeft, Loader2, Folder, FolderOpen, FileImage, MousePointer2, Ruler,
    Menu, LifeBuoy, MessageCircle, HelpCircle as HelpIcon, CheckCircle, Image as ImgIcon,
    Network, ChevronDown as ChevronDownIcon, Server, KeyRound, Bot, Table as TableIcon, DoorOpen,
    Maximize2 as Maximize2Icon, Minimize2 as Minimize2Icon, Play, FileQuestion, Users,
    Video, BoxSelect, ArrowUpRight, BarChart, View, Pencil, Save, X as XIcon, ArrowUpDown, ChevronUp,
    MoreVertical as MoreVerticalIcon, Radar, Globe2, PieChart, TrendingDown, Smartphone, DoorClosed
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import ErrorBoundary from '@/components/app/ErrorBoundary';
import { AppButton } from '@/components/app/common/AppButton';
import { ScrollArea } from '@/components/app/common/ScrollArea';
import InsightsDashboard from '@/components/app/views/InsightsDashboard';
import TreeNode from '@/components/app/tree/TreeNode';
import CesiumViewer from '@/components/app/map/CesiumViewer';
import UrlConfigModal from '@/components/app/modals/UrlConfigModal';
import FacilityEditModal from '@/components/app/modals/FacilityEditModal';
import AssetListModal from '@/components/app/modals/AssetListModal';
import RoomListModal from '@/components/app/modals/RoomListModal';
import FacilityLandingPage from '@/components/app/landing/FacilityLandingPage';
import AiAssistantModal from '@/components/app/modals/AiAssistantModal';
import CreateAssetModal from '@/components/app/modals/CreateAssetModal';
import { queryAssetPlus } from '@/services/asset-plus-service';

import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { buildTree, filterTree, getRandomImage } from '@/lib/app-utils';

const AppContext = React.createContext<any>(null);

function AppContent() {
    useEffect(() => { console.log("App mounted"); }, []);

    const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
    const [isRightSidebarOpen, setRightSidebarOpen] = useState(false);
    const [theme, setTheme] = useState('dark');
    const [activeApp, setActiveApp] = useState('home');
    const [viewMode, setViewMode] = useState('grid');
    const [isConfigOpen, setConfigOpen] = useState(false);
    const [isFacilityEditOpen, setFacilityEditOpen] = useState(false);
    const [editingFacility, setEditingFacility] = useState<any>(null);
    const [selectedFacility, setSelectedFacility] = useState<any>(null);
    const [viewing360Facility, setViewing360Facility] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [syncStatus, setSyncStatus] = useState('idle'); // 'idle', 'loading', 'success', 'error'
    const [statusMessage, setStatusMessage] = useState<{type: string, text: string} | null>(null);
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [aiAssistantType, setAiAssistantType] = useState<string | null>(null);
    const [isAssetsOpen, setIsAssetsOpen] = useState(false);
    const [isRoomsOpen, setIsRoomsOpen] = useState(false);
    const [isCreateAssetOpen, setIsCreateAssetOpen] = useState(false);
    const [assetsFacility, setAssetsFacility] = useState<any>(null);
    const [globalSearch, setGlobalSearch] = useState('');
    const [zoomTarget, setZoomTarget] = useState<any>(null);
    const [appConfigs, setAppConfigs] = useState(DEFAULT_APP_CONFIGS);
    const [facilities, setFacilities] = useState<any[]>([]); 
    const [fullTree, setFullTree] = useState<any[]>([]);
    const [treeSearch, setTreeSearch] = useState('');
    const [mockInsightsOpen, setMockInsightsOpen] = useState(false);

    const t = THEMES[theme];

    const updateData = useCallback(async (manual = false) => {
        setIsLoadingData(true);
        setSyncStatus('loading');
        if (manual) setStatusMessage({ type: 'loading', text: 'Connecting to Asset+...' });

        try {
            const dataArray = await queryAssetPlus([["objectType", "=", 2], "or", ["objectType", "=", 3]]);
            if (!Array.isArray(dataArray)) throw new Error("API did not return a valid data array.");

            const { tree, facilities: portfolioItems } = buildTree(dataArray);
            
            setFullTree(tree);
            setFacilities(portfolioItems);
            
            if (manual) {
                setStatusMessage({ type: 'success', text: `Synced ${portfolioItems.length} buildings.` });
            }
            setSyncStatus('success');
    
        } catch (e: any) {
            console.error("Asset+ API Fetch failed:", e);
            setSyncStatus('error');
            setStatusMessage({ type: 'error', text: e.message || 'Failed to fetch data from Asset+.' });
            setFacilities([]);
            setFullTree([]);
        } finally {
            setIsLoadingData(false);
            if (manual) {
                setTimeout(() => setStatusMessage(null), 5000);
            }
             setTimeout(() => setSyncStatus('idle'), 5000);
        }
    }, []);


    useEffect(() => { updateData(false); }, [updateData]); 

    const handleSaveFacility = (data: any) => {
        setFacilities(prev => {
            const index = prev.findIndex(f => f.buildingBimObjectId === data.buildingBimObjectId);
            if (index !== -1) return prev.map((f, i) => i === index ? { ...f, ...data } : f);
            return [...prev, data];
        });
        setSelectedFacility(data); // update selected facility as well
        setFacilityEditOpen(false);
        setStatusMessage({ type: 'success', text: 'Changes saved (Local)' });
        setTimeout(() => setStatusMessage(null), 3000);
    };

    const toggleSidebar = () => setIsSidebarExpanded(prev => !prev);
    
    const handleSearch = (e: React.KeyboardEvent) => {
        if(e.key === 'Enter') {
            const term = globalSearch.toLowerCase();
            const match = facilities.find(f => (f.name || f.buildingMetaDataName || '').toLowerCase().includes(term));
            if (match && match.coordinates) {
                if (activeApp === 'portfolio' && viewMode === 'map') {
                     setZoomTarget(match.coordinates);
                } else {
                    setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(match.coordinates);
                }
                setStatusMessage({ type: 'success', text: `Found: ${match.buildingMetaDataName || match.name}` });
            } else { setStatusMessage({ type: 'warning', text: 'Building not found.' }); }
        }
    };
    
    const visibleTree = useMemo(() => { if (!treeSearch) return fullTree; return filterTree(fullTree, treeSearch); }, [fullTree, treeSearch]);

    const handleShowAssets = (facility: any) => {
        setAssetsFacility(facility);
        setIsAssetsOpen(true);
    };
    const handleShowRooms = (facility: any) => {
        setAssetsFacility(facility);
        setIsRoomsOpen(true);
    };

    const handleCreateAsset = (facility: any) => {
        setAssetsFacility(facility);
        setIsCreateAssetOpen(true);
    };
    
    const handleLaunchAssistant = (type: 'gunnar' | 'ilean') => {
        setAiAssistantType(type);
        setIsAiOpen(true);
    };

    const handleSaveNewAsset = async (newAssetData: any) => {
        // Here you would implement the API call to Asset+ to create the asset
        console.log("Saving new asset:", newAssetData);
        // For now, just close the modal and show a success message
        setIsCreateAssetOpen(false);
        setStatusMessage({ type: 'success', text: 'New asset created (simulated).' });
        setTimeout(() => setStatusMessage(null), 3000);
        // Optionally, refetch assets
        // await fetchAssets(); 
    };

    const handleEditFacility = (facility: any) => {
        const fullFacilityData = facilities.find(f => f.buildingBimObjectId === facility.buildingBimObjectId);
        setEditingFacility(fullFacilityData || facility);
        setFacilityEditOpen(true);
    }

    const renderContent = () => {
        if (activeApp === 'insights') {
            return <InsightsDashboard />;
        }

        if (selectedFacility) {
            return (
                <FacilityLandingPage 
                    facility={selectedFacility} 
                    onClose={() => setSelectedFacility(null)} 
                    onEdit={handleEditFacility} 
                    onOpenMap={() => { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(selectedFacility.coordinates); setSelectedFacility(null); }}
                    onOpenNavigator={(f) => { setActiveApp('navigation'); setTreeSearch(f.name); setSelectedFacility(null); }}
                    onOpen2D={() => { setActiveApp('portfolio'); setViewMode('2d'); setSelectedFacility(null); }}
                    onOpen3D={() => { setActiveApp('portfolio'); setViewMode('3d'); setSelectedFacility(null); }}
                    onShowInsights={() => setActiveApp('insights')}
                    onOpen360={() => { setViewing360Facility(selectedFacility); setActiveApp('portfolio'); setViewMode('360'); setSelectedFacility(null); }}
                    onShowAssets={handleShowAssets}
                    onShowRooms={handleShowRooms}
                    onCreateAsset={handleCreateAsset}
                />
            );
        }

        if (activeApp === 'home') return (
            <div className="h-full relative overflow-hidden flex flex-col">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)', filter: 'brightness(0.3)' }} />
                <div className="relative flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6">
                    <h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to my SWG</h1>
                    <p className="max-w-xl text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twin and property data</p>
                </div>
                 <div className="relative pb-10">
                    <div className="max-w-4xl mx-auto px-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <button onClick={() => handleLaunchAssistant('gunnar')} className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 hover:border-green-500/50 p-6 rounded-2xl flex items-center gap-6 transition-all group text-left">
                                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white shrink-0 transition-colors"><Database size={32} /></div>
                                <div>
                                    <div className="font-bold text-white text-lg">Gunnar</div>
                                    <div className="text-sm text-zinc-400">Ask me anything about your property data. I can query Asset+ in real-time.</div>
                                </div>
                            </button>
                             <button onClick={() => handleLaunchAssistant('ilean')} className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 hover:border-blue-500/50 p-6 rounded-2xl flex items-center gap-6 transition-all group text-left">
                                <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white shrink-0 transition-colors"><FileQuestion size={32} /></div>
                                <div>
                                    <div className="font-bold text-white text-lg">Ilean</div>
                                    <div className="text-sm text-zinc-400">Your document assistant. Ask me to find, summarize or analyze documents.</div>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
        
        if (activeApp === 'portfolio') {
            if (viewMode === 'map' || viewMode === '360') return <CesiumViewer facilities={facilities} onSearchAndZoom={zoomTarget} viewMode={viewMode} activeFacility={viewing360Facility} onSelectFacility={(f: any) => setSelectedFacility(f)} />;
            return (
                <ScrollArea className="h-full p-4 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <h2 className={`text-xl font-bold tracking-tight ${t.text}`}>Portfolio Overview</h2>
                        <AppButton variant="primary" onClick={() => { setEditingFacility({name: 'New Property'}); setFacilityEditOpen(true); }} className="w-full sm:w-auto text-xs">
                            <Plus size={16} className="mr-2" /> Add Property
                        </AppButton>
                    </div>
                    {isLoadingData ? <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-blue-500" size={48} /></div> : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {facilities.length > 0 ? facilities.map(f => (
                                <div key={f.buildingBimObjectId || Math.random()} onClick={() => setSelectedFacility(f)} className={`${t.card} border ${t.border} rounded-xl overflow-hidden group hover:border-blue-500/50 transition-all shadow-lg hover:shadow-blue-500/10 cursor-pointer flex flex-col`}>
                                    <div className="h-28 bg-zinc-800 relative"><img src={f.image || getRandomImage(f.buildingBimObjectId)} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="" /><div className="absolute top-2 right-2 flex gap-1"><AppButton variant="ghost" className="h-7 w-7 p-0 bg-black/50 backdrop-blur text-white" onClick={(e) => { e.stopPropagation(); handleEditFacility(f); }} title="Edit Details"><Edit3 size={12} /></AppButton></div><div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase">{f.stats?.energy || 'N/A Energy'}</div></div>
                                    <div className="p-3 flex flex-col flex-1"><h3 className={`text-xs font-bold mb-1 ${t.text} truncate`}>{String(f.buildingMetaDataName || f.name)}</h3><div className="flex justify-between items-end border-t border-zinc-800 pt-2 mt-auto"><div className="space-y-0"><p className="text-[10px] text-zinc-500 uppercase font-black">Area</p><p className="text-xs text-blue-500 font-bold">{f.area || 'N/A'}</p></div><AppButton onClick={(e) => { e.stopPropagation(); setSelectedFacility(f); }} variant="ghost" className="text-xs uppercase font-bold text-blue-600 flex items-center gap-1 h-7">View <ArrowUpRight size={12}/></AppButton></div></div>
                                </div>
                            )) : <div className="col-span-1 md:col-span-2 lg:col-span-4 text-center text-zinc-500 p-10 font-mono text-sm">Inga byggnader hittades. Kontrollera din anslutning till Asset+.</div>}
                        </div>
                    )}
                </ScrollArea>
            );
        }
        if (activeApp === 'navigation') {
            return (
                <div className={`h-full flex flex-col ${t.bg}`}>
                    <div className="p-4 md:p-6 border-b border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex-shrink-0">
                            <h2 className="text-base font-black italic uppercase whitespace-nowrap text-white">Building Navigator</h2>
                             <p className="text-xs text-zinc-500">Building &gt; Level &gt; Space</p>
                        </div>
                        <div className="w-full sm:w-auto flex gap-2">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-full sm:w-64 outline-none ${t.text}`} placeholder="Filter units..." value={treeSearch} onChange={e => setTreeSearch(e.target.value)} />
                            </div>
                            <AppButton onClick={() => updateData(true)} variant="ghost" title="Refresh Hierarchy">{isLoadingData ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}</AppButton>
                        </div>
                    </div>
                    <ScrollArea className="flex-1 p-4 md:p-6">
                        {isLoadingData ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-blue-600" size={32} /></div> : visibleTree.length > 0 ? visibleTree.map(node => (
                            <TreeNode key={node.id} node={node} theme={t} 
                                onShowProperties={(n: any) => { setEditingFacility({ buildingMetaDataName: n.name, buildingBimObjectId: n.id, data: n.data, coordinates: n.coordinates, ...n }); setFacilityEditOpen(true); }}
                                onShowMap={(n: any) => { if(n.coordinates) { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(n.coordinates); } }}
                            />
                        )) : <div className="text-center text-zinc-500 mt-20 font-medium italic text-sm">Ingen hierarki hittades. Kontrollera Asset+ inställningar.</div>}
                    </ScrollArea>
                </div>
            );
        }
        
        const currentAppConfig = appConfigs[activeApp];
        if (currentAppConfig && currentAppConfig.url) {
            return (
                <div className="h-full w-full bg-white flex flex-col">
                    <div className="h-10 bg-zinc-100 border-b border-zinc-200 flex items-center px-4 justify-between text-xs text-zinc-500">
                        <span className="flex items-center gap-2 truncate max-w-[70%]"><Globe2 size={12}/> {currentAppConfig.url}</span>
                        <span>Extern Modul (Iframe)</span>
                    </div>
                    <iframe 
                        src={currentAppConfig.url} 
                        className="flex-1 w-full h-full border-0" 
                        title={currentAppConfig.label}
                        sandbox="allow-same-origin allow-scripts allow-forms"
                    />
                </div>
            );
        }

        return <div className="h-full flex items-center justify-center text-zinc-500 font-medium italic text-sm">Applikation "{currentAppConfig?.label || activeApp}" har ingen URL konfigurerad.</div>;
    };

    return (
        <AppContext.Provider value={{ theme, facilities }}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans`}>
                
                {isSidebarExpanded && (
                    <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setIsSidebarExpanded(false)} />
                )}

                {isRightSidebarOpen && (
                    <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setRightSidebarOpen(false)} />
                )}

                <aside className={`
                    fixed md:static inset-y-0 left-0 z-30 
                    transition-all duration-300 
                    ${isSidebarExpanded ? 'translate-x-0 w-56' : '-translate-x-full md:translate-x-0 md:w-20'} 
                    ${t.bgSec} border-r ${t.border} flex flex-col shadow-2xl md:shadow-none
                `}>
                    <div className="p-4 flex flex-col gap-6 items-start">
                        <button onClick={toggleSidebar} className="p-2 pl-3 rounded-lg hover:bg-zinc-800 text-white transition-colors">
                            <MenuIcon size={24}/>
                        </button>
                    </div>
                    <nav className="flex-1 px-2 space-y-2 mt-4 flex flex-col gap-2">
                        <AppButton onClick={() => { setActiveApp('home'); setIsSidebarExpanded(false); }} variant={activeApp === 'home' ? 'primary' : 'ghost'} className={`w-full !justify-start gap-3 pl-5 text-white ${activeApp === 'home' ? 'bg-zinc-800' : 'opacity-70 hover:opacity-100 hover:bg-zinc-800'}`} title={isSidebarExpanded ? "" : "Dashboard"}><Home size={20} className="shrink-0" /><span className={`font-bold text-xs whitespace-nowrap transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden'}`}>Hem</span></AppButton>
                        <div className={`h-px ${t.border} my-4 mx-2 opacity-50`} />
                        {Object.entries(appConfigs).map(([key, cfg]) => { 
                            const IconComp = cfg.icon; 
                            return (
                                <AppButton 
                                    key={key} 
                                    onClick={() => { 
                                        if (cfg.openMode === 'external' && cfg.url) {
                                            window.open(cfg.url, '_blank');
                                        } else {
                                            setActiveApp(key); 
                                            setIsSidebarExpanded(false); 
                                        }
                                    }} 
                                    variant={activeApp === key ? 'default' : 'ghost'} 
                                    className={`w-full !justify-start gap-3 pl-5 text-white ${activeApp === key ? 'bg-zinc-800' : 'opacity-70 hover:opacity-100 hover:bg-zinc-800'}`} 
                                    title={isSidebarExpanded ? "" : String(cfg.label)}
                                >
                                    <IconComp size={20} className="shrink-0" />
                                    <span className={`text-xs font-medium whitespace-nowrap transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden'}`}>{String(cfg.label)}</span>
                                    {!isSidebarExpanded && cfg.openMode === 'external' && <div className="absolute right-1 top-1 w-1.5 h-1.5 rounded-full bg-blue-500"/>}
                                </AppButton>
                            );
                        })}
                    </nav>
                </aside>
                <div className="flex-1 flex flex-col min-w-0">
                    <header className={`h-16 border-b ${t.border} flex items-center px-4 justify-between ${t.bgSec} z-10 shadow-md shrink-0`}>
                        <div className="flex items-center gap-2">
                            <button onClick={toggleSidebar} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 transition-colors"><MenuIcon size={20}/></button>
                            <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                                <AppButton title="Portfolio View" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={activeApp === 'portfolio' && viewMode === 'grid' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><LayoutGrid size={14}/></AppButton>
                                <AppButton title="3D Digital Twin Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={activeApp === 'portfolio' && viewMode === 'map' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><Globe size={14}/></AppButton>
                                <AppButton title="Building Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><Network size={14}/></AppButton>
                            </div>
                            <AppButton title="Sync Data" onClick={() => updateData(true)} variant="ghost" className="h-9 w-9 p-0">
                                {syncStatus === 'loading' ? <Loader2 size={16} className="animate-spin text-blue-500" /> : 
                                 syncStatus === 'success' ? <CheckCircle size={16} className="text-green-500" /> :
                                 syncStatus === 'error' ? <XCircle size={16} className="text-red-500" /> :
                                 syncStatus === 'warning' ? <AlertCircle size={16} className="text-orange-500" /> :
                                 <RefreshCw size={16} className={t.text} />}
                            </AppButton>
                            {statusMessage && <div className={`hidden md:block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider animate-in slide-in-from-left-4 duration-300 ${statusMessage.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : statusMessage.type === 'warning' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>{statusMessage.text}</div>}
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="relative group hidden sm:block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/><input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-56 outline-none ${t.text} transition-all focus:ring-1 focus:ring-blue-600`} placeholder="Search buildings..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} onKeyDown={handleSearch} /></div>
                            <div className="relative"><button onClick={() => setUserMenuOpen(!userMenuOpen)} className={`w-9 h-9 rounded-lg ${t.card} border ${t.border} flex items-center justify-center hover:bg-zinc-800 transition-colors`}><UserIcon size={16} className={t.text} /></button>{userMenuOpen && <div className="absolute right-0 top-12 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 text-white"><div className="px-4 py-3 border-b border-zinc-800 mb-2"><p className="text-sm font-bold">Admin Session</p></div><button onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Settings size={14} /> Settings</button><button onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Moon size={14} /> Toggle Theme</button></div>}</div>
                            
                            <button onClick={() => setRightSidebarOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-white transition-colors">
                                <MoreVerticalIcon size={20}/>
                            </button>
                        </div>
                    </header>
                    <main className="flex-1 relative overflow-auto bg-[#050505] flex">
                        <div className="flex-1 h-full">{renderContent()}</div>
                        
                        <aside className={`
                            fixed inset-y-0 right-0 z-30 w-full sm:w-20 ${t.bgSec} border-l ${t.border} flex flex-col items-center py-6 gap-8 shadow-2xl transition-transform duration-300
                            md:static md:translate-x-0
                            ${isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
                        `}>
                            <div className="absolute top-4 right-4 md:hidden w-full flex justify-end px-2 mb-4">
                                <AppButton variant="ghost" onClick={() => setRightSidebarOpen(false)}><XIcon size={24} /></AppButton>
                            </div>
                            <AppButton variant="ghost" title="AI Assistant" onClick={() => { setIsAiOpen(true); setAiAssistantType(null); setRightSidebarOpen(false); }}><Bot size={24} className="text-purple-500"/></AppButton>
                            <AppButton variant="ghost" title="Support Center"><HelpCircle size={24} className="text-blue-500"/></AppButton>
                            <AppButton variant="ghost" title="Chat"><MessageSquare size={24} className="text-orange-500"/></AppButton>
                        </aside>
                    </main>
                </div>
                <UrlConfigModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} configs={appConfigs} onSave={(c: any) => setAppConfigs(c)} />
                <FacilityEditModal isOpen={isFacilityEditOpen} onClose={() => setFacilityEditOpen(false)} facility={editingFacility} onSave={handleSaveFacility} />
                <AiAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} facilities={facilities} initialAssistant={aiAssistantType} />
                <AssetListModal isOpen={isAssetsOpen} onClose={() => setIsAssetsOpen(false)} facility={assetsFacility} />
                <RoomListModal isOpen={isRoomsOpen} onClose={() => setIsRoomsOpen(false)} facility={assetsFacility} />
                <CreateAssetModal isOpen={isCreateAssetOpen} onClose={() => setIsCreateAssetOpen(false)} facility={assetsFacility} onSave={handleSaveNewAsset} />

                {mockInsightsOpen && (<div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"><div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-2xl p-6 text-white text-center"><BarChart size={48} className="mx-auto text-blue-500 mb-4"/><h2 className="text-2xl font-bold mb-2">Building Insights</h2><p className="text-zinc-400 mb-6">Energy efficiency is 12% above average this month.</p><AppButton onClick={() => setMockInsightsOpen(false)}>Close</AppButton></div></div>)}
            </div>
        </AppContext.Provider>
    );
}

export default function App() { return <ErrorBoundary><AppContext.Consumer>{(context) => <AppContent {...context} />}</AppContext.Consumer></ErrorBoundary>; }
App.contextType = AppContext;
    

    

    

