'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DoorClosed, X as XIcon, Loader2, Save, Pencil, Lock, Search, ArrowDown, ArrowUp } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';

const RoomListModal = ({ isOpen, onClose, facility, appConfigs }: {isOpen:boolean, onClose:()=>void, facility:any, appConfigs: any}) => {
    const [allRooms, setAllRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingRoom, setEditingRoom] = useState<any>(null);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState<{key: string, dir: 'asc' | 'desc'}>({key: 'designation', dir: 'asc'});

    const fetchRooms = useCallback(async () => {
        if (!facility?.fmGuid) return;
        setLoading(true);
        setError(null);
        try {
            const config = appConfigs.asset_plus;
            const tokenParams = new URLSearchParams();
            tokenParams.append('grant_type', 'password');
            tokenParams.append('client_id', config.clientId);
            tokenParams.append('username', config.username);
            tokenParams.append('password', config.password);

            const tokenResponse = await fetch(config.authUrl, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: tokenParams });
            if (!tokenResponse.ok) throw new Error("Authentication failed.");
            const tokenData = await tokenResponse.json();

            const payload = { 
                outputType: "raw", 
                apiKey: config.subscriptionKey, 
                filter: [
                    ["buildingFmGuid", "=", facility.fmGuid],
                    "and",
                    ["objectType", "=", 3]
                ] 
            };
            const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json', 'Ocp-Apim-Subscription-Key': config.subscriptionKey },
                body: JSON.stringify(payload)
            });
            if (!dataResponse.ok) throw new Error("Failed to fetch rooms.");
            const result = await dataResponse.json();
            setAllRooms(result.data || []);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [facility, appConfigs]);

    useEffect(() => {
        if (isOpen) {
            fetchRooms();
        }
    }, [isOpen, fetchRooms]);

    const handleSaveRoom = (updatedRoom: any) => {
        // Mock save for now
        setAllRooms(prev => prev.map(a => a.fmGuid === updatedRoom.fmGuid ? updatedRoom : a));
        setEditingRoom(null);
    };

    const handleSort = (key: string) => {
        if (sort.key === key) {
            setSort({ key, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
        } else {
            setSort({ key, dir: 'asc' });
        }
    };

    const sortedAndFilteredRooms = useMemo(() => {
        return allRooms
            .filter(room => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                return (room.commonName || '').toLowerCase().includes(lowerFilter) ||
                       (room.designation || '').toLowerCase().includes(lowerFilter) ||
                       (room.levelDesignation || '').toLowerCase().includes(lowerFilter);
            })
            .sort((a, b) => {
                const valA = a[sort.key] || '';
                const valB = b[sort.key] || '';
                if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
                if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
    }, [allRooms, filter, sort]);
    
    const SortableHeader = ({ tKey, label }: { tKey: string; label: string }) => (
        <th className="p-3 font-semibold text-zinc-400 cursor-pointer" onClick={() => handleSort(tKey)}>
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
                        <h2 className="text-lg font-bold flex items-center gap-3"><DoorClosed size={18} className="text-orange-500"/>Utrymmen för {facility?.name}</h2>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input 
                                    className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-56 outline-none focus:border-orange-500"
                                    placeholder="Filtrera utrymmen..."
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                />
                            </div>
                             <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar utrymmen...</div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                    ) : (
                        <ScrollArea className="h-full">
                            <table className="w-full text-left text-sm">
                                <thead className="sticky top-0 bg-zinc-950/80 backdrop-blur-sm">
                                    <tr className="border-b border-zinc-800">
                                        <SortableHeader tKey="designation" label="Designation" />
                                        <SortableHeader tKey="commonName" label="Common Name" />
                                        <SortableHeader tKey="levelDesignation" label="Våning" />
                                        <SortableHeader tKey="NTA" label="Area (NTA)" />
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {sortedAndFilteredRooms.map(room => (
                                        <tr key={room.fmGuid} className="hover:bg-zinc-800/50">
                                            <td className="p-3 font-mono text-xs text-zinc-400">{room.designation}</td>
                                            <td className="p-3 font-medium">{room.commonName || '-'}</td>
                                            <td className="p-3 text-zinc-500">{room.levelDesignation || '-'}</td>
                                            <td className="p-3 font-mono text-xs">{room.NTA || room.area || '-'} m²</td>
                                            <td className="p-3 text-right">
                                                <Button variant="ghost" className="text-xs h-7" onClick={() => setEditingRoom(room)}>Redigera</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {sortedAndFilteredRooms.length === 0 && (
                                <div className="text-center p-12 text-zinc-500">Inga utrymmen hittades.</div>
                            )}
                        </ScrollArea>
                    )}
                    </div>
                </div>
            </div>
            {editingRoom && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-orange-500"/>Redigera Utrymme</h2>
                            <Button onClick={() => setEditingRoom(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(editingRoom).map(([key, value]) => {
                                    const isReadOnly = key === 'fmGuid' || key === 'objectType' || key.toLowerCase().includes('guid');
                                    return (
                                        <div key={key}>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">{key} {isReadOnly && <Lock size={10}/>}</label>
                                            <input 
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-orange-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                value={value as string || ''}
                                                readOnly={isReadOnly}
                                                onChange={e => !isReadOnly && setEditingRoom((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                            />
                                        </div>
                                    );
                                })}
                             </div>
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

export default RoomListModal;
