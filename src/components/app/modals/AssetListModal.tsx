'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Package, X as XIcon, Loader2, Save, Pencil, Lock, Search, ArrowDown, ArrowUp, Eye } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { updateAssetPlus, fetchAssetPlusData } from '@/services/asset-plus-service';
import { useToast } from '@/hooks/use-toast';

const AssetListModal = ({ isOpen, onClose, facility, onSelectAsset }: {
    isOpen:boolean, 
    onClose:()=>void, 
    facility:any,
    onSelectAsset: (fmGuid: string) => void
}) => {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [editingAsset, setEditingAsset] = useState<any>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{key: string, dir: 'asc' | 'desc'}>({key: 'commonName', dir: 'asc'});
    const { toast } = useToast();

    useEffect(() => {
        const fetchAssets = async () => {
            if (isOpen && facility) {
                setLoading(true);
                try {
                    const facilityAssets = await fetchAssetPlusData([
                        ["buildingFmGuid", "=", facility.fmGuid], "or", 
                        ["levelFmGuid", "=", facility.fmGuid]
                    ]);
                    
                    const filteredAssets = facilityAssets
                        .filter(item => item.category !== "Space" && item.category !== "Building Storey" && item.category !== "Building");
                        
                    setAssets(filteredAssets);
                } catch (e: any) {
                     toast({ variant: "destructive", title: "Could not load assets", description: e.message || "An error occurred while fetching assets." });
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchAssets();
    }, [isOpen, facility, toast]);

    const handleSaveAsset = async (updatedAsset: any) => {
        const assetToSave: any = {
            fmGuid: updatedAsset.fmGuid,
        };
    
        // Only include non-readonly fields in the payload
        Object.keys(updatedAsset).forEach(key => {
            const value = updatedAsset[key];
            const isComplexProperty = typeof value === 'object' && value !== null && 'name' in value;

            if (isComplexProperty) {
                 if (!value.readOnly) {
                    assetToSave[key] = value;
                }
            } else {
                // For simple properties, infer read-only status by key name convention
                const isSimpleReadOnly = key.toLowerCase().includes('guid') || ['id', 'objecttype', 'children', 'type', 'image', 'coordinates'].includes(key.toLowerCase());
                 if (!isSimpleReadOnly) {
                    assetToSave[key] = value;
                }
            }
        });

        try {
            await updateAssetPlus(assetToSave);
            toast({ title: "Asset Saved", description: `${assetToSave.commonName || 'Asset'} has been updated.` });
            const updatedAssets = assets.map(a => a.fmGuid === updatedAsset.fmGuid ? updatedAsset : a);
            setAssets(updatedAssets);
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
    
    const getPropertyValue = (asset: any, propName: string) => {
        return asset[propName] ?? '-';
    };

    const sortedAndFilteredAssets = useMemo(() => {
        return assets
            .filter(asset => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                const commonName = String(getPropertyValue(asset, 'commonName')).toLowerCase();
                const designation = String(getPropertyValue(asset, 'designation')).toLowerCase();
                const category = String(getPropertyValue(asset, 'categoryName')).toLowerCase();
                return commonName.includes(lowerFilter) || designation.includes(lowerFilter) || category.includes(lowerFilter);
            })
            .sort((a, b) => {
                const valA = getPropertyValue(a, sort.key) || '';
                const valB = getPropertyValue(b, sort.key) || '';
                if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
                if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
    }, [assets, filter, sort]);
    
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
                    <div className="p-4 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-2">
                        <h2 className="text-lg font-bold flex items-center gap-3"><Package size={18} className="text-blue-500"/>Assets for {facility?.name}</h2>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input 
                                    className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-56 outline-none focus:border-blue-500"
                                    placeholder="Filter assets..."
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                />
                            </div>
                             <AppButton onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></AppButton>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Loading assets...</div>
                    ) : (
                        <table className="w-full text-left text-sm table-auto">
                            <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm">
                                <tr className="border-b border-zinc-800">
                                    <th className="p-3 w-12"></th>
                                    <SortableHeader tKey="commonName" label="Common Name" className="w-1/3" />
                                    <SortableHeader tKey="designation" label="Designation" className="w-1/3" />
                                    <SortableHeader tKey="categoryName" label="Kategori" className="w-1/3" />
                                    <th className="p-3 w-[100px]"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800">
                                {sortedAndFilteredAssets.map(asset => (
                                    <tr key={asset.fmGuid} className="hover:bg-zinc-800/50">
                                        <td className="p-3 text-center">
                                            <AppButton variant="ghost" className="h-7 w-7 p-0" title="Select in 3D Viewer" onClick={() => onSelectAsset(asset.fmGuid)}>
                                                <Eye size={14} />
                                            </AppButton>
                                        </td>
                                        <td className="p-3 font-medium truncate">{getPropertyValue(asset, 'commonName')}</td>
                                        <td className="p-3 font-mono text-xs text-zinc-400 truncate">{getPropertyValue(asset, 'designation')}</td>
                                        <td className="p-3 text-zinc-500 truncate">{getPropertyValue(asset, 'categoryName')}</td>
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
                                    if (typeof value === 'object' && value !== null && 'name' in value) return null; // Handled by ObjectPropertyEditor
                                    if (typeof value === 'object') return null; // Don't show other complex objects
                                    
                                    const isReadOnly = key.toLowerCase().includes('guid') || ['id', 'objecttype', 'children', 'type', 'image', 'coordinates'].includes(key.toLowerCase());
                                    
                                    return (
                                        <div key={key}>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">{key} {isReadOnly && <Lock size={10}/>}</label>
                                            <input 
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                value={String(value ?? '')}
                                                readOnly={isReadOnly}
                                                disabled={isReadOnly}
                                                onChange={e => !isReadOnly && setEditingAsset((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                            />
                                        </div>
                                    );
                                })}
                             </div>
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <Button onClick={() => setEditingAsset(null)} variant="ghost">Avbryt</Button>
                            <Button onClick={() => handleSaveAsset(editingAsset)} variant="primary" className="gap-2"><Save size={16}/> Spara asset</Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AssetListModal;
