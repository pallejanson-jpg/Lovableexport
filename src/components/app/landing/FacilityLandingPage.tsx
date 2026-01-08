'use client';
import React, { useState, useCallback, useContext, useMemo } from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed, Layers, Save, FileText, UploadCloud, DoorOpen, Zap } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { Button } from '@/components/ui/button';
import { THEMES } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';
import ObjectPropertyEditor from './ObjectPropertyEditor';
import AssetPlusViewer from '../views/AssetPlusViewer';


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


const QuickActions = ({ facility, onOpenMap, onOpenNavigator, onShowAssets, onShowRooms, onOpen360, onToggle3D, onShowDocs }: {
    facility:any, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onOpen360:(siteId?: string)=>void,
    onToggle3D: (facility: any) => void;
    onShowDocs: (facility: any) => void;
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
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={() => onShowAssets(facility)} className="!justify-start sm:!justify-center gap-2"><Package size={14}/> Assets</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={() => onShowRooms(facility)} className="!justify-start sm:!justify-center gap-2"><DoorOpen size={14}/> Rum</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={onOpenMap} className="!justify-start sm:!justify-center gap-2"><Globe size={14}/> Karta</AppButton>}
                <AppButton variant="ghost" onClick={() => onShowDocs(facility)} className="!justify-start sm:!justify-center gap-2"><FileText size={14}/> Docs+</AppButton>
                <AppButton variant="ghost" onClick={() => onOpenNavigator(facility)} className="!justify-start sm:!justify-center gap-2"><Network size={14}/> Navigator</AppButton>
                {isBuilding && <AppButton variant="ghost" onClick={() => onToggle3D(facility)} className="!justify-start sm:!justify-center gap-2"><Cuboid size={14}/> 3D</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={() => onOpen360(facility.siteId)} className="!justify-start sm:!justify-center gap-2"><View size={14}/> 360+</AppButton>}
            </div>
        </div>
    )
};

const FacilityLandingPage = ({ facility, onClose, onEdit, onOpenMap, onOpenNavigator, onOpen360, onShowAssets, onShowRooms, onCreateAsset, onShowDocs }: {
    facility:any, 
    onClose:()=>void, 
    onEdit:(facility:any)=>void, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onOpen360:(siteId?: string)=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onCreateAsset:(facility:any)=>void,
    onShowDocs:(facility:any)=>void
}) => {
    const { theme, allData, setActiveApp, setViewMode } = useContext(AppContext);
    const t = THEMES[theme];
    const [isEditing, setIsEditing] = useState(false);
    const [editableFacility, setEditableFacility] = useState(facility);
    const [imagePreview, setImagePreview] = useState<string | null>(facility?.image || null);


    const isBuilding = facility.category === 'Building';
    const isStorey = facility.category === 'Building Storey';
    const isSpace = facility.category === 'Space';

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
            floors: facility.numberOfLevels || 'N/A',
            rooms: childSpaces.length || 0,
            area: areaString,
            // Mock other areas with slight deviations from the base area
            atemp: baseArea > 0 ? `${(baseArea * 0.95).toFixed(0)} m²` : 'N/A',
            loa: baseArea > 0 ? `${(baseArea * 1.05).toFixed(0)} m²` : 'N/A',
            bia: baseArea > 0 ? `${(baseArea * 1.15).toFixed(0)} m²` : 'N/A',
            energyPerSqm: isSpace ? '85 kWh/m²' : 'N/A',
        };
    }, [totalArea, facility, childSpaces, isSpace]);


    const handleSave = () => {
        // Om en ny bild har förhandsvisats men inte sparats som URL än
        if (imagePreview && imagePreview !== editableFacility.image) {
            onEdit({ ...editableFacility, image: imagePreview });
        } else {
            onEdit(editableFacility);
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditableFacility(facility); // Reset changes
        setImagePreview(facility?.image || null);
        setIsEditing(false);
    };

    const handlePropertyChange = useCallback((key: string, value: any) => {
        setEditableFacility((prev: any) => ({ ...prev, [key]: value }));
    }, []);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImagePreview(result);
                handlePropertyChange('image', result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleToggle3D = (facility: any) => {
        if (facility) {
            setViewMode('assetplus_viewer');
        }
    };
    
    const title = editableFacility.commonName || editableFacility.name || 'Unnamed Object';
    const subTitle = editableFacility.designation || (isBuilding ? editableFacility.address : 'No Designation') || facility.category || 'No Category';
    const heroImage = imagePreview || facility.image || (isSpace ? 'https://images.unsplash.com/photo-1611048264355-27a69db69042?q=80&w=1600' : 'https://images.unsplash.com/photo-1515263487990-61b07816b324?q=80&w=1600');


    return (
        <div className={`absolute inset-0 z-40 ${t.bg} flex flex-col animate-in fade-in duration-300 overflow-hidden`}>
            {/* Background Image */}
            <div className="absolute inset-0 h-1/2">
                <img src={heroImage} className="w-full h-full object-cover" alt="Object hero" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-zinc-950" />
            </div>

            {/* Close Button */}
            <AppButton onClick={onClose} variant="ghost" className={`absolute top-4 right-4 h-10 w-10 p-0 z-50 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white`}><XIcon size={20} /></AppButton>
            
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
                                <h3 className={`text-base font-bold flex items-center gap-2 text-white`}><Info size={16} className="text-blue-500"/> {isEditing ? "Redigera Grundinformation" : "Grundinformation"}</h3>
                                {!isEditing && <AppButton variant="ghost" onClick={() => setIsEditing(true)}><Edit3 size={14}/></AppButton>}
                            </div>
                            <div className="space-y-4 text-xs">
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                                    <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Namn</label>
                                        {isEditing ? (
                                            <input className={`${t.input} w-full border ${t.border} rounded p-1.5 text-sm`} value={editableFacility.commonName || editableFacility.name || ''} onChange={e => handlePropertyChange('commonName', e.target.value)} />
                                        ) : <p className={`font-medium text-white truncate`}>{title}</p>}
                                    </div>
                                    <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>{isBuilding ? 'Adress' : 'Beteckning'}</label>
                                         {isEditing ? (
                                            <input className={`${t.input} w-full border ${t.border} rounded p-1.5 text-sm`} value={editableFacility.designation || (isBuilding ? editableFacility.address : '-') || ''} onChange={e => handlePropertyChange(isBuilding ? 'address' : 'designation', e.target.value)} />
                                        ) : <p className={`font-medium text-white truncate`}>{subTitle}</p>}
                                    </div>
                                     <div>
                                        <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Kategori</label>
                                        <p className={`font-medium text-white truncate`}>{facility.category || '-'}</p>
                                    </div>
                                </div>
                                {isEditing && (
                                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-zinc-800 mt-4">
                                        <div>
                                            <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Site ID (för 360+)</label>
                                            <input className={`${t.input} w-full border ${t.border} rounded p-1.5 text-sm`} value={editableFacility.siteId || ''} onChange={e => handlePropertyChange('siteId', e.target.value)} placeholder="t.ex. 12345" />
                                        </div>
                                        <div className="space-y-1">
                                            <label className={`text-[10px] uppercase font-bold text-zinc-400`}>Bild</label>
                                            <div className="aspect-video bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-md flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden">
                                                {imagePreview ? (
                                                     <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <p className="text-xs">Ingen bild vald</p>
                                                )}
                                                 <label htmlFor="image-upload" className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity">
                                                    <UploadCloud size={24} />
                                                    <p className="text-xs font-semibold mt-1">Ladda upp bild</p>
                                                </label>
                                                <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                             </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                         {(!isEditing) && (
                             <div className={`${t.card} w-full border ${t.border} rounded-xl p-4 sm:p-6`}>
                                <h3 className={`text-base font-bold flex items-center gap-2 ${t.text} mb-4`}><BarChart size={16} className="text-green-500"/> Nyckeltal</h3>
                                 <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                     {isBuilding && <KpiCard title="Våningar" value={kpis.floors} icon={Layers} onClick={() => onOpenNavigator(facility)} />}
                                     {(isBuilding || isStorey) && <KpiCard title="Rum" value={kpis.rooms} icon={DoorOpen} onClick={() => onShowRooms(facility)} />}
                                     {isSpace && <KpiCard title="Energy per sqm" value={`${kpis.energyPerSqm}`} icon={Zap} />}
                                     <KpiCard title="Area (NTA)" value={`${kpis.area}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (Atemp)" value={`${kpis.atemp}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (LOA)" value={`${kpis.loa}`} icon={LayoutGrid} />
                                     <KpiCard title="Area (BIA)" value={`${kpis.bia}`} icon={LayoutGrid} />
                                </div>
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
                            onToggle3D={() => {
                                setActiveApp('assetplus_viewer');
                                // The selectedFacility is already set to the current facility
                            }}
                            onShowDocs={onShowDocs}
                        />
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};

export default FacilityLandingPage;
