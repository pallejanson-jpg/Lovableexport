'use client';
import React, { useState, useCallback, useContext } from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed, Layers, Save, FileText, UploadCloud, DoorOpen, Zap } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { Button } from '@/components/ui/button';
import { THEMES } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';
import ObjectPropertyEditor from './ObjectPropertyEditor';
import XeokitViewer from '../views/XeokitViewer';

const KpiCard = ({ title, value, icon: Icon }: {title:string, value: string | number, icon: React.ElementType}) => {
    const { theme } = React.useContext(AppContext);
    const t = THEMES[theme];
    return (
        <div className={`${t.card} border ${t.border} rounded-lg p-4 h-full flex flex-col justify-between`}>
            <div>
                <div className={`flex items-center gap-2 ${t.textSec} text-xs uppercase font-bold`}>
                    <Icon size={14} />
                    <span>{title}</span>
                </div>
                <p className={`text-2xl font-bold ${t.text} mt-1`}>{value}</p>
            </div>
        </div>
    );
};

const QuickActions = ({ facility, onOpenMap, onOpenNavigator, onShowAssets, onShowRooms, onOpen360, onToggle3D, onShowDocs }: {
    facility:any, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onOpen360:(siteId?: string)=>void,
    onToggle3D: () => void;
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
                {isBuilding && <AppButton variant="ghost" onClick={() => onShowRooms(facility)} className="!justify-start sm:!justify-center gap-2"><DoorClosed size={14}/> Rum</AppButton>}
                {(isBuilding || isStorey) && <AppButton variant="ghost" onClick={onOpenMap} className="!justify-start sm:!justify-center gap-2"><Globe size={14}/> Karta</AppButton>}
                <AppButton variant="ghost" onClick={() => onShowDocs(facility)} className="!justify-start sm:!justify-center gap-2"><FileText size={14}/> Docs+</AppButton>
                <AppButton variant="ghost" onClick={() => onOpenNavigator(facility)} className="!justify-start sm:!justify-center gap-2"><Network size={14}/> Navigator</AppButton>
                {isBuilding && <AppButton variant="ghost" onClick={onToggle3D} className="!justify-start sm:!justify-center gap-2"><Cuboid size={14}/> 3D</AppButton>}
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
    const { theme, allData } = useContext(AppContext);
    const t = THEMES[theme];
    const [isEditing, setIsEditing] = useState(false);
    const [editableFacility, setEditableFacility] = useState(facility);
    const [show3D, setShow3D] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(facility?.image || null);


    const isBuilding = facility.category === 'Building';
    const isStorey = facility.category === 'Building Storey';
    const isSpace = facility.category === 'Space';

    // Calculate number of rooms for the current storey
    const storeyRooms = React.useMemo(() => {
        if (!allData || !isStorey) {
            return 0;
        }
        return allData.filter(item => item.category === 'Space' && item.levelFmGuid === facility.fmGuid).length;
    }, [allData, facility, isStorey]);
    
    // Calculate number of doors for the current space
    const spaceDoors = React.useMemo(() => {
        if (!allData || !isSpace) {
            return 0;
        }
        return allData.filter(item => item.category === 'Door' && item.inRoomFmGuid === facility.fmGuid).length;
    }, [allData, facility, isSpace]);
    
    const kpis = {
        floors: facility.numberOfLevels || 'N/A',
        rooms: isBuilding ? (facility.numberOfSpaces || 0) : (isStorey ? storeyRooms : 0),
        doors: isSpace ? spaceDoors : 0,
        area: facility.area || (facility.Area && facility.Area.value) || (facility.BTA && facility.BTA.value) || 'N/A',
        atemp: '21 450',
        loa: '24 800',
        bia: '29 300',
        energyPerSqm: '85',
    };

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
    
    if (show3D) {
        return <XeokitViewer onClose={() => setShow3D(false)} />;
    }

    const title = facility.name || facility.commonName || 'Unnamed Object';
    const subTitle = isBuilding ? (facility.address || facility.category || 'No Category') : (facility.designation || facility.category || 'No Category');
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
                                            <input className={`${t.input} w-full border ${t.border} rounded p-1.5 text-sm`} value={editableFacility.designation || editableFacility.address || ''} onChange={e => handlePropertyChange(isBuilding ? 'address' : 'designation', e.target.value)} />
                                        ) : <p className={`font-medium text-white truncate`}>{facility.designation || (isBuilding ? facility.address : '-')}</p>}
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
                                     {isBuilding && <KpiCard title="Våningar" value={kpis.floors} icon={Layers} />}
                                     {(isBuilding || isStorey) && <KpiCard title="Rum" value={kpis.rooms} icon={DoorOpen} />}
                                     {isSpace && <KpiCard title="Energy per sqm" value={`${kpis.energyPerSqm} kWh/m²`} icon={Zap} />}
                                     <KpiCard title="Area (NTA)" value={`${kpis.area} m²`} icon={LayoutGrid} />
                                     <KpiCard title="Area (Atemp)" value={`${kpis.atemp} m²`} icon={LayoutGrid} />
                                     <KpiCard title="Area (LOA)" value={`${kpis.loa} m²`} icon={LayoutGrid} />
                                     <KpiCard title="Area (BIA)" value={`${kpis.bia} m²`} icon={LayoutGrid} />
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
                            onToggle3D={() => setShow3D(true)}
                            onShowDocs={onShowDocs}
                        />
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};

export default FacilityLandingPage;
