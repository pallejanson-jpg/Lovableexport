'use client';
import React, { useState, useCallback, useContext, useMemo } from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed, Layers, Save, FileText, UploadCloud, DoorOpen, Zap, Table, Star } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { Button } from '@/components/ui/button';
import { THEMES } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';
import ObjectPropertyEditor from './ObjectPropertyEditor';
import AssetPlusViewer from '../views/AssetPlusViewer';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';


const KpiCard = ({ title, value, icon: Icon, onClick }: { title: string, value: string | number, icon: React.ElementType, onClick?: () => void }) => {
    const { theme } = React.useContext(AppContext);
    const t = THEMES[theme];
    const Wrapper = onClick ? 'button' : 'div';
    const wrapperProps = onClick ? { onClick } : {};

    return (
        <Wrapper
            {...wrapperProps}
            className={`${t.card} border ${t.border} rounded-lg p-4 h-full flex flex-col justify-between text-left transition-all ${onClick ? `hover:border-blue-500/50 hover:bg-zinc-800/50` : ''}`}
        >
            <div>
                <div className={`flex items-center gap-2 ${t.textSec} text-xs uppercase font-bold`}>
                    <Icon size={14} />
                    <span>{title}</span>
                </div>
                <p className={`text-2xl font-bold ${t.text} mt-1`}>{value}</p>
            </div>
        </Wrapper>
    );
};


const QuickActions = ({ facility, onOpenMap, onOpenNavigator, onShowAssets, onShowRooms, onOpen360, onToggle3D, onShowDocs, onShowInsights, onOpenIoT }: {
    facility:any, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onOpen360:(siteId?: string)=>void,
    onToggle3D: (facility: any) => void;
    onShowDocs: (facility: any) => void;
    onShowInsights: (facility: any) => void;
    onOpenIoT: (facility: any) => void;
}) => {
    const { theme } = React.useContext(AppContext);
    const t = THEMES[theme];
    const isBuilding = facility.category === 'Building';
    const isStorey = facility.category === 'Building Storey';
    const isSpace = facility.category === 'Space';

    return(
        <div className={`${t.card} border ${t.border} rounded-xl p-4 sm:p-6 mt-6`}>
            <h3 className={`text-base font-bold flex items-center gap-2 ${t.text} mb-4`}>Snabbåtgärder</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-xs">
                {isBuilding && <AppButton variant="ghost" onClick={() => onShowInsights(facility)} className="!justify-start sm:!justify-center gap-2"><BarChart size={14}/> Insights</AppButton>}
                <AppButton variant="ghost" onClick={() => onShowAssets(facility)} className="!justify-start sm:!justify-center gap-2"><Package size={14}/> Assets</AppButton>
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={() => onShowRooms(facility)} className="!justify-start sm:!justify-center gap-2"><DoorOpen size={14}/> Rum</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={onOpenMap} className="!justify-start sm:!justify-center gap-2"><Globe size={14}/> Karta</AppButton>}
                <AppButton variant="ghost" onClick={() => onShowDocs(facility)} className="!justify-start sm:!justify-center gap-2"><FileText size={14}/> Docs+</AppButton>
                <AppButton variant="ghost" onClick={() => onOpenNavigator(facility)} className="!justify-start sm:!justify-center gap-2"><Network size={14}/> Navigator</AppButton>
                {isBuilding && <AppButton variant="ghost" onClick={() => onToggle3D(facility)} className="!justify-start sm:!justify-center gap-2"><Cuboid size={14}/> 3D</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={() => onOpen360(facility.siteId)} className="!justify-start sm:!justify-center gap-2"><View size={14}/> 360+</AppButton>}
                <AppButton variant="ghost" onClick={() => onOpenIoT(facility)} className="!justify-start sm:!justify-center gap-2"><Zap size={14}/> IOT+</AppButton>
            </div>
        </div>
    )
};

const FacilityLandingPage = ({ facility, onClose, onEdit, onOpenMap, onOpenNavigator, onOpen360, onShowAssets, onShowRooms, onCreateAsset, onShowDocs, onShowInsights, onOpenIoT, isFavorite, onToggleFavorite, setSelectedFacility }: {
    facility:any, 
    onClose:()=>void, 
    onEdit:(facility:any)=>void, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onOpen360:(siteId?: string)=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onCreateAsset:(facility:any)=>void,
    onShowDocs:(facility:any)=>void,
    onShowInsights:(facility:any)=>void,
    onOpenIoT:(facility:any)=>void,
    isFavorite: boolean,
    onToggleFavorite: () => void,
    setSelectedFacility: (facility: any) => void
}) => {
    const { theme, allData, setActiveApp } = useContext(AppContext);
    const t = THEMES[theme];
    const [isEditing, setIsEditing] = useState(false);
    const [editableFacility, setEditableFacility] = useState(facility);
    const [showStoreys, setShowStoreys] = useState(false);


    const isBuilding = facility.category === 'Building';
    const isStorey = facility.category === 'Building Storey';
    const isSpace = facility.category === 'Space';
    
    const childStoreys = useMemo(() => {
        if (!allData || facility.category !== 'Building') {
            return [];
        }
        const storeys = allData.filter(item => 
            item.category === 'Building Storey' &&
            item.buildingFmGuid === facility.fmGuid
        );
        storeys.sort((a,b) => (a.commonName || a.name || '').localeCompare(b.commonName || b.name || '', undefined, { numeric: true }));
        return storeys;
    }, [allData, facility]);


    const childSpaces = useMemo(() => {
        if (!allData || (!isBuilding && !isStorey)) {
            return [];
        }
        return allData.filter(item => 
            item.category === 'Space' &&
            (isBuilding ? item.buildingFmGuid === facility.fmGuid : item.levelFmGuid === facility.fmGuid)
        );
    }, [allData, facility, isBuilding, isStorey]);

    const totalArea = useMemo(() => {
        if (isSpace) {
            // For a space, find its own Area or NTA property
            const areaProp = Object.values(facility).find((prop: any) => prop && prop.name === 'Area');
            const ntaProp = Object.values(facility).find((prop: any) => prop && prop.name === 'NTA');
            // @ts-ignore
            return areaProp?.value || ntaProp?.value || null;
        }

        // For buildings or storeys, sum up child spaces' area
        const areaSum = childSpaces.reduce((sum, space) => {
            const areaProp = Object.values(space).find((prop: any) => prop && prop.name === 'Area');
            // @ts-ignore
            const areaValue = areaProp?.value;
            return sum + (typeof areaValue === 'number' ? areaValue : 0);
        }, 0);
        
        return areaSum > 0 ? areaSum : null;
    }, [facility, childSpaces, isSpace]);

    const kpis = useMemo(() => {
        const baseArea = totalArea || 0;
        const areaString = totalArea ? `${totalArea.toFixed(2)} m²` : 'N/A';
        
        return {
            floors: childStoreys.length || facility.numberOfLevels || 'N/A',
            rooms: childSpaces.length || 0,
            area: areaString,
            // Mock other areas with slight deviations from the base area
            atemp: baseArea > 0 ? `${(baseArea * 0.95).toFixed(0)} m²` : 'N/A',
            loa: baseArea > 0 ? `${(baseArea * 1.05).toFixed(0)} m²` : 'N/A',
            bia: baseArea > 0 ? `${(baseArea * 1.15).toFixed(0)} m²` : 'N/A',
            energyPerSqm: isSpace ? '85 kWh/m²' : 'N/A',
        };
    }, [totalArea, facility, childSpaces, childStoreys, isSpace]);


    const handleSave = () => {
        onEdit(editableFacility);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditableFacility(facility); // Reset changes
        setIsEditing(false);
    };

    const handlePropertyChange = useCallback((key: string, value: any) => {
        setEditableFacility((prev: any) => ({ ...prev, [key]: value }));
    }, []);

    const handleToggle3D = (facility: any) => {
        if (facility) {
            setActiveApp('assetplus_viewer');
        }
    };
    
    const title = editableFacility.commonName || editableFacility.name || 'Unnamed Object';
    const subTitle = editableFacility.designation || (isBuilding ? editableFacility.address : 'No Designation') || facility.category || 'No Category';
    const heroImage = editableFacility.image || (isSpace ? 'https://images.unsplash.com/photo-1611048264355-27a69db69042?q=80&w=1600' : 'https://images.unsplash.com/photo-1515263487990-61b07816b324?q=80&w=1600');


    return (
        <div className={`absolute inset-0 z-40 ${t.bg} flex flex-col animate-in fade-in duration-300 overflow-hidden`}>
            {/* Background Image */}
            <div className="absolute inset-0 h-full">
                <img src={heroImage} className="w-full h-full object-cover" alt="Object hero" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-zinc-950" />
            </div>

            {/* Action Buttons */}
            <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                <AppButton onClick={onClose} variant="ghost" className={`h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white`}><XIcon size={20} /></AppButton>
            </div>
            
            {/* Scrollable Content */}
            <ScrollArea className="flex-1 z-10 pt-24 md:pt-32">
                 <div className="max-w-5xl mx-auto p-4 sm:p-6 md:p-8 pb-24">
                    {/* Header inside scroll area */}
                    <header className="relative w-full shrink-0 flex items-start gap-8 text-white">
                        <div className="flex-1 min-w-0">
                            <h1 className={`text-2xl md:text-4xl font-bold truncate`}>{title}</h1>
                            <div className={`flex items-center gap-2 text-sm text-zinc-300 mt-1`}>
                                <MapPin size={14} className="text-blue-400"/> 
                                <span className="truncate">{subTitle}</span>
                            </div>
                        </div>
                    </header>

                    <div className="space-y-6 mt-8">
                        <div className="bg-zinc-900 w-full border border-zinc-700 rounded-xl p-4 sm:p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className={`text-base font-bold flex items-center gap-2 text-white`}><Info size={16} className="text-blue-500"/> Grundinformation</h3>
                                <div className="flex items-center gap-2">
                                    <AppButton onClick={onToggleFavorite} variant="ghost" className={`h-8 w-8 p-0 text-white`} title={isFavorite ? "Remove from favorites" : "Add to favorites"}>
                                        <Star size={16} className={isFavorite ? 'text-yellow-400 fill-current' : 'text-zinc-500'} />
                                    </AppButton>
                                    <AppButton variant="ghost" onClick={() => onEdit(facility)} title="Visa alla egenskaper">
                                        <Table size={16}/>
                                    </AppButton>
                                </div>
                            </div>
                            <div className="space-y-4 text-xs">
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                                    <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Namn</label>
                                        <p className={`font-medium text-white truncate`}>{title}</p>
                                    </div>
                                    <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>{isBuilding ? 'Adress' : 'Beteckning'}</label>
                                        <p className={`font-medium text-white truncate`}>{subTitle}</p>
                                    </div>
                                     <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Kategori</label>
                                        <p className={`font-medium text-white truncate`}>{facility.category || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                         {(!isEditing) && (
                             <div className={`${t.card} w-full border ${t.border} rounded-xl p-4 sm:p-6`}>
                                <h3 className={`text-base font-bold flex items-center gap-2 ${t.text} mb-4`}><BarChart size={16} className="text-green-500"/> Nyckeltal</h3>
                                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                     {isBuilding && <KpiCard title="Våningar" value={kpis.floors} icon={Layers} onClick={() => setShowStoreys(prev => !prev)} />}
                                     {(isBuilding || isStorey) && <KpiCard title="Rum" value={kpis.rooms} icon={DoorOpen} onClick={() => onShowRooms(facility)} />}
                                     {isSpace && <KpiCard title="Energy per sqm" value={`${kpis.energyPerSqm}`} icon={Zap} />}
                                     <KpiCard title="Area (NTA)" value={`${kpis.area}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (Atemp)" value={`${kpis.atemp}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (LOA)" value={`${kpis.loa}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (BIA)" value={`${kpis.bia}`} icon={LayoutGrid} />
                                </div>
                            </div>
                         )}

                        {isBuilding && showStoreys && (
                            <div className="mt-6 animate-in fade-in duration-500">
                                <h3 className={`text-lg font-bold text-white mb-4`}>Våningsplan ({childStoreys.length})</h3>
                                {childStoreys.length > 0 ? (
                                    <Carousel opts={{ align: "start" }} className="w-full">
                                        <CarouselContent className="-ml-2">
                                            {childStoreys.map((storey) => (
                                                <CarouselItem key={storey.fmGuid} className="md:basis-1/2 lg:basis-1/3 pl-2">
                                                    <div
                                                        onClick={() => setSelectedFacility(storey)}
                                                        className="bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden group hover:border-blue-500/50 transition-all shadow-md hover:shadow-lg cursor-pointer h-full flex flex-col"
                                                    >
                                                        <div className="h-40 bg-zinc-700 relative">
                                                            <img
                                                                src="https://storage.googleapis.com/maker-studio-public-images-dev/floorplan-mock.png"
                                                                className="w-full h-full object-contain p-4 opacity-90 group-hover:opacity-100 transition-opacity"
                                                                alt={storey.commonName}
                                                            />
                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                                            <div className="absolute bottom-3 left-3 right-3">
                                                                <h4 className="font-bold text-white truncate">{storey.commonName}</h4>
                                                                <p className="text-sm text-zinc-400 truncate">{storey.designation || 'No designation'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                        <CarouselPrevious className="-left-4" />
                                        <CarouselNext className="-right-4" />
                                    </Carousel>
                                ) : (
                                    <div className="text-center text-zinc-500 py-8">Inga våningsplan hittades för denna byggnad.</div>
                                )}
                            </div>
                        )}
                    </div>
                    
                    {isEditing ? (
                        <>
                            <div className={`${t.card} border ${t.border} rounded-xl mt-6`}>
                                <div className="p-4 sm:p-6 border-b border-zinc-800">
                                    <h3 className={`text-base font-bold flex items-center gap-2 ${t.text}`}><Edit3 size={16} className="text-blue-500"/> Redigera detaljerade egenskaper</h3>
                                </div>
                                <div className="p-4 sm:p-6">
                                    <ObjectPropertyEditor object={editableFacility} setObject={setEditableFacility} isEditing={true}/>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6 p-4 rounded-xl bg-zinc-900/50 sticky bottom-4">
                                <AppButton variant="ghost" onClick={handleCancel}>Avbryt</AppButton>
                                <AppButton variant="primary" onClick={handleSave} className="gap-2"><Save size={14}/> Spara ändringar</AppButton>
                            </div>
                        </>
                    ) : (
                        <QuickActions 
                            facility={facility}
                            onOpenMap={onOpenMap}
                            onOpenNavigator={onOpenNavigator}
                            onShowAssets={onShowAssets}
                            onShowRooms={onShowRooms}
                            onOpen360={onOpen360}
                            onToggle3D={handleToggle3D}
                            onShowDocs={onShowDocs}
                            onShowInsights={onShowInsights}
                            onOpenIoT={onOpenIoT}
                        />
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};

export default FacilityLandingPage;
