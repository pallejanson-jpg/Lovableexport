'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { DoorClosed, X as XIcon, Loader2, Save, Pencil, Lock, Search, ArrowDown, ArrowUp, View } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { useToast } from '@/hooks/use-toast';
import { fetchAssetPlusData, updateAssetPlus } from '@/services/asset-plus-service';

const SpaceListModal = ({ isOpen, onClose, facility, apiConfig }: {isOpen:boolean, onClose:()=>void, facility:any, apiConfig: any}) => {
    const [allRooms, setAllRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingRoom, setEditingRoom] = useState<any>(null);
    const [viewingRoom, setViewingRoom] = useState<any>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{key: string, dir: 'asc' | 'desc'}>({key: 'designation', dir: 'asc'});
    const { toast } = useToast();

    useEffect(() => {
        const fetchSpaces = async () => {
            if (isOpen && facility?.fmGuid) {
                if (!apiConfig) {
                    setError('API configuration is missing.');
                    setLoading(false);
                    return;
                }
                setLoading(true);
                setError(null);
                try {
                    const filter = [["buildingFmGuid", "=", facility.fmGuid], "and", ["objectType", "=", 3]];
                    const facilityRooms = await fetchAssetPlusData(filter, apiConfig);
                    setAllRooms(facilityRooms);
                } catch (e: any) {
                    setError('Failed to load spaces.');
                    toast({
                        variant: "destructive",
                        title: "Could not load spaces",
                        description: e.message || 'Unknown error fetching spaces',
                    });
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchSpaces();
    }, [isOpen, facility, toast, apiConfig]);

    const handleSaveRoom = async (updatedRoom: any) => {
        if (!apiConfig) {
             toast({ variant: "destructive", title: "Save Failed", description: "API Config missing" });
             return;
        }
        try {
            await updateAssetPlus(updatedRoom, apiConfig);
            setAllRooms(prev => prev.map(a => a.fmGuid === updatedRoom.fmGuid ? updatedRoom : a));
            setEditingRoom(null);
            setViewingRoom(null);
            toast({ title: "Room Saved", description: `${updatedRoom.commonName || 'Room'} has been updated.` });
        } catch (e: any) {
             toast({ variant: "destructive", title: "Save Failed", description: e.message });
        }
    };

    const handleSort = (key: string) => {
        if (sort.key === key) {
            setSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
        } else {
            setSort({ key, dir: 'asc' });
        }
    };
    
    const getPropertyValue = (obj: any, propName: string) => {
        return obj[propName] ?? '-';
    };

    const sortedAndFilteredRooms = useMemo(() => {
        return allRooms
            .filter(room => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                // Check all properties for a match
                return Object.values(room).some(value => 
                    String(value).toLowerCase().includes(lowerFilter)
                );
            })
            .sort((a, b) => {
                const valA = getPropertyValue(a, sort.key) || '';
                const valB = getPropertyValue(b, sort.key) || '';
                if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
                if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
    }, [allRooms, filter, sort]);
    
    const SortableHeader = ({ tKey, label, className = '' }: { tKey: string; label: string, className?: string }) => (
        <th className={`p-3 font-semibold text-zinc-400 cursor-pointer text-left ${className}`} onClick={() => handleSort(tKey)}>
            <div className="flex items-center gap-2">
                {label}
                {sort.key === tKey && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
            </div>
        </th>
    );

    const closeAllModals = () => {
        setEditingRoom(null);
        setViewingRoom(null);
        onClose();
    };

    const openViewer = (room: any) => {
        setViewingRoom(room);
    };

    const openEditorFromViewer = () => {
        setEditingRoom(viewingRoom);
        setViewingRoom(null);
    };


    const renderProperties = (obj: any, isEditing: boolean) => {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(obj).sort(([keyA], [keyB]) => keyA.localeCompare(keyB)).map(([key, value]) => {
                    const isReadOnly = key.toLowerCase().includes('guid') || ['id', 'objectType', 'children', 'type'].includes(key);
                    if (typeof value === 'object' && value !== null) return null;

                    return (
                        <div key={key}>
                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">
                                {key}
                                {(isReadOnly || !isEditing) && <Lock size={10} />}
                            </label>
                            <input
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-orange-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                value={String(value ?? '')}
                                readOnly={isReadOnly || !isEditing}
                                onChange={e => {
                                    if (isEditing && !isReadOnly) {
                                        setEditingRoom((prev: any) => ({ ...prev, [key]: e.target.value }));
                                    }
                                }}
                            />
                        </div>
                    );
                })}
            </div>
        );
    };


    return (
        <>
            <div className={`fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-5xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                    <div className="p-4 border-b border-zinc-800 flex flex-col sm:flex-row justify-between items-center shrink-0 gap-2">
                        <h2 className="text-lg font-bold flex items-center gap-3"><DoorClosed size={18} className="text-orange-500"/>Utrymmen för {facility?.name}</h2>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input 
                                    className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-56 outline-none focus:border-orange-500"
                                    placeholder="Filtrera utrymmen..."
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                />
                            </div>
                             <Button onClick={closeAllModals} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar utrymmen...</div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm table-auto min-w-[600px]">
                                <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm z-10">
                                    <tr className="border-b border-zinc-800">
                                        <SortableHeader tKey="designation" label="Designation"/>
                                        <SortableHeader tKey="commonName" label="Common Name"/>
                                        <SortableHeader tKey="levelDesignation" label="Våning"/>
                                        <SortableHeader tKey="NTA" label="Area (NTA)"/>
                                        <th className="p-3 w-[100px] text-right">Åtgärd</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedAndFilteredRooms.map(room => (
                                        <tr key={room.fmGuid} className="hover:bg-zinc-800/50">
                                            <td className="p-3 font-mono text-xs text-zinc-400 truncate">{getPropertyValue(room, 'designation')}</td>
                                            <td className="p-3 font-medium text-white truncate">{getPropertyValue(room, 'commonName')}</td>
                                            <td className="p-3 text-zinc-500 truncate">{getPropertyValue(room, 'levelDesignation')}</td>
                                            <td className="p-3 font-mono text-xs truncate">{getPropertyValue(room, 'NTA')} m²</td>
                                            <td className="p-3 text-right">
                                                <Button variant="ghost" className="h-7 w-7 p-0" onClick={() => openViewer(room)}><View size={16}/></Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                     { !loading && sortedAndFilteredRooms.length === 0 && (
                            <div className="text-center p-12 text-zinc-500">Inga utrymmen hittades för filtret.</div>
                        )}
                    </div>
                     <div className="p-2 border-t border-zinc-800 flex justify-end">
                        <Button onClick={closeAllModals} variant="ghost">Stäng</Button>
                    </div>
                </div>
            </div>

            {/* Property Viewer Modal */}
            {viewingRoom && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-3xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-lg font-bold flex items-center gap-3"><View size={18} className="text-orange-500"/>Egenskaper för {getPropertyValue(viewingRoom, 'commonName')}</h2>
                            <Button onClick={() => setViewingRoom(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            {renderProperties(viewingRoom, false)}
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <Button onClick={() => setViewingRoom(null)} variant="ghost">Stäng</Button>
                            <Button onClick={openEditorFromViewer} variant="primary" className="gap-2"><Pencil size={16}/>Redigera Utrymme</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Property Editor Modal */}
            {editingRoom && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-3xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-orange-500"/>Redigera Utrymme</h2>
                            <Button onClick={() => setEditingRoom(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            {renderProperties(editingRoom, true)}
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <Button onClick={() => setEditingRoom(null)} variant="ghost">Avbryt</Button>
                            <Button onClick={() => handleSaveRoom(editingRoom)} variant="primary" className="gap-2"><Save size={16}/>Spara Utrymme</Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SpaceListModal;
