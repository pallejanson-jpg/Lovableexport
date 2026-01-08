'use client';
import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Loader2, Package, Search, ArrowDown, ArrowUp, X, Table } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/context/AppContext';
import { THEMES } from '@/lib/constants';

interface AssetGridViewProps {
    facility: any;
    onClose: () => void;
    onEditObject: (object: any) => void;
}

const AssetGridView: React.FC<AssetGridViewProps> = ({ facility, onClose, onEditObject }) => {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{ key: string, dir: 'asc' | 'desc' }>({ key: 'levelCommonName', dir: 'asc' });

    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    useEffect(() => {
        const loadAssets = async () => {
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
                    apiFilter = [["buildingFmGuid", "=", facility.fmGuid]];
                    break;
                case 'Building Storey':
                    apiFilter = [["levelFmGuid", "=", facility.fmGuid]];
                    break;
                case 'Space':
                    apiFilter = [["inRoomFmGuid", "=", facility.fmGuid]];
                    break;
                default:
                    setError(`Cannot fetch assets for category: ${facilityCategory}`);
                    setLoading(false);
                    return;
            }

            try {
                const fetchedObjects = await fetchAssetPlusData(apiFilter);
                // Filter out structural components like spaces, storeys, and buildings themselves.
                const filteredAssets = fetchedObjects.filter(obj => 
                    obj.category !== "Space" && 
                    obj.category !== "Building Storey" && 
                    obj.category !== "Building"
                );
                setAssets(filteredAssets);
            } catch (e: any) {
                const errorMessage = "Kunde inte ladda tillgångar från Asset+.";
                setError(errorMessage);
                toast({
                    variant: 'destructive',
                    title: 'Fel vid hämtning av tillgångar',
                    description: e.message || errorMessage,
                });
            } finally {
                setLoading(false);
            }
        };

        loadAssets();
    }, [facility, toast]);

    const handleSort = (key: string) => {
        setSort(prev => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }));
    };
    
    const getPropertyValue = (item: any, prop: string) => item[prop] ?? '-';

    const sortedAndFilteredAssets = useMemo(() => {
        return assets
            .filter(asset => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                return Object.values(asset).some(val => 
                    String(val).toLowerCase().includes(lowerFilter)
                );
            })
            .sort((a, b) => {
                const valA = getPropertyValue(a, sort.key);
                const valB = getPropertyValue(b, sort.key);
                return String(valA).localeCompare(String(valB), undefined, {numeric: true}) * (sort.dir === 'asc' ? 1 : -1);
            });
    }, [assets, filter, sort]);

    const SortableHeader: React.FC<{ tKey: string; label: string; className?: string }> = ({ tKey, label, className }) => (
        <th className={`p-3 font-semibold text-zinc-400 cursor-pointer text-left ${className}`} onClick={() => handleSort(tKey)}>
            <div className="flex items-center gap-2">
                {label}
                {sort.key === tKey && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
            </div>
        </th>
    );
    
    const titleText = `Tillgångar för ${facility?.name || 'objekt'}`;
    const subTitleText = `Visar tillgångar för ${facility.category}: ${facility.fmGuid}`;


    return (
        <div className={`absolute inset-0 z-40 ${t.bg} flex flex-col animate-in fade-in duration-300`}>
            <header className="p-4 sm:p-6 md:p-8 flex justify-between items-center shrink-0 border-b border-zinc-800">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold flex items-center gap-3"><Package className="text-blue-500" /> {titleText}</h2>
                    <p className="text-zinc-500 text-xs font-mono mt-1">{subTitleText}</p>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                        <input 
                            className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-64 outline-none focus:border-blue-500"
                            placeholder="Filtrera objekt..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <AppButton onClick={onClose} variant="ghost" className="h-9 w-9 p-0"><X size={20} /></AppButton>
                </div>
            </header>

            <ScrollArea className="flex-1">
                {loading ? (
                    <div className="flex items-center justify-center h-96 text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar tillgångar...</div>
                ) : error ? (
                    <div className="flex items-center justify-center h-96 text-red-500">{error}</div>
                ) : sortedAndFilteredAssets.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm table-fixed">
                            <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm z-10">
                                <tr className="border-b border-zinc-800">
                                    <SortableHeader tKey="levelCommonName" label="Våning" className="w-[15%]" />
                                    <SortableHeader tKey="commonName" label="Namn" className="w-[25%]" />
                                    <SortableHeader tKey="designation" label="Beteckning" className="w-[20%]" />
                                    <SortableHeader tKey="category" label="Kategori" className="w-[15%]" />
                                    <SortableHeader tKey="roomName" label="Rum" className="w-[15%]" />
                                    <th className="p-3 w-16"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedAndFilteredAssets.map(asset => (
                                    <tr key={asset.fmGuid || asset._id} className="hover:bg-zinc-800/50 border-b border-zinc-800">
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(asset, 'levelCommonName')}</td>
                                        <td className="p-3 font-medium text-white truncate">{getPropertyValue(asset, 'commonName')}</td>
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(asset, 'designation')}</td>
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(asset, 'category')}</td>
                                        <td className="p-3 text-zinc-400 truncate">{getPropertyValue(asset, 'roomName')}</td>
                                        <td className="p-3 text-center">
                                            <AppButton variant="ghost" onClick={() => onEditObject(asset)} className="h-7 w-7 p-0" title="Show Properties">
                                                <Table size={14} />
                                            </AppButton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-96 text-zinc-500">Inga tillgångar hittades för detta objekt.</div>
                )}
            </ScrollArea>
        </div>
    );
};

export default AssetGridView;
