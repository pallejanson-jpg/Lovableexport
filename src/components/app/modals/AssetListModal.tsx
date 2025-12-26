'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Package, X as XIcon, Loader2, Save, Pencil, Lock, Search, ArrowDown, ArrowUp } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { queryAssetPlus, updateAssetPlus } from '@/services/asset-plus-service';
import { useToast } from '@/hooks/use-toast';

const AssetListModal = ({ isOpen, onClose, facility }: {isOpen:boolean, onClose:()=>void, facility:any}) => {
    const [allAssets, setAllAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingAsset, setEditingAsset] = useState<any>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{key: string, dir: 'asc' | 'desc'}>({key: 'commonName', dir: 'asc'});
    const { toast } = useToast();

    const fetchAssets = useCallback(async () => {
        if (!facility?.fmGuid) return;
        setLoading(true);
        setError(null);
        try {
            const data = await queryAssetPlus([["buildingFmGuid", "=", facility.fmGuid]]);
            const assetsOnly = (data || []).filter((item: any) => item.objectType !== 2 && item.objectType !== 3);
            setAllAssets(assetsOnly);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [facility]);

    useEffect(() => {
        if (isOpen) {
            fetchAssets();
        }
    }, [isOpen, fetchAssets]);

    const handleSaveAsset = async (updatedAsset: any) => {
        try {
            await updateAssetPlus(updatedAsset);
            setAllAssets(prev => prev.map(a => a.fmGuid === updatedAsset.fmGuid ? updatedAsset : a));
            toast({ title: "Asset Saved", description: `${updatedAsset.commonName} has been updated.` });
        } catch(e:any) {
            toast({ variant: "destructive", title: "Save Failed", description: e.message });
        } finally {
            setEditingAsset(null);
        }
    };

    const handleSort = (key: string) => {
        if (sort.key === key) {
            setSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
        } else {
            setSort({ key, dir: 'asc' });
        }
    };

    const sortedAndFilteredAssets = useMemo(() => {
        return allAssets
            .filter(asset => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                return (asset.commonName || '').toLowerCase().includes(lowerFilter) ||
                       (asset.designation || '').toLowerCase().includes(lowerFilter) ||
                       (asset.ObjectTypeValue || '').toLowerCase().includes(lowerFilter);
            })
            .sort((a, b) => {
                const valA = a[sort.key] || '';
                const valB = b[sort.key] || '';
                if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
                if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
    }, [allAssets, filter, sort]);
    
    const SortableHeader = ({ tKey, label, className = '' }: { tKey: string; label: string, className?: string }) => (
        <th className={`p-3 font-semibold text-zinc-400 cursor-pointer ${className}`} onClick={() => handleSort(tKey)}>
            <div className="flex items-center gap-2">
                {label}
                {sort.key === tKey && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
            </div>
        </th>
    );

    return (
        <>
            <div className={`fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                        <h2 className="text-lg font-bold flex items-center gap-3"><Package size={18} className="text-blue-500"/>Assets för {facility?.name}</h2>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input 
                                    className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-56 outline-none focus:border-blue-500"
                                    placeholder="Filtrera assets..."
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                />
                            </div>
                             <AppButton onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></AppButton>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar assets...</div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                    ) : (
                        <table className="w-full text-left text-sm table-auto">
                            <thead className="sticky top-0 bg-zinc-950/80 backdrop-blur-sm">
                                <tr className="border-b border-zinc-800">
                                    <SortableHeader tKey="commonName" label="Common Name" className="w-1/3" />
                                    <SortableHeader tKey="designation" label="Designation" className="w-1/3" />
                                    <SortableHeader tKey="ObjectTypeValue" label="Kategori" className="w-1/3" />
                                    <th className="p-3 w-[100px]"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800">
                                {sortedAndFilteredAssets.map(asset => (
                                    <tr key={asset.fmGuid} className="hover:bg-zinc-800/50">
                                        <td className="p-3 font-medium truncate">{asset.commonName || '-'}</td>
                                        <td className="p-3 font-mono text-xs text-zinc-400 truncate">{asset.designation}</td>
                                        <td className="p-3 text-zinc-500 truncate">{asset.ObjectTypeValue}</td>
                                        <td className="p-3 text-right">
                                            <AppButton variant="ghost" className="text-xs h-7" onClick={() => setEditingAsset(asset)}>Redigera</AppButton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                    )}
                     { !loading && sortedAndFilteredAssets.length === 0 && (
                            <div className="text-center p-12 text-zinc-500">Inga assets hittades.</div>
                        )}
                    </div>
                </div>
            </div>
            {editingAsset && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera Asset</h2>
                            <AppButton onClick={() => setEditingAsset(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></AppButton>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(editingAsset).map(([key, value]) => {
                                    const isReadOnly = key === 'fmGuid' || key === 'objectType' || key.toLowerCase().includes('guid');
                                    return (
                                        <div key={key}>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">{key} {isReadOnly && <Lock size={10}/>}</label>
                                            <input 
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                value={String(value ?? '')}
                                                readOnly={isReadOnly}
                                                onChange={e => !isReadOnly && setEditingAsset((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                            />
                                        </div>
                                    );
                                })}
                             </div>
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <AppButton onClick={() => setEditingAsset(null)} variant="ghost">Avbryt</AppButton>
                            <AppButton onClick={() => handleSaveAsset(editingAsset)} variant="primary" className="gap-2"><Save size={16}/>Spara Asset</AppButton>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AssetListModal;
