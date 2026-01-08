'use client';
import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Loader2, DoorOpen, Search, ArrowDown, ArrowUp, X, Table, Maximize2, BarChart2, Box, Cuboid } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/context/AppContext';
import { THEMES } from '@/lib/constants';

interface SpaceGridViewProps {
    facility: any;
    onClose: () => void;
    onEditObject: (object: any) => void;
}

const SpaceGridView: React.FC<SpaceGridViewProps> = ({ facility, onClose, onEditObject }) => {
    const [spaces, setSpaces] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{ key: string, dir: 'asc' | 'desc' }>({ key: 'designation', dir: 'asc' });

    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    useEffect(() => {
        const loadSpaces = async () => {
            if (!facility?.fmGuid) {
                setError('Facility FM GUID is missing.');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            
            let apiFilter: any[];
            const facilityCategory = facility.category;

            switch (facilityCategory) {
                case 'Building':
                    apiFilter = [["buildingFmGuid", "=", facility.fmGuid], "and", ["objectType", "=", 3]];
                    break;
                case 'Building Storey':
                     apiFilter = [["levelFmGuid", "=", facility.fmGuid], "and", ["objectType", "=", 3]];
                    break;
                default:
                    setError(`Cannot fetch spaces for category: ${facilityCategory}`);
                    setLoading(false);
                    return;
            }

            try {
                const fetchedSpaces = await fetchAssetPlusData(apiFilter);
                setSpaces(fetchedSpaces);
            } catch (e: any) {
                const errorMessage = "Kunde inte ladda utrymmen från Asset+.";
                setError(errorMessage);
                toast({
                    variant: 'destructive',
                    title: 'Fel vid hämtning av utrymmen',
                    description: e.message || errorMessage,
                });
            } finally {
                setLoading(false);
            }
        };

        loadSpaces();
    }, [facility, toast]);

    const handleSort = (key: string) => {
        setSort(prev => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }));
    };
    
    const getPropertyValue = (item: any, prop: string): any => {
        if (prop === 'area') {
            const areaProp = Object.values(item).find((p: any) => p && p.name === 'Area');
            if (areaProp && (areaProp as any).value) return (areaProp as any).value;
            const btaProp = Object.values(item).find((p: any) => p && p.name === 'BTA');
            if (btaProp && (btaProp as any).value) return (btaProp as any).value;
            return 0; // Return 0 for consistent sorting
        }
        return item[prop] ?? '-';
    };


    const sortedAndFilteredSpaces = useMemo(() => {
        return spaces
            .filter(space => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                return Object.values(space).some(val => 
                    String(val).toLowerCase().includes(lowerFilter)
                );
            })
            .sort((a, b) => {
                const valA = getPropertyValue(a, sort.key);
                const valB = getPropertyValue(b, sort.key);
                
                if (sort.key === 'area' || (sort.key === 'designation' && !isNaN(parseFloat(valA)) && !isNaN(parseFloat(valB)))) {
                    const numA = parseFloat(valA);
                    const numB = parseFloat(valB);
                    if (!isNaN(numA) && !isNaN(numB)) {
                         return sort.dir === 'asc' ? numA - numB : numB - numA;
                    }
                }
                
                return String(valA).localeCompare(String(valB), undefined, {numeric: true}) * (sort.dir === 'asc' ? 1 : -1);
            });
    }, [spaces, filter, sort]);

    const SortableHeader: React.FC<{ tKey: string; label: string; className?: string }> = ({ tKey, label, className }) => (
        <th className={`p-3 font-semibold text-zinc-400 cursor-pointer text-left ${className}`} onClick={() => handleSort(tKey)}>
            <div className="flex items-center gap-2">
                {label}
                {sort.key === tKey && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
            </div>
        </th>
    );
    
    const titleText = `Utrymmen för ${facility?.name || 'objekt'}`;
    const subTitleText = `Visar utrymmen för ${facility.category}: ${facility.fmGuid}`;


    return (
        <div className={`absolute inset-0 z-40 ${t.bg} flex flex-col animate-in fade-in duration-300`}>
            <header className="p-4 sm:p-6 md:p-8 flex justify-between items-center shrink-0 border-b border-zinc-800">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold flex items-center gap-3"><DoorOpen className="text-orange-500" /> {titleText}</h2>
                    <p className="text-zinc-500 text-xs font-mono mt-1">{subTitleText}</p>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                        <input 
                            className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-64 outline-none focus:border-orange-500"
                            placeholder="Filtrera utrymmen..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <AppButton onClick={onClose} variant="ghost" className="h-9 w-9 p-0"><X size={20} /></AppButton>
                </div>
            </header>

            <ScrollArea className="flex-1">
                {loading ? (
                    <div className="flex items-center justify-center h-96 text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar utrymmen...</div>
                ) : error ? (
                    <div className="flex items-center justify-center h-96 text-red-500">{error}</div>
                ) : sortedAndFilteredSpaces.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm table-fixed">
                            <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm z-10">
                                <tr className="border-b border-zinc-800">
                                    <SortableHeader tKey="levelCommonName" label="Våning" className="w-[15%]" />
                                    <SortableHeader tKey="designation" label="Beteckning" className="w-[20%]" />
                                    <SortableHeader tKey="commonName" label="Namn" className="w-[30%]" />
                                    <SortableHeader tKey="area" label="Area" className="w-[15%]" />
                                    <th className="p-3 w-[140px]"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedAndFilteredSpaces.map(space => (
                                    <tr key={space.fmGuid || space._id} className="hover:bg-zinc-800/50 border-b border-zinc-800 group">
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(space, 'levelCommonName')}</td>
                                        <td className="p-3 font-medium text-white truncate">{getPropertyValue(space, 'designation')}</td>
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(space, 'commonName')}</td>
                                        <td className="p-3 text-zinc-400 truncate font-mono text-xs">
                                            {(() => {
                                                const area = getPropertyValue(space, 'area');
                                                return typeof area === 'number' && area > 0 ? `${area.toFixed(2)} m²` : '-';
                                            })()}
                                        </td>
                                        <td className="p-3 text-center">
                                            <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                <AppButton variant="ghost" onClick={() => toast({title: "Not implemented"})} className="h-7 w-7 p-0 text-cyan-400" title="Insights"><BarChart2 size={14} /></AppButton>
                                                <AppButton variant="ghost" onClick={() => toast({title: "Not implemented"})} className="h-7 w-7 p-0 text-sky-400" title="Show 2D"><Box size={14} /></AppButton>
                                                <AppButton variant="ghost" onClick={() => toast({title: "Not implemented"})} className="h-7 w-7 p-0 text-fuchsia-400" title="Show 3D"><Cuboid size={14} /></AppButton>
                                                <AppButton variant="ghost" onClick={() => onEditObject(space)} className="h-7 w-7 p-0" title="Show Properties"><Table size={14} /></AppButton>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-96 text-zinc-500">Inga utrymmen hittades för detta objekt.</div>
                )}
            </ScrollArea>
        </div>
    );
};

export default SpaceGridView;
