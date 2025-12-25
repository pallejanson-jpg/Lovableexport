'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { Package, X as XIcon, Loader2, Save, Pencil, Lock } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';

const AssetListModal = ({ isOpen, onClose, facility, appConfigs }: {isOpen:boolean, onClose:()=>void, facility:any, appConfigs: any}) => {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingAsset, setEditingAsset] = useState<any>(null);

    const fetchAssets = useCallback(async () => {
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

            const payload = { outputType: "raw", apiKey: config.subscriptionKey, filter: [["buildingFmGuid", "=", facility.fmGuid]] };
            const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json', 'Ocp-Apim-Subscription-Key': config.subscriptionKey },
                body: JSON.stringify(payload)
            });
            if (!dataResponse.ok) throw new Error("Failed to fetch assets.");
            const result = await dataResponse.json();
            setAssets(result.data || []);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [facility, appConfigs]);

    useEffect(() => {
        if (isOpen) {
            fetchAssets();
        }
    }, [isOpen, fetchAssets]);

    const handleSaveAsset = (updatedAsset: any) => {
        // Mock save for now
        setAssets(prev => prev.map(a => a.fmGuid === updatedAsset.fmGuid ? updatedAsset : a));
        setEditingAsset(null);
        // Here you would add the API call to actually save the data back to Asset+
    };

    return (
        <>
            <div className={`fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                        <h2 className="text-xl font-bold flex items-center gap-3"><Package size={18} className="text-blue-500"/>Assets för {facility?.name}</h2>
                        <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar assets...</div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                    ) : (
                        <ScrollArea className="h-full">
                            <table className="w-full text-left text-sm">
                                <thead className="sticky top-0 bg-zinc-950/80 backdrop-blur-sm">
                                    <tr className="border-b border-zinc-800">
                                        <th className="p-3 font-semibold text-zinc-400">Designation</th>
                                        <th className="p-3 font-semibold text-zinc-400">Common Name</th>
                                        <th className="p-3 font-semibold text-zinc-400">Type</th>
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {assets.map(asset => (
                                        <tr key={asset.fmGuid} className="hover:bg-zinc-800/50">
                                            <td className="p-3 font-mono text-xs">{asset.designation}</td>
                                            <td className="p-3">{asset.commonName}</td>
                                            <td className="p-3 text-zinc-500">{asset.ObjectTypeValue}</td>
                                            <td className="p-3 text-right">
                                                <Button variant="ghost" onClick={() => setEditingAsset(asset)}>Redigera</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ScrollArea>
                    )}
                    </div>
                </div>
            </div>
            {editingAsset && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-xl font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera Asset</h2>
                            <Button onClick={() => setEditingAsset(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(editingAsset).map(([key, value]) => {
                                    // Mock read-only check. In a real app, this would come from API metadata.
                                    const isReadOnly = key === 'fmGuid' || key === 'objectType';
                                    return (
                                        <div key={key}>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">{key} {isReadOnly && <Lock size={10}/>}</label>
                                            <input 
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                value={value as string || ''}
                                                readOnly={isReadOnly}
                                                onChange={e => !isReadOnly && setEditingAsset((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                            />
                                        </div>
                                    );
                                })}
                             </div>
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <Button onClick={() => setEditingAsset(null)} variant="ghost">Avbryt</Button>
                            <Button onClick={() => handleSaveAsset(editingAsset)} variant="primary" className="gap-2"><Save size={16}/>Spara Asset</Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AssetListModal;
