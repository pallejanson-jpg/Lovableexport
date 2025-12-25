'use client';
import React from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { getRandomImage } from '@/lib/app-utils';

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
    return (
        <div className="absolute inset-0 z-40 bg-[#0a0a0a] flex flex-col md:flex-row overflow-hidden animate-in fade-in duration-300">
            {/* Sidebar for Quick Actions */}
            <aside className="w-56 bg-zinc-950 border-r border-zinc-800 flex-shrink-0 flex flex-col">
                <div className="p-4 border-b border-zinc-800">
                    <h3 className="text-sm font-bold uppercase text-zinc-400">Quick Actions</h3>
                </div>
                <nav className="p-2 space-y-1 flex-1">
                    <Button className="w-full justify-start gap-3" variant="primary" onClick={() => onOpenNavigator(facility)}><Network size={16}/> Navigator</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpenMap}><Globe size={16}/> Karta</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={() => onShowAssets(facility)}><Package size={16}/> Visa Assets</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={() => onShowRooms(facility)}><DoorClosed size={16}/> Visa Utrymmen</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={() => onCreateAsset(facility)}><Plus size={16}/> Skapa Asset</Button>
                    <div className="h-px bg-zinc-800 my-2"></div>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen2D}><LayoutGrid size={16}/> 2D</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen3D}><Cuboid size={16}/> 3D</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen360}><View size={16}/> 360</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onShowInsights}><BarChart size={16}/> Insights</Button>
                </nav>
                 <div className="p-2 border-t border-zinc-800">
                    <Button className="w-full justify-start gap-3 text-sm" variant="ghost" onClick={onClose}><ArrowLeft size={16}/> Tillbaka</Button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="h-40 relative w-full shrink-0">
                    <img src={facility.image || getRandomImage(facility.buildingBimObjectId)} className="w-full h-full object-cover" alt="Building hero" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                    
                    <div className="absolute bottom-4 left-8">
                        <h1 className="text-2xl font-black text-white mb-1">{facility.buildingMetaDataName || facility.name}</h1>
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                            <MapPin size={12} className="text-blue-500"/> 
                            <span>{facility.address || 'No Address'}</span>
                        </div>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-8">
                     <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-white"><Info size={20} className="text-blue-500"/> Information</h3>
                            <Button variant="ghost" onClick={() => onEdit(facility)}><Edit3 size={16}/> Redigera</Button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-sm">
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Namn</label><p className="font-medium text-white">{facility.buildingMetaDataName || facility.name}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Adress</label><p className="font-medium text-white">{facility.address || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Area</label><p className="font-medium text-white">{facility.area || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">FmGUID</label><p className="font-mono text-xs text-zinc-400">{facility.fmGuid || facility.buildingBimObjectId}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ivion Site ID</label><p className="font-mono text-sm text-green-400">{facility.ivionSiteId || 'Not Configured'}</p></div>
                        </div>
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

export default FacilityLandingPage;
