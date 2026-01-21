'use client';
import React, { useContext, useMemo, useRef } from 'react';
import { Loader2, UserX, LogIn, Sparkles, Database, FileQuestion, Server, Globe, Star } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '../common/ScrollArea';
import CesiumViewer from '@/components/app/map/CesiumViewer';
import FacilityLandingPage from '../landing/FacilityLandingPage';
import InsightsDashboard from '../views/InsightsDashboard';
import BuildingInsightsView from '../views/BuildingInsightsView';
import NavigatorView from '../views/NavigatorView';
import { THEMES, DEFAULT_APP_CONFIGS } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';
import type { GroupedFacilities } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import AssetGridView from '../views/AssetGridView';
import SpaceGridView from '../views/SpaceGridView';
import type { AssetPlusViewerRef } from '../views/AssetPlusViewer';
import dynamic from 'next/dynamic';
import { AppButton } from '../common/AppButton';

const AssetPlusViewer = dynamic(() => import('../views/AssetPlusViewer'), {
    ssr: false,
    loading: () => <div className="h-full w-full flex items-center justify-center bg-zinc-900 gap-3 text-white"><Loader2 className="animate-spin text-blue-500"/> Loading 3D Viewer...</div>
});


interface MainContentProps {
    activeApp: string;
    viewMode: string;
    isUserLoading: boolean;
    user: any;
    openAssistant: (type: string) => void;
    selectedFacility: any;
    setSelectedFacility: (facility: any) => void;
    setEditingObject: (object: any) => void;
    setZoomTarget: (coords: any) => void;
    openAssetList: (facility: any) => void;
    openRoomList: (facility: any) => void;
    openCreateAsset: (facility: any) => void;
    openDocsPlus: (facility: any) => void;
    openNavigatorOverlay: (facility: any) => void;
    openBuildingInsights: (facility: any) => void;
    facilities: any[];
    groupedFacilities: GroupedFacilities;
    isLoadingData: boolean;
    zoomTarget: any;
    navigatorTreeData: any[];
    isNavigatorLoading: boolean;
    setDrawingViewerUrl: (url: string) => void;
    appConfigs: Record<string, any>;
    showingAssetGridFor: any;
    setShowingAssetGridFor: (facility: any) => void;
    showingSpaceGridFor: any;
    setShowingSpaceGridFor: (facility: any) => void;
    showingBuildingInsightsFor: any;
    setShowingBuildingInsightsFor: (facility: any) => void;
    assetPlusViewerRef: React.RefObject<AssetPlusViewerRef>;
    favoriteFacilities: Set<string>;
    toggleFavorite: (fmGuid: string) => void;
}

const MainContent: React.FC<MainContentProps> = ({
    activeApp,
    viewMode,
    isUserLoading,
    user,
    openAssistant,
    selectedFacility,
    setSelectedFacility,
    setEditingObject,
    setZoomTarget,
    openAssetList,
    openRoomList,
    openCreateAsset,
    openDocsPlus,
    openNavigatorOverlay,
    openBuildingInsights,
    facilities,
    groupedFacilities,
    isLoadingData,
    zoomTarget,
    navigatorTreeData,
    isNavigatorLoading,
    setDrawingViewerUrl,
    appConfigs,
    showingAssetGridFor,
    setShowingAssetGridFor,
    showingSpaceGridFor,
    setShowingSpaceGridFor,
    showingBuildingInsightsFor,
    setShowingBuildingInsightsFor,
    assetPlusViewerRef,
    favoriteFacilities,
    toggleFavorite,
}) => {
    const router = useRouter();
    const { toast } = useToast();
    const { theme, setActiveApp, setViewMode } = useContext(AppContext);
    const t = THEMES[theme];

    const handleLogin = () => {
        router.push('/login');
    };

    const handleNavigatorNodeClick = (node: any) => {
        if (node.category === 'Building' || node.category === 'Building Storey' || node.category === 'Space') {
            setSelectedFacility(node);
        } else {
            setEditingObject(node);
        }
    };
    
    const handleOpen360 = (siteId?: string) => {
        const radarConfig = appConfigs['radar'];
        if (!radarConfig || !radarConfig.url) {
            toast({
                variant: 'destructive',
                title: '360+ URL saknas',
                description: 'Konfigurera URL för 360+ (Radar) i App Config.',
            });
            return;
        }

        if (!siteId) {
            toast({
                variant: "destructive",
                title: "Site ID saknas",
                description: "Det finns inget Site ID registrerat för detta objekt. Redigera objektet och lägg till ett Site ID för att aktivera 360+.",
            });
            return;
        }

        let url = radarConfig.url;
        // Replace a placeholder or append the siteId.
        // This assumes the URL is something like "https://360.example.com/site/{siteId}"
        // Or we can just append it as a query parameter.
        if (url.includes('{siteId}')) {
             url = url.replace('{siteId}', siteId);
        } else {
             url = `${url}?site_id=${siteId}`;
        }
        
        window.open(url, '_blank');
    };

    const handleOpenIoT = (facility: any) => {
        let url: string | undefined;

        if (facility.sensorDashboardUrl && typeof facility.sensorDashboardUrl === 'string') {
            url = facility.sensorDashboardUrl;
        } else {
            const complexProp = Object.values(facility).find((prop: any) => 
                prop && 
                typeof prop === 'object' && 
                prop.name === 'Sensor Dashboard' && 
                prop.value &&
                typeof prop.value === 'string'
            );
            if (complexProp) {
                // @ts-ignore
                url = complexProp.value;
            }
        }
        
        if (url) {
            window.open(url, '_blank');
        } else {
            toast({
                variant: "destructive",
                title: "IOT+ URL saknas",
                description: "Kunde inte hitta en giltig 'Sensor Dashboard'-URL för detta objekt.",
            });
        }
    };
    
    const favoritedFacilitiesList = useMemo(() => {
        return facilities.filter(f => favoriteFacilities.has(f.fmGuid));
    }, [facilities, favoriteFacilities]);


    const renderHomePage = () => (
        <ScrollArea className="h-full">
        <div className="w-full h-full relative flex items-center justify-center">
            <div 
                className="absolute inset-0 bg-cover bg-center h-full" 
                style={{ 
                    backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)',
                    filter: 'brightness(0.4)'
                }} 
            />
             <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-zinc-950"/>
            <div className="relative z-10 w-full max-w-4xl p-8 text-center pt-24 pb-24">
                 <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to<br />My SWG</h1>
                <p className="max-w-xl mx-auto mt-4 text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twins and property data</p>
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

                {favoritedFacilitiesList.length > 0 && (
                    <div className="pt-8 sm:pt-12 w-full max-w-2xl mx-auto">
                        <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl p-4 sm:p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center justify-center gap-2">
                                <Star className="text-yellow-400" /> Mina Favoriter
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {favoritedFacilitiesList.map(fav => (
                                    <button
                                        key={fav.fmGuid}
                                        onClick={() => setSelectedFacility(fav)}
                                        className="bg-zinc-800/50 hover:bg-zinc-700/70 p-4 rounded-xl text-left transition-all group border border-white/10 flex items-center gap-4"
                                    >
                                        <img src={fav.image} alt={fav.name} className="w-16 h-12 rounded-md object-cover" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-white truncate">{fav.name}</p>
                                            <p className="text-xs text-zinc-400 truncate">{fav.address || 'No address'}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
        </ScrollArea>
    );

    if (isUserLoading) {
        return <div className={`h-full w-full flex items-center justify-center ${t.bg} gap-3 ${t.text}`}><Loader2 className="animate-spin text-blue-500"/> Loading session...</div>;
    }
    if (!user) {
         return <div className="w-full h-full flex items-center justify-center flex-col gap-4 text-center p-8">
            <UserX size={48} className="text-red-500" />
            <h2 className="text-2xl font-bold">You are not logged in</h2>
            <p className={t.textSec}>Please log in to access the application.</p>
            <Button variant="default" onClick={handleLogin}>
                <LogIn className="mr-2"/> Log in
            </Button>
        </div>
    }

    const renderContent = () => {
        if (activeApp === 'assetplus_viewer' && selectedFacility) {
            return <AssetPlusViewer facility={selectedFacility} onClose={() => setActiveApp('portfolio')} />;
        }
        if (showingAssetGridFor) {
            return (
                <AssetGridView 
                    facility={showingAssetGridFor}
                    onClose={() => setShowingAssetGridFor(null)}
                    onEditObject={setEditingObject}
                />
            );
        }
         if (showingSpaceGridFor) {
            return (
                <SpaceGridView 
                    facility={showingSpaceGridFor}
                    onClose={() => setShowingSpaceGridFor(null)}
                    onEditObject={setEditingObject}
                />
            );
        }
        if (showingBuildingInsightsFor) {
            return (
                <BuildingInsightsView
                    facility={showingBuildingInsightsFor}
                    onClose={() => setShowingBuildingInsightsFor(null)}
                />
            );
        }
        if (activeApp === 'home' && !selectedFacility) return renderHomePage();
        if (activeApp === 'insights' && !selectedFacility) return <InsightsDashboard />;
        
        if (activeApp !== 'navigation' && selectedFacility) {
            return (
                <FacilityLandingPage
                    facility={selectedFacility}
                    setSelectedFacility={setSelectedFacility}
                    onClose={() => setSelectedFacility(null)}
                    onEdit={(f:any) => setEditingObject(f)}
                    onOpenMap={() => { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(selectedFacility.coordinates); setSelectedFacility(null); }}
                    onOpenNavigator={openNavigatorOverlay}
                    onOpen360={handleOpen360}
                    onShowAssets={setShowingAssetGridFor}
                    onShowRooms={setShowingSpaceGridFor}
                    onCreateAsset={openCreateAsset}
                    onShowDocs={openDocsPlus}
                    onShowInsights={openBuildingInsights}
                    onOpenIoT={handleOpenIoT}
                    isFavorite={favoriteFacilities.has(selectedFacility.fmGuid)}
                    onToggleFavorite={() => toggleFavorite(selectedFacility.fmGuid)}
                />
            );
        }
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
                        ) : Object.keys(groupedFacilities).length > 0 ? (
                            Object.entries(groupedFacilities).map(([siteName, buildings]) => (
                                <div key={siteName}>
                                    <h2 className={`text-lg font-bold tracking-tight ${t.text}`}>{siteName}</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-4">
                                        {buildings.map((f: any) => (
                                            <div
                                                key={f.fmGuid}
                                                onClick={() => setSelectedFacility(f)}
                                                className={`${t.card} border ${t.border} rounded-lg overflow-hidden group hover:border-blue-500/50 transition-all shadow-md hover:shadow-lg cursor-pointer`}
                                            >
                                                <div className={`h-48 md:h-56 lg:h-64 ${t.card} relative`}>
                                                    <img
                                                        src={f.image}
                                                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                                                        alt={f.name}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                                    
                                                     <AppButton 
                                                        onClick={(e) => { e.stopPropagation(); toggleFavorite(f.fmGuid); }}
                                                        variant="ghost" 
                                                        className="absolute top-2 right-2 h-8 w-8 p-0 z-10 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white"
                                                        title={favoriteFacilities.has(f.fmGuid) ? "Remove from favorites" : "Add to favorites"}
                                                    >
                                                        <Star size={16} className={favoriteFacilities.has(f.fmGuid) ? 'text-yellow-400 fill-current' : 'text-white'}/>
                                                    </AppButton>
                                                    
                                                    <div className="absolute bottom-3 left-3 right-3">
                                                         <h3 className={`text-lg md:text-xl lg:text-2xl font-bold text-white`}>{f.name}</h3>
                                                         <p className={`text-sm md:text-base font-sans text-zinc-400 truncate`}>{f.address || 'No address'}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className={`col-span-full text-center ${t.textSec} p-10 font-mono`}>
                                No buildings found in portfolio.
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
                    onShowMatrix={setEditingObject}
                    onShowDrawing={setDrawingViewerUrl}
                    onCreateAsset={openCreateAsset}
                    selectedFacility={selectedFacility}
                />
            );
        }

        const currentAppConfig = appConfigs[activeApp];
        if (currentAppConfig && currentAppConfig.openMode === 'internal' && currentAppConfig.url) {
            return (
                <div className={`h-full w-full ${t.bg} flex flex-col`}>
                    <iframe src={currentAppConfig.url} className="flex-1 w-full h-full border-0" title={DEFAULT_APP_CONFIGS[activeApp]?.label} sandbox="allow-same-origin allow-scripts allow-forms" />
                </div>
            );
        }

        return <div className={`h-full flex items-center justify-center ${t.textSec} font-medium italic`}>Application "{DEFAULT_APP_CONFIGS[activeApp]?.label || activeApp}" has no URL configured.</div>;
    }


    return (
        <div className="h-full w-full relative">
            {renderContent()}
        </div>
    )
}

export default MainContent;
