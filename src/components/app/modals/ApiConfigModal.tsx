'use client';
import React, { useState, useEffect } from 'react';
import { KeyRound, Save, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ApiConfigModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: ()=>void }) => {
    const { toast } = useToast();

    const [assetPlusConfig, setAssetPlusConfig] = useState(ASSET_PLUS_CONFIG);
    const [ivionConfig, setIvionConfig] = useState({ apiUrl: '', apiKey: '' });
    const [senslincConfig, setSenslincConfig] = useState({ apiUrl: '', userKey: '' });
    const [fmAccessConfig, setFmAccessConfig] = useState({ apiUrl: '', tenantId: '', apiKey: '' });

    useEffect(() => {
        if (isOpen) {
            setAssetPlusConfig(ASSET_PLUS_CONFIG);
            // In a real app, you would fetch these configs
            setIvionConfig({ apiUrl: 'https://api.ivion.io/v1', apiKey: 'SECRET_IVION_KEY' });
            setSenslincConfig({ apiUrl: 'https://api.senslinc.com', userKey: 'SECRET_SENSLINC_KEY' });
            setFmAccessConfig({ apiUrl: 'https://api.fmaccess.com/v2', tenantId: 'TENANT_ID', apiKey: 'SECRET_FM_ACCESS_KEY' });
        }
    }, [isOpen]);

    const handleSave = () => {
        console.log("Simulating save of API configs:", { assetPlusConfig, ivionConfig, senslincConfig, fmAccessConfig });
        toast({
            title: "API-inställningar sparade",
            description: "Ändringarna har sparats (simulerat).",
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-3"><KeyRound className="text-amber-500" /> API-inställningar</h2>
                    <Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    <Tabs defaultValue="asset_plus">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="asset_plus">Asset+</TabsTrigger>
                            <TabsTrigger value="ivion">Ivion</TabsTrigger>
                            <TabsTrigger value="senslinc">Senslinc</TabsTrigger>
                            <TabsTrigger value="fm_access">FM Access</TabsTrigger>
                        </TabsList>
                        <TabsContent value="asset_plus" className="mt-6 space-y-4">
                            <h3 className="font-bold text-lg text-zinc-300">Asset+ API</h3>
                            <div>
                                <label className="text-xs text-zinc-500">API URL</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={assetPlusConfig.apiUrl} onChange={e => setAssetPlusConfig(p => ({...p, apiUrl: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">Token URL</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={assetPlusConfig.tokenUrl} onChange={e => setAssetPlusConfig(p => ({...p, tokenUrl: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">Subscription Key</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" type="password" value={assetPlusConfig.subscriptionKey} onChange={e => setAssetPlusConfig(p => ({...p, subscriptionKey: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">Client ID</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={assetPlusConfig.clientId} onChange={e => setAssetPlusConfig(p => ({...p, clientId: e.target.value}))} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-zinc-500">Användarnamn</label>
                                    <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" value={assetPlusConfig.username} onChange={e => setAssetPlusConfig(p => ({...p, username: e.target.value}))} />
                                </div>
                                <div>
                                    <label className="text-xs text-zinc-500">Lösenord</label>
                                    <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" type="password" value={assetPlusConfig.password} onChange={e => setAssetPlusConfig(p => ({...p, password: e.target.value}))} />
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="ivion" className="mt-6 space-y-4">
                             <h3 className="font-bold text-lg text-zinc-300">Ivion API</h3>
                             <div>
                                <label className="text-xs text-zinc-500">API URL</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={ivionConfig.apiUrl} onChange={e => setIvionConfig(p => ({...p, apiUrl: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">API-nyckel</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" type="password" value={ivionConfig.apiKey} onChange={e => setIvionConfig(p => ({...p, apiKey: e.target.value}))} />
                            </div>
                        </TabsContent>
                        <TabsContent value="senslinc" className="mt-6 space-y-4">
                            <h3 className="font-bold text-lg text-zinc-300">Senslinc API</h3>
                             <div>
                                <label className="text-xs text-zinc-500">API URL</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={senslincConfig.apiUrl} onChange={e => setSenslincConfig(p => ({...p, apiUrl: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">User Key</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" type="password" value={senslincConfig.userKey} onChange={e => setSenslincConfig(p => ({...p, userKey: e.target.value}))} />
                            </div>
                        </TabsContent>
                        <TabsContent value="fm_access" className="mt-6 space-y-4">
                             <h3 className="font-bold text-lg text-zinc-300">FM Access API</h3>
                             <div>
                                <label className="text-xs text-zinc-500">API URL</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.apiUrl} onChange={e => setFmAccessConfig(p => ({...p, apiUrl: e.target.value}))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-500">Tenant ID</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.tenantId} onChange={e => setFmAccessConfig(p => ({...p, tenantId: e.target.value}))} />
                            </div>
                             <div>
                                <label className="text-xs text-zinc-500">API-nyckel</label>
                                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" type="password" value={fmAccessConfig.apiKey} onChange={e => setFmAccessConfig(p => ({...p, apiKey: e.target.value}))} />
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/> Spara alla inställningar</Button>
                </div>
             </div>
        </div>
    );
};

export default ApiConfigModal;
