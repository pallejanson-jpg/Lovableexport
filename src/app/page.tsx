'use client';
import React, { useState, useMemo, useEffect, useRef, createContext } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Loader2,
  RefreshCw,
  Building2,
  Layers,
  DoorOpen,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Search,
  XCircle,
  Table as TableIcon,
  Maximize2,
  Minimize2,
  Settings,
  Globe,
  ListTree,
  FileCode,
  Bot,
  PanelLeft,
  ChevronsLeft,
  Package,
  Plus
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AppButton } from '@/components/app/common/AppButton';

import { getHierarchy, updateAssetPlus } from '@/services/asset-plus-service';
import { buildTree, filterTree } from '@/lib/app-utils';
import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';

import CesiumViewer from '@/components/app/map/CesiumViewer';
import ObjectEditModal from '@/components/app/modals/ObjectEditModal';
import FacilityLandingPage from '@/components/app/landing/FacilityLandingPage';
import ApiDocViewer from '@/components/app/views/ApiDocViewer';
import InsightsDashboard from '@/components/app/views/InsightsDashboard';
import AiAssistantModal from '@/components/app/modals/AiAssistantModal';
import UrlConfigModal from '@/components/app/modals/UrlConfigModal';
import AssetListModal from '@/components/app/modals/AssetListModal';
import RoomListModal from '@/components/app/modals/RoomListModal';
import CreateAssetModal from '@/components/app/modals/CreateAssetModal';
import { useToast } from '@/hooks/use-toast';

const inferPropertyType = (value: any) => {
    if (typeof value === 'boolean') return 4;
    if (typeof value === 'number') return Number.isInteger(value) ? 1 : 2;
    return 0; // Default to string
};

const READ_ONLY_KEYS = [
    'fmGuid', 'objectType', 'children', 'forceOpen', 'type', 'id', 'status', 'image', 'coordinates',
    'buildingFmGuid', 'buildingDesignation', 'buildingCommonName', 'levelFmGuid', 'levelDesignation', 'levelCommonName',
    'spaceFmGuid', 'spaceDesignation', 'spaceCommonName', 'inRoomDesignation', 'ObjectTypeValue',
    'createdBy', 'createdDate', 'modifiedBy', 'modifiedDate', 'isValid', 'validationStatus'
];

export const AppContext = createContext<any>(null);

const TreeNode = ({ node, level = 0, onShowMatrix, onNodeClick }: { node: any, level: number, onShowMatrix: (node: any) => void, onNodeClick: (node: any) => void }) => {
    const [isOpen, setIsOpen] = useState(level < 1 || !!node.forceOpen);

    useEffect(() => {
        if (node.forceOpen) {
            setIsOpen(true);
        }
    }, [node.forceOpen]);

    const isBuilding = node.type === 'building';
    const isLevel = node.type === 'level';
    const isSpace = node.type === 'space';
    const isAsset = node.type === 'asset';
    const hasChildren = node.children && node.children.length > 0;

    const handleToggle = () => setIsOpen(!isOpen);

    const Icon = isBuilding ? Building2 : isLevel ? Layers : isSpace ? DoorOpen : Package;
    const color = isBuilding ? 'text-blue-500' : isLevel ? 'text-amber-500' : isSpace ? 'text-emerald-500' : 'text-purple-500';

    return (
        <div className="select-none">
            <div
                className="group flex items-center gap-2 p-2 rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
                style={{ paddingLeft: `${level * 16 + (hasChildren ? 0 : 24)}px` }}
                onClick={() => onNodeClick(node)}
            >
                {hasChildren && (
                    <div onClick={(e) => { e.stopPropagation(); handleToggle(); }} className="p-1 -ml-1 text-zinc-500 hover:text-white">
                        <ChevronRight size={14} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                )}
                <Icon size={16} className={`${color} shrink-0`} />
                <span className="truncate text-sm text-zinc-300 group-hover:text-white">{node.name || 'Unnamed'}</span>

                <div className="flex-1" />

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800" onClick={(e) => { e.stopPropagation(); onShowMatrix(node); }}>
                                    <TableIcon size={15} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Show Properties</p></TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div>

            {isOpen && hasChildren && (
                <div className="animate-in slide-in-from-top-1 duration-200">
                    {node.children.map((child: any) => (
                        <TreeNode key={child.id} node={child} level={level + 1} onShowMatrix={onShowMatrix} onNodeClick={onNodeClick} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default function MDP() {
    const { toast } = useToast();
    const [fullData, setFullData] = useState<any[]>([]);
    const [treeData, setTreeData] = useState<any[]>([]);
    const [facilities, setFacilities] = useState<any[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeView, setActiveView] = useState('portfolio'); // portfolio, navigator, map, insights, apidoc
    
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [theme, setTheme] = useState(THEMES.dark);

    // Modals state
    const [editingObject, setEditingObject] = useState<any>(null);
    const [landingFacility, setLandingFacility] = useState<any>(null);
    const [isAiAssistantOpen, setAiAssistantOpen] = useState(false);
    const [initialAssistant, setInitialAssistant] = useState<string|null>(null);
    const [isUrlConfigOpen, setUrlConfigOpen] = useState(false);
    const [isAssetListOpen, setAssetListOpen] = useState(false);
    const [isRoomListOpen, setRoomListOpen] = useState(false);
    const [isCreateAssetOpen, setCreateAssetOpen] = useState(false);
    const [modalFacility, setModalFacility] = useState<any>(null);
    
    // Search and filter
    const [searchTerm, setSearchTerm] = useState('');
    const [mapSearch, setMapSearch] = useState(null);

    // App configs
    const [appConfigs, setAppConfigs] = useState(DEFAULT_APP_CONFIGS);

    const filteredTree = useMemo(() => filterTree(treeData, searchTerm), [treeData, searchTerm]);

    const updateData = async (force = false) => {
        if (!force && fullData.length > 0) return;
        setIsLoadingData(true);
        setError(null);
        try {
            const hierarchyData = await getHierarchy();
            setFullData(hierarchyData);
            const { tree, facilities } = buildTree(hierarchyData);
            setTreeData(tree);
            setFacilities(facilities);
            toast({ title: "Data Synced", description: "Successfully fetched the latest data." });
        } catch (err: any) {
            console.error("Data fetch failed:", err);
            setError(`Data fetch failed: ${err.message}. Check console for details.`);
            toast({ variant: 'destructive', title: "Sync Failed", description: err.message });
        } finally {
            setIsLoadingData(false);
        }
    };
    
    useEffect(() => {
        updateData();
    }, []);

    const handleSaveObject = async (updatedData: any) => {
        try {
            await updateAssetPlus(updatedData);
            toast({ title: "Save Successful", description: `${updatedData.name || 'Object'} was updated.` });
            setEditingObject(null);
            // Refresh data in background
            await updateData(true);
        } catch (e: any) {
            toast({ variant: 'destructive', title: "Save Failed", description: e.message });
        }
    };

    const handleNodeClick = (node: any) => {
        if (node.type === 'building') {
            setLandingFacility(node);
            setActiveView('landing');
        } else {
            setEditingObject(node);
        }
    };
    
    const handleMapSelect = (facility:any) => {
        setLandingFacility(facility);
        setActiveView('landing');
    };

    const handleCreateAsset = async (assetData: any) => {
         toast({ title: "Not Implemented", description: "Creating new assets is not yet supported." });
         setCreateAssetOpen(false);
    }
    
    const openInNewTab = (url:string) => window.open(url, '_blank', 'noopener,noreferrer');

    const renderActiveView = () => {
        switch (activeView) {
            case 'navigator':
                return (
                    <div className="flex-1 flex flex-col min-h-0 bg-black">
                        <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <div className="flex items-center gap-3">
                                <h2 className="text-base font-black italic uppercase whitespace-nowrap text-white">Building Navigator</h2>
                                <p className="text-xs text-zinc-500">Building &gt; Level &gt; Space</p>
                            </div>
                            <AppButton onClick={() => updateData(true)} variant="ghost" title="Refresh Hierarchy">{isLoadingData ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}</AppButton>
                        </div>
                        <div className="relative flex-1">
                            <ScrollArea className="absolute inset-0">
                                <div className="p-4 space-y-2">
                                     <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16}/>
                                        <Input placeholder="Filter hierarchy..." className="pl-9 h-9 text-xs bg-zinc-950 border-zinc-800" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                                        {searchTerm && <XCircle onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer" size={16}/>}
                                    </div>
                                    {filteredTree.map(node => <TreeNode key={node.id} node={node} level={0} onShowMatrix={setEditingObject} onNodeClick={handleNodeClick} />)}
                                </div>
                            </ScrollArea>
                        </div>
                    </div>
                );
            case 'map':
                return <CesiumViewer facilities={facilities} onSelectFacility={handleMapSelect} onSearchAndZoom={mapSearch} />;
            case 'insights':
                return <InsightsDashboard />;
            case 'apidoc':
                return <ApiDocViewer />;
            case 'landing':
                if (!landingFacility) return null;
                return <FacilityLandingPage 
                            facility={landingFacility} 
                            onClose={() => setActiveView('portfolio')}
                            onEdit={setEditingObject}
                            onOpenMap={() => { setMapSearch(landingFacility.coordinates); setActiveView('map');}}
                            onOpenNavigator={(f:any) => { setSearchTerm(f.name); setActiveView('navigator');}}
                            onOpen2D={() => toast({title: "Not Implemented"})}
                            onOpen3D={() => toast({title: "Not Implemented"})}
                            onOpen360={() => openInNewTab(`https://swg-demo.ivion.nl/project/site/${landingFacility.ivionSiteId}`)}
                            onShowInsights={() => setActiveView('insights')}
                            onShowAssets={(f:any) => { setModalFacility(f); setAssetListOpen(true); }}
                            onShowRooms={(f:any) => { setModalFacility(f); setRoomListOpen(true); }}
                            onCreateAsset={(f:any) => { setModalFacility(f); setCreateAssetOpen(true); }}
                        />;
            case 'portfolio':
            default:
                return (
                    <ScrollArea className="flex-1">
                         <div className="p-4 md:p-8">
                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {isLoadingData && Array.from({length: 8}).map((_, i) => (
                                     <div key={i} className="bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800">
                                         <div className="w-full h-32 bg-zinc-800 animate-pulse"></div>
                                         <div className="p-4 space-y-3">
                                            <div className="h-4 w-3/4 bg-zinc-800 rounded animate-pulse"></div>
                                            <div className="h-3 w-1/2 bg-zinc-800 rounded animate-pulse"></div>
                                         </div>
                                     </div>
                                 ))}
                                 {!isLoadingData && facilities.map(facility => (
                                     <div key={facility.id} className="bg-zinc-900 rounded-xl overflow-hidden border-2 border-zinc-800 hover:border-blue-600 transition-all cursor-pointer group shadow-lg" onClick={() => handleNodeClick(facility)}>
                                         <div className="h-32 overflow-hidden relative">
                                            <img src={facility.image} alt={facility.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                                         </div>
                                         <div className="p-4">
                                            <h3 className="font-bold text-base text-white truncate">{facility.name}</h3>
                                            <p className="text-xs text-zinc-400 truncate">{facility.address || 'Address not available'}</p>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                         </div>
                    </ScrollArea>
                );
        }
    }

    const NavButton = ({ view, icon: Icon, label }: { view: string, icon: React.ElementType, label: string }) => (
         <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                     <button 
                        onClick={() => setActiveView(view)}
                        className={`w-full flex items-center text-zinc-400 rounded-lg p-3 transition-colors hover:text-white hover:bg-zinc-800 ${activeView === view ? 'bg-zinc-800 text-white' : ''} ${isSidebarCollapsed ? 'justify-center' : 'justify-start gap-4'}`}
                     >
                         <Icon size={18} className="shrink-0" />
                         {!isSidebarCollapsed && <span className="text-sm font-medium">{label}</span>}
                    </button>
                </TooltipTrigger>
                {isSidebarCollapsed && <TooltipContent side="right"><p>{label}</p></TooltipContent>}
            </Tooltip>
        </TooltipProvider>
    );

    return (
        <AppContext.Provider value={{fullData, updateData}}>
            <div className={`flex h-screen w-full bg-black text-zinc-100 font-sans overflow-hidden ${theme.bg} ${theme.text}`}>
                {/* --- SIDEBAR --- */}
                <div className={`flex flex-col shrink-0 bg-zinc-950 border-r border-zinc-800 transition-all duration-300 ${isSidebarCollapsed ? 'w-16' : 'w-60'}`}>
                     <div className="h-16 p-2 flex items-center border-b border-zinc-800">
                        <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-full h-full flex items-center justify-center text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-lg">
                            {isSidebarCollapsed ? <PanelLeft size={20} /> : <ChevronsLeft size={20} />}
                        </button>
                    </div>

                    <ScrollArea className="flex-1">
                        <nav className="p-2 space-y-1">
                            <NavButton view="portfolio" icon={LayoutDashboard} label="Portfolio" />
                            <NavButton view="navigator" icon={ListTree} label="Navigator" />
                            <NavButton view="map" icon={Globe} label="Map" />
                            <NavButton view="insights" icon={THEMES.dark.accent} label="Insights" />
                        </nav>
                    </ScrollArea>

                    <div className="p-2 border-t border-zinc-800 space-y-1">
                        <AppButton variant="ghost" className="w-full !justify-start" onClick={() => { setInitialAssistant('gunnar'); setAiAssistantOpen(true); }} title={isSidebarCollapsed ? "AI Data Assistant" : ""}>
                            <Bot size={18} className="text-green-500 shrink-0"/> {!isSidebarCollapsed && <span className="text-sm">Gunnar</span>}
                        </AppButton>
                         <NavButton view="apidoc" icon={FileCode} label="API Docs" />
                         <AppButton variant="ghost" className="w-full !justify-start" onClick={() => setUrlConfigOpen(true)} title={isSidebarCollapsed ? "Settings" : ""}>
                            <Settings size={18} className="shrink-0"/> {!isSidebarCollapsed && <span className="text-sm">Settings</span>}
                        </AppButton>
                    </div>
                </div>

                {/* --- MAIN CONTENT --- */}
                <div className="flex-1 flex flex-col min-w-0">
                    {error && <Alert variant="destructive" className="m-4 bg-red-950/30 border-red-900 text-red-400"><AlertDescription>{error}</AlertDescription></Alert>}
                    {renderActiveView()}
                </div>

                {/* --- MODALS --- */}
                {editingObject && <ObjectEditModal isOpen={!!editingObject} onClose={() => setEditingObject(null)} object={editingObject} onSave={handleSaveObject} />}
                <AiAssistantModal isOpen={isAiAssistantOpen} onClose={() => setAiAssistantOpen(false)} facilities={facilities} initialAssistant={initialAssistant} />
                <UrlConfigModal isOpen={isUrlConfigOpen} onClose={() => setUrlConfigOpen(false)} configs={appConfigs} onSave={setAppConfigs} />
                {modalFacility && <AssetListModal isOpen={isAssetListOpen} onClose={() => setAssetListOpen(false)} facility={modalFacility} allData={fullData} />}
                {modalFacility && <RoomListModal isOpen={isRoomListOpen} onClose={() => setRoomListOpen(false)} facility={modalFacility} allData={fullData} />}
                {modalFacility && <CreateAssetModal isOpen={isCreateAssetOpen} onClose={() => setCreateAssetOpen(false)} facility={modalFacility} onSave={handleCreateAsset} />}
            </div>
        </AppContext.Provider>
    );
}