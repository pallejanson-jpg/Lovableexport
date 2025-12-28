
'use client';
import React from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed, Layers } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { Button } from '@/components/ui/button';

const KpiCard = ({ title, value, icon: Icon }: {title:string, value: string | number, icon: React.ElementType}) => (
    <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-lg p-4 h-full flex flex-col justify-between">
        <div>
            <div className="flex items-center gap-2 text-zinc-400 text-xs uppercase font-bold">
                <Icon size={14} />
                <span>{title}</span>
            </div>
            <p className="text-2xl font-bold text-white mt-1">{value}</p>
        </div>
    </div>
);


const FacilityLandingPage = ({ facility, onClose, onEdit, onOpenMap, onOpenNavigator, onOpen2D, onOpen3D, onShowInsights, onOpen360, onShowAssets, onShowRooms, onCreateAsset }: {
    facility:any, 
    onClose:()=>void, 
    onEdit:(facility:any)=>void, 
    onOpenMap:()=>void, 
    onOpenNavigator:(facility:any)=>void, 
    onOpen2D:()=>void, 
    onOpen3D:()=>void, 
    onShowInsights:()=>void, 
    onOpen360:()=>void, 
    onShowAssets:(facility:any)=>void,
    onShowRooms:(facility:any)=>void,
    onCreateAsset:(facility:any)=>void
}) => {

    const kpis = {
        floors: facility.numberOfLevels || 'N/A',
        rooms: facility.numberOfSpaces || 'N/A',
    };

    return (
         <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-6xl h-full max-h-[95vh] rounded-2xl flex flex-col shadow-2xl text-white relative overflow-hidden">
                 <AppButton onClick={onClose} variant="ghost" className="absolute top-3 right-3 h-8 w-8 p-0 z-10"><XIcon size={20} /></AppButton>

                <div className="h-48 md:h-64 relative w-full shrink-0">
                    <img src={facility.image} className="w-full h-full object-cover" alt="Building hero" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
                    
                    <div className="absolute bottom-6 left-6">
                        <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">{facility.name}</h1>
                        <div className="flex items-center gap-2 text-sm text-zinc-300">
                            <MapPin size={14} className="text-blue-500"/> 
                            <span>{facility.address || 'No Address'}</span>
                        </div>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-6">
                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-zinc-950/50 border border-zinc-800 rounded-xl p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-base font-bold flex items-center gap-2 text-white"><Info size={16} className="text-blue-500"/> Grundinformation</h3>
                                <AppButton variant="ghost" onClick={() => onEdit(facility)} className="text-xs gap-2"><Edit3 size={14}/> Redigera</AppButton>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Namn</label><p className="font-medium text-white truncate">{facility.name}</p></div>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Adress</label><p className="font-medium text-white truncate">{facility.address || '-'}</p></div>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Area</label><p className="font-medium text-white">{facility.area || '-'}</p></div>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Kategori</label><p className="font-medium text-white truncate">{facility.category || '-'}</p></div>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">FM GUID</label><p className="font-mono text-[11px] text-zinc-400 truncate">{facility.fmGuid}</p></div>
                            </div>
                        </div>
                         <div className="lg:col-span-1 bg-zinc-950/50 border border-zinc-800 rounded-xl p-6">
                            <h3 className="text-base font-bold flex items-center gap-2 text-white mb-4"><BarChart size={16} className="text-green-500"/> Nyckeltal</h3>
                             <div className="grid grid-cols-2 gap-4">
                                 <KpiCard title="Våningar" value={kpis.floors} icon={Layers} />
                                 <KpiCard title="Utrymmen" value={kpis.rooms} icon={DoorClosed} />
                            </div>
                        </div>
                    </div>
                     <div className="mt-6 bg-zinc-950/50 border border-zinc-800 rounded-xl p-6">
                        <h3 className="text-base font-bold flex items-center gap-2 text-white mb-4">Snabbåtgärder</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 text-xs">
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={() => onShowAssets(facility)}><Package size={16}/> Visa Assets</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={() => onShowRooms(facility)}><DoorClosed size={16}/> Visa Utrymmen</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={() => onCreateAsset(facility)}><Plus size={16}/> Skapa Asset</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={onOpenMap}><Globe size={16}/> Öppna Karta</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={() => onOpenNavigator(facility)}><Network size={16}/> Öppna Navigator</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={onOpen2D}><LayoutGrid size={16}/> 2D-vy</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={onOpen3D}><Cuboid size={16}/> 3D-vy</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={onOpen360}><View size={16}/> 360-vy</AppButton>
                             <AppButton className="!justify-start gap-3" variant="ghost" onClick={onShowInsights}><BarChart size={16}/> Insights</AppButton>
                        </div>
                    </div>
                </ScrollArea>
                <div className="p-3 border-t border-zinc-800 flex justify-end">
                    <Button onClick={onClose} variant="ghost">Stäng</Button>
                </div>
            </div>
        </div>
    );
};

export default FacilityLandingPage;

    