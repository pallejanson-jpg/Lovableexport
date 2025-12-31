'use client';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';

import Header from '@/components/app/layout/Header';
import LeftSidebar from '@/components/app/layout/LeftSidebar';
import RightSidebar from '@/components/app/layout/RightSidebar';
import MainContent from '@/components/app/layout/MainContent';
import MobileNav from '@/components/app/layout/MobileNav';

import UrlConfigModal from '@/components/app/modals/UrlConfigModal';
import ObjectEditModal from '@/components/app/modals/ObjectEditModal';
import AiAssistantModal from '@/components/app/modals/AiAssistantModal';
import AssetListModal from '@/components/app/modals/AssetListModal';
import SpaceListModal from '@/components/app/modals/SpaceListModal';
import CreateAssetModal from '@/components/app/modals/CreateAssetModal';
import DocsPlusModal from '@/components/app/modals/DocsPlusModal';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import ApiConfigModal from '@/components/app/modals/ApiConfigModal';
import MapConfigModal from '@/components/app/modals/MapConfigModal';
import PdfViewerModal from '@/components/app/modals/PdfViewerModal';


export const AppContext = React.createContext<{ theme: string; allData?: any[]; appConfigs: Record<string, any>; setActiveApp: (app: string) => void; setViewMode: (mode: string) => void; }>({ 
    theme: 'dark', 
    allData: [],
    appConfigs: {},
    setActiveApp: () => {},
    setViewMode: () => {}
});

type GroupedFacilities = {
    [key: string]: any[];
};


function AppContent() {
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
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
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [aiAssistantType, setAiAssistantType] = useState<string | null>(null);
    const [zoomTarget, setZoomTarget] = useState(null);
    const [drawingViewerUrl, setDrawingViewerUrl] = useState<string | null>(null);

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
    
    const isLight = theme === 'light';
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
    
    const openAssistant = (type: string) => {
        setAiAssistantType(type);
        setIsAiOpen(true);
    };
    
    const openAssetList = (facility: any) => { setModalFacility(facility); setIsAssetListOpen(true); }
    const openRoomList = (facility: any) => { setModalFacility(facility); setIsRoomListOpen(true); }
    const openCreateAsset = (facility: any) => { setModalFacility(facility); setIsCreateAssetOpen(true); }
    const openDocsPlus = (facility: any) => { setModalFacility(facility); setIsDocsPlusOpen(true); }

    const contextValue = {
        theme,
        allData,
        appConfigs,
        setActiveApp,
        setViewMode
    };

    return (
        <AppContext.Provider value={contextValue}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans relative`}>
                <LeftSidebar 
                    isSidebarExpanded={isSidebarExpanded}
                    setIsSidebarExpanded={setIsSidebarExpanded}
                    activeApp={activeApp}
                    appConfigs={appConfigs}
                    setActiveApp={setActiveApp}
                    setSelectedFacility={setSelectedFacility}
                />
                
                <div className="flex-1 flex flex-col min-w-0 w-full relative">
                    <Header
                        activeApp={activeApp}
                        viewMode={viewMode}
                        allData={allData}
                        facilities={facilities}
                        setActiveApp={setActiveApp}
                        setViewMode={setViewMode}
                        setTheme={setTheme}
                        theme={theme}
                        setApiConfigOpen={setApiConfigOpen}
                        setMapConfigOpen={setMapConfigOpen}
                        setConfigOpen={setConfigOpen}
                        setSelectedFacility={setSelectedFacility}
                        setEditingObject={setEditingObject}
                        setIsRightSidebarExpanded={setIsRightSidebarExpanded}
                    />
                    <main className={`flex-1 relative overflow-auto ${isLight ? 'bg-zinc-100' : 'bg-[#050505]'} flex flex-row`}>
                        <MainContent
                            activeApp={activeApp}
                            viewMode={viewMode}
                            isUserLoading={isUserLoading}
                            user={user}
                            openAssistant={openAssistant}
                            selectedFacility={selectedFacility}
                            setSelectedFacility={setSelectedFacility}
                            setEditingObject={setEditingObject}
                            setZoomTarget={setZoomTarget}
                            openAssetList={openAssetList}
                            openRoomList={openRoomList}
                            openCreateAsset={openCreateAsset}
                            openDocsPlus={openDocsPlus}
                            facilities={facilities}
                            groupedFacilities={groupedFacilities}
                            isLoadingData={isLoadingData}
                            zoomTarget={zoomTarget}
                            navigatorTreeData={navigatorTreeData}
                            isNavigatorLoading={isNavigatorLoading}
                            setDrawingViewerUrl={setDrawingViewerUrl}
                            appConfigs={appConfigs}
                        />
                        <RightSidebar 
                            isRightSidebarExpanded={isRightSidebarExpanded}
                        />
                    </main>
                </div>
                
                <MobileNav 
                    isMobileMenuOpen={isMobileMenuOpen}
                    setIsMobileMenuOpen={setIsMobileMenuOpen}
                    activeApp={activeApp}
                    appConfigs={appConfigs}
                    setActiveApp={setActiveApp}
                    selectedFacility={selectedFacility}
                />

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
