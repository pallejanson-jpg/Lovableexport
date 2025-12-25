'use client';

import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';
import { 
    MessageSquare, Send, Search, Sparkles, LayoutDashboard, Box, Shield, Settings, 
    User, Bell, Database, Share2, FileJson, CheckCircle2, GitBranch, 
    Sun, Moon, MoreVertical, Menu as MenuIcon, Activity, Archive, X, Link, ExternalLink, 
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
import { AppButton as Button } from '@/components/app/common/AppButton';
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

import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { buildTree, filterTree, getRandomImage, getRandomizedCoordinates } from '@/lib/app-utils';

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
            const config = appConfigs.asset_plus;
            if (!config.url || !config.authUrl || !config.clientId || !config.username || !config.password) {
                throw new Error("Asset+ configuration is incomplete.");
            }

            const tokenParams = new URLSearchParams();
            tokenParams.append('grant_type', 'password');
            tokenParams.append('client_id', config.clientId);
            tokenParams.append('username', config.username);
            tokenParams.append('password', config.password);

            const tokenResponse = await fetch(config.authUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: tokenParams
            });
            if (!tokenResponse.ok) throw new Error(`Authentication failed: ${tokenResponse.status}`);
            
            const tokenData = await tokenResponse.json();
            const accessToken = tokenData.access_token;

            const payload = {
                outputType: "raw",
                apiKey: config.subscriptionKey,
                filter: [["objectType", "=", 2], "or", ["objectType", "=", 3]]
            };

            const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                    'Ocp-Apim-Subscription-Key': config.subscriptionKey
                },
                body: JSON.stringify(payload)
            });
            if (!dataResponse.ok) throw new Error(`Data fetch failed: ${dataResponse.status}`);
            
            const result = await dataResponse.json();
            const dataArray = result.data || [];
            if (!Array.isArray(dataArray)) throw new Error("API did not return a valid data array.");

            const treeStructure = buildTree(dataArray);
            setFullTree(treeStructure);

            // Calculate total area per building
            const buildingAreas: Record<string, number> = {};
            dataArray.forEach(item => {
                if ((item.objectType === 3) && item.buildingFmGuid) {
                    const area = parseFloat(item.NTA) || parseFloat(item.area) || 0;
                    if (!buildingAreas[item.buildingFmGuid]) {
                        buildingAreas[item.buildingFmGuid] = 0;
                    }
                    buildingAreas[item.buildingFmGuid] += area;
                }
            });

            const usedCoords = new Set<string>();
            const portfolioItems = treeStructure.filter(node => node.type === 'group').map(node => {
                let coords = (node.coordinates && node.coordinates.lat && node.coordinates.lng) ? node.coordinates : null;
                if (!coords) {
                     // Try to prevent collisions
                    for (let i = 0; i < 10; i++) {
                        coords = getRandomizedCoordinates();
                        const coordKey = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
                        if (!usedCoords.has(coordKey)) {
                            usedCoords.add(coordKey);
                            break;
                        }
                        if (i === 9) console.warn("Could not find unique coordinates for", node.name);
                    }
                }
                
                const buildingId = node.fmGuid || node.buildingFmGuid;
                const totalArea = buildingAreas[buildingId] || 0;

                return {
                    buildingBimObjectId: node.id,
                    buildingMetaDataName: node.name,
                    image: getRandomImage(node.id),
                    address: 'Multiple Addresses',
                    area: totalArea > 0 ? `${totalArea.toFixed(0)} m²` : 'N/A',
                    ivionSiteId: node.ivionSiteId || '',
                    coordinates: coords,
                    stats: { energy: `${Math.floor(Math.random()*500)} kWh`, area: `${node.children.length} levels` }, 
                    ...node
                };
            });
            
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
    }, [appConfigs.asset_plus]);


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
    const testTokenFetch = async (config: any) => { return true; }; 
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

    const renderContent = () => {
        if (activeApp === 'insights') {
            return <InsightsDashboard />;
        }

        if (selectedFacility) {
            return (
                <FacilityLandingPage 
                    facility={selectedFacility} 
                    onClose={() => setSelectedFacility(null)} 
                    onEdit={(f) => { setEditingFacility(f); setFacilityEditOpen(true); }} 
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

        if (activeApp === 'home') return <div className="h-full relative overflow-hidden"><div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)', filter: 'brightness(0.3)' }} /><div className="relative h-full flex flex-col items-center justify-center text-center p-8 space-y-6"><h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to<br/>My SWG</h1><p className="max-w-xl text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twin and property data</p></div></div>;
        if (activeApp === 'portfolio') {
            if (viewMode === 'map' || viewMode === '360') return <CesiumViewer facilities={facilities} onSearchAndZoom={zoomTarget} viewMode={viewMode} activeFacility={viewing360Facility} onSelectFacility={(f: any) => setSelectedFacility(f)} />;
            return (
                <ScrollArea className="h-full p-4 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <h2 className={`text-2xl font-bold tracking-tight ${t.text}`}>Portfolio Overview</h2>
                        <Button variant="primary" onClick={() => { setEditingFacility({name: 'New Property'}); setFacilityEditOpen(true); }} className="w-full sm:w-auto text-xs">
                            <Plus size={16} className="mr-2" /> Add Property
                        </Button>
                    </div>
                    {isLoadingData ? <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-blue-500" size={48} /></div> : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {facilities.length > 0 ? facilities.map(f => (
                                <div key={f.buildingBimObjectId || Math.random()} onClick={() => setSelectedFacility(f)} className={`${t.card} border ${t.border} rounded-2xl overflow-hidden group hover:border-blue-500/50 transition-all shadow-lg hover:shadow-blue-500/10 cursor-pointer flex flex-col`}>
                                    <div className="h-32 bg-zinc-800 relative"><img src={f.image || getRandomImage(f.buildingBimObjectId)} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="" /><div className="absolute top-2 right-2 flex gap-1"><Button variant="ghost" className="h-7 w-7 p-0 bg-black/50 backdrop-blur text-white" onClick={(e) => { e.stopPropagation(); setEditingFacility(f); setFacilityEditOpen(true); }} title="Edit Details"><Edit3 size={12} /></Button></div><div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[9px] font-bold text-white uppercase">{f.stats?.energy || 'N/A Energy'}</div></div>
                                    <div className="p-3 flex flex-col flex-1"><h3 className={`text-sm font-bold mb-1 ${t.text} truncate`}>{String(f.buildingMetaDataName || f.name)}</h3><p className={`text-[10px] font-mono mb-2 ${t.textSec} truncate`}>{String(f.buildingBimObjectId)}</p><div className="flex justify-between items-end border-t border-zinc-800 pt-2 mt-auto"><div className="space-y-0"><p className="text-[10px] text-zinc-500 uppercase font-black">Area</p><p className="text-xs text-blue-500 font-bold">{f.area || 'N/A'}</p></div><Button variant="ghost" className="text-xs uppercase font-bold text-blue-600 flex items-center gap-1 h-7">View <ArrowUpRight size={12}/></Button></div></div>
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
                            <h2 className="text-xl md:text-2xl font-black italic uppercase whitespace-nowrap text-white">Building Navigator</h2>
                            <p className="text-xs text-zinc-500">Building &gt; Level &gt; Space</p>
                        </div>
                        <div className="w-full sm:w-auto flex gap-2">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-full sm:w-64 outline-none ${t.text}`} placeholder="Filter units..." value={treeSearch} onChange={e => setTreeSearch(e.target.value)} />
                            </div>
                            <Button onClick={() => updateData(true)} variant="ghost" title="Refresh Hierarchy">{isLoadingData ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}</Button>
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
        <AppContext.Provider value={{ theme }}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans relative`}>
                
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
                        <Button onClick={() => { setActiveApp('home'); setIsSidebarExpanded(false); }} variant={activeApp === 'home' ? 'primary' : 'ghost'} className={`w-full !justify-start gap-3 pl-5 text-white ${activeApp === 'home' ? 'bg-zinc-800' : 'opacity-70 hover:opacity-100 hover:bg-zinc-800'}`} title={isSidebarExpanded ? "" : "Dashboard"}><Home size={20} className="shrink-0" /><span className={`font-bold text-xs whitespace-nowrap transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden'}`}>Hem</span></Button>
                        <div className={`h-px ${t.border} my-4 mx-2 opacity-50`} />
                        {Object.entries(appConfigs).map(([key, cfg]) => { 
                            const IconComp = cfg.icon; 
                            return (
                                <Button 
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
                                </Button>
                            );
                        })}
                    </nav>
                </aside>
                <div className="flex-1 flex flex-col min-w-0 w-full relative">
                    <header className={`h-16 border-b ${t.border} flex items-center px-4 justify-between ${t.bgSec} z-10 shadow-md`}>
                        <div className="flex items-center gap-2">
                            <button onClick={toggleSidebar} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 transition-colors"><MenuIcon size={20}/></button>
                            <div className={`flex ${t.card} border ${t.border} rounded-lg p-0.5 gap-0.5`}>
                                <Button title="Portfolio View" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={activeApp === 'portfolio' && viewMode === 'grid' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><LayoutGrid size={16}/></Button>
                                <Button title="3D Digital Twin Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={activeApp === 'portfolio' && viewMode === 'map' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><Globe size={16}/></Button>
                                <Button title="Building Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'} className="h-8 px-3 text-xs"><Network size={16}/></Button>
                            </div>
                            <Button title="Sync Data" onClick={() => updateData(true)} variant="ghost" className="h-9 w-9 p-0">
                                {syncStatus === 'loading' ? <Loader2 size={18} className="animate-spin text-blue-500" /> : 
                                 syncStatus === 'success' ? <CheckCircle size={18} className="text-green-500" /> :
                                 syncStatus === 'error' ? <XCircle size={18} className="text-red-500" /> :
                                 syncStatus === 'warning' ? <AlertCircle size={18} className="text-orange-500" /> :
                                 <RefreshCw size={18} className={t.text} />}
                            </Button>
                            {statusMessage && <div className={`hidden md:block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider animate-in slide-in-from-left-4 duration-300 ${statusMessage.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : statusMessage.type === 'warning' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>{statusMessage.text}</div>}
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <div className="relative group hidden sm:block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/><input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-56 outline-none ${t.text} transition-all focus:ring-1 focus:ring-blue-600`} placeholder="Search buildings..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} onKeyDown={handleSearch} /></div>
                            <div className="relative"><button onClick={() => setUserMenuOpen(!userMenuOpen)} className={`w-9 h-9 rounded-lg ${t.card} border ${t.border} flex items-center justify-center hover:bg-zinc-800 transition-colors`}><UserIcon size={18} className={t.text} /></button>{userMenuOpen && <div className="absolute right-0 top-12 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 text-white"><div className="px-4 py-3 border-b border-zinc-800 mb-2"><p className="text-sm font-bold">Admin Session</p></div><button onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Settings size={14} /> Settings</button><button onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Moon size={14} /> Toggle Theme</button></div>}</div>
                            
                            <button onClick={() => setRightSidebarOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-white transition-colors">
                                <MoreVerticalIcon size={20}/>
                            </button>
                        </div>
                    </header>
                    <main className="flex-1 relative overflow-hidden bg-[#050505] flex flex-col md:flex-row">
                        <div className="flex-1 overflow-hidden h-full">{renderContent()}</div>
                        
                        <aside className={`
                            fixed inset-y-0 right-0 z-30 w-full sm:w-20 ${t.bgSec} border-l ${t.border} flex flex-col items-center py-6 gap-8 shadow-2xl transition-transform duration-300
                            md:static md:translate-x-0
                            ${isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
                        `}>
                            <div className="absolute top-4 right-4 md:hidden w-full flex justify-end px-2 mb-4">
                                <Button variant="ghost" onClick={() => setRightSidebarOpen(false)}><XIcon size={24} /></Button>
                            </div>
                            <Button variant="ghost" title="AI Assistant" onClick={() => { setIsAiOpen(true); setRightSidebarOpen(false); }}><Bot size={24} className="text-purple-500"/></Button>
                            <Button variant="ghost" title="Support Center"><HelpCircle size={24} className="text-blue-500"/></Button>
                            <Button variant="ghost" title="Chat"><MessageSquare size={24} className="text-orange-500"/></Button>
                        </aside>
                    </main>
                </div>
                <UrlConfigModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} configs={appConfigs} onSave={(c: any) => setAppConfigs(c)} onTestToken={testTokenFetch} />
                <FacilityEditModal isOpen={isFacilityEditOpen} onClose={() => setFacilityEditOpen(false)} facility={editingFacility} onSave={handleSaveFacility} />
                <AiAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
                <AssetListModal isOpen={isAssetsOpen} onClose={() => setIsAssetsOpen(false)} facility={assetsFacility} appConfigs={appConfigs} />
                <RoomListModal isOpen={isRoomsOpen} onClose={() => setIsRoomsOpen(false)} facility={assetsFacility} appConfigs={appConfigs} />
                <CreateAssetModal isOpen={isCreateAssetOpen} onClose={() => setIsCreateAssetOpen(false)} facility={assetsFacility} onSave={handleSaveNewAsset} />

                {mockInsightsOpen && (<div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"><div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-2xl p-6 text-white text-center"><BarChart size={48} className="mx-auto text-blue-500 mb-4"/><h2 className="text-2xl font-bold mb-2">Building Insights</h2><p className="text-zinc-400 mb-6">Energy efficiency is 12% above average this month.</p><Button onClick={() => setMockInsightsOpen(false)}>Close</Button></div></div>)}
            </div>
        </AppContext.Provider>
    );
}

export default function App() { return <ErrorBoundary><AppContent /></ErrorBoundary>; }
