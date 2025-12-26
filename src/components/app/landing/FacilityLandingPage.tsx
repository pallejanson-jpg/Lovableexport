'use client';
import React, { useState } from 'react';
import { ArrowLeft, Edit3, Globe, Info, LayoutGrid, MapPin, Network, Package, View, BarChart, Cuboid, X as XIcon, Plus, DoorClosed, Menu } from 'lucide-react';
import { AppButton } from '../common/AppButton';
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
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="absolute inset-0 z-40 bg-[#0a0a0a] flex overflow-hidden animate-in fade-in duration-300">
            {/* Sidebar for Quick Actions */}
            <aside className={`bg-zinc-950 border-r border-zinc-800 flex-shrink-0 flex flex-col transition-all duration-300 ${isMenuOpen ? 'w-56' : 'w-16'}`}>
                <div className="p-2 h-14 flex items-center justify-center border-b border-zinc-800">
                    <AppButton variant="ghost" onClick={() => setIsMenuOpen(!isMenuOpen)} className="h-10 w-10">
                        <Menu size={18} />
                    </AppButton>
                </div>
                <nav className="p-2 space-y-1 flex-1">
                    <AppButton className="w-full !justify-start gap-3" variant="primary" onClick={() => onOpenNavigator(facility)} title={!isMenuOpen ? "Navigator" : ""}>
                        <Network size={16} className="shrink-0"/> {isMenuOpen && <span className="text-xs">Navigator</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={onOpenMap} title={!isMenuOpen ? "Karta" : ""}>
                        <Globe size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">Karta</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={() => onShowAssets(facility)} title={!isMenuOpen ? "Visa Assets" : ""}>
                        <Package size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">Visa Assets</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={() => onShowRooms(facility)} title={!isMenuOpen ? "Visa Utrymmen" : ""}>
                        <DoorClosed size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">Visa Utrymmen</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={() => onCreateAsset(facility)} title={!isMenuOpen ? "Skapa Asset" : ""}>
                        <Plus size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">Skapa Asset</span>}
                    </AppButton>
                    <div className="h-px bg-zinc-800 my-2"></div>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={onOpen2D} title={!isMenuOpen ? "2D" : ""}>
                        <LayoutGrid size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">2D</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={onOpen3D} title={!isMenuOpen ? "3D" : ""}>
                        <Cuboid size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">3D</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={onOpen360} title={!isMenuOpen ? "360" : ""}>
                        <View size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">360</span>}
                    </AppButton>
                    <AppButton className="w-full !justify-start gap-3" variant="ghost" onClick={onShowInsights} title={!isMenuOpen ? "Insights" : ""}>
                        <BarChart size={16}  className="shrink-0"/> {isMenuOpen && <span className="text-xs">Insights</span>}
                    </AppButton>
                </nav>
                 <div className="p-2 border-t border-zinc-800">
                    <AppButton className="w-full !justify-start gap-3 text-xs" variant="ghost" onClick={onClose} title={!isMenuOpen ? "Tillbaka" : ""}>
                        <ArrowLeft size={16} className="shrink-0"/> {isMenuOpen && "Tillbaka"}
                    </AppButton>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="h-32 relative w-full shrink-0">
                    <img src={facility.image || getRandomImage(facility.buildingBimObjectId)} className="w-full h-full object-cover" alt="Building hero" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                    
                    <div className="absolute bottom-4 left-8">
                        <h1 className="text-xl font-black text-white mb-1">{facility.buildingMetaDataName || facility.name}</h1>
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                            <MapPin size={12} className="text-blue-500"/> 
                            <span>{facility.address || 'No Address'}</span>
                        </div>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-4 md:p-8">
                     <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold flex items-center gap-2 text-white"><Info size={16} className="text-blue-500"/> Information</h3>
                            <AppButton variant="ghost" onClick={() => onEdit(facility)} className="text-xs gap-2"><Edit3 size={14}/> Redigera</AppButton>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-xs">
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Namn</label><p className="font-medium text-white truncate">{facility.buildingMetaDataName || facility.name}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Adress</label><p className="font-medium text-white truncate">{facility.address || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Area</label><p className="font-medium text-white">{facility.area || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">FmGUID</label><p className="font-mono text-xs text-zinc-400 truncate">{facility.fmGuid || facility.buildingBimObjectId}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ivion Site ID</label><p className="font-mono text-sm text-green-400">{facility.ivionSiteId || 'Not Configured'}</p></div>
                        </div>
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

export default FacilityLandingPage;

    