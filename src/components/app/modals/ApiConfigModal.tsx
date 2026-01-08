'use client';
import React, { useState, useEffect } from 'react';
import { KeyRound, Save, X as XIcon, Loader2, CheckCircle } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from '../common/ScrollArea';
import { testFmAccessConnection } from '@/services/fm-access-service';

const ApiConfigModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: ()=>void }) => {
    const { toast } = useToast();
    const [isTesting, setIsTesting] = useState(false);
    const [testSuccess, setTestSuccess] = useState(false);
    const [assetPlusConfig, setAssetPlusConfig] = useState(ASSET_PLUS_CONFIG);
    const [ivionConfig, setIvionConfig] = useState({ apiUrl: '', apiKey: '', username: '', password: '' });
    const [senslincConfig, setSenslincConfig] = useState({ apiUrl: '', userKey: '', username: '', password: '' });
    const [fmAccessConfig, setFmAccessConfig] = useState({ 
        tokenUrl: '',
        apiUrl: '',
        clientId: '', 
        username: '', 
        password: '',
        tenantId: '',
        versionId: ''
    });

    useEffect(() => {
        if (isOpen) {
            setTestSuccess(false);
            const savedFmAccessConfig = localStorage.getItem('fmAccessConfig');

            setAssetPlusConfig({
                tokenUrl: process.env.NEXT_PUBLIC_ASSETPLUS_TOKEN_URL || 'https://auth.bim.cloud/auth/realms/swg_demo/protocol/openid-connect/token',
                apiUrl: process.env.NEXT_PUBLIC_ASSETPLUS_API_URL || 'https://api-dev.assetplus.zone',
                clientId: process.env.NEXT_PUBLIC_ASSETPLUS_CLIENT_ID || 'AssetPlusRax',
                subscriptionKey: process.env.NEXT_PUBLIC_ASSETPLUS_SUBSCRIPTION_KEY || '29606346a81b4b2b939f5370594384a3',
                username: process.env.NEXT_PUBLIC_ASSETPLUS_USERNAME || 'pal.janson@swg.com',
                password: process.env.NEXT_PUBLIC_ASSETPLUS_PASSWORD || 'HuggeJ2050!'
            });
            setIvionConfig({ apiUrl: 'https://api.ivion.io/v1', apiKey: 'SECRET_IVION_KEY', username: 'ivion-user', password: 'ivion-password' });
            setSenslincConfig({ apiUrl: 'https://api.senslinc.com', userKey: 'SECRET_SENSLINC_KEY', username: 'senslinc-user', password: 'senslinc-password' });
            
            const defaultConfig = {
                tokenUrl: process.env.NEXT_PUBLIC_FMACCESS_TOKEN_URL || 'https://auth.bim.cloud/auth/realms/swg_demo/protocol/openid-connect/token',
                apiUrl: process.env.NEXT_PUBLIC_FMACCESS_API_URL || 'https://swg-demo.bim.cloud/api/v2',
                clientId: process.env.NEXT_PUBLIC_FMACCESS_CLIENT_ID || 'HDCAgent Basic',
                username: process.env.NEXT_PUBLIC_FMACCESS_USERNAME || 'paljanson@swg.com',
                password: process.env.NEXT_PUBLIC_FMACCESS_PASSWORD || 'Huggej2050!',
                tenantId: process.env.NEXT_PUBLIC_FMACCESS_TENANT_ID || '39',
                versionId: process.env.NEXT_PUBLIC_FMACCESS_VERSION_ID || '397'
            };

            if (savedFmAccessConfig) {
                 const parsed = JSON.parse(savedFmAccessConfig);
                 setFmAccessConfig({ ...defaultConfig, ...parsed });
            } else {
                 setFmAccessConfig(defaultConfig);
            }
        }
    }, [isOpen]);

    const handleSave = () => {
        console.log("Simulating save of API configs:", { assetPlusConfig, ivionConfig, senslincConfig, fmAccessConfig });
        // In a real app, you would securely save these. Here we use localStorage for demo purposes.
        localStorage.setItem('assetPlusConfig', JSON.stringify(assetPlusConfig));
        localStorage.setItem('fmAccessConfig', JSON.stringify(fmAccessConfig));

        toast({
            title: "API-inställningar sparade",
            description: "Ändringarna har sparats lokalt (simulerat).",
        });
        onClose();
    };

    const handleTestFmAccess = async () => {
        setIsTesting(true);
        setTestSuccess(false);
        try {
            // Pass the current config from the form to the test function
            const success = await testFmAccessConnection(fmAccessConfig);
            if (success) {
                setTestSuccess(true);
                toast({
                    title: "Anslutning lyckades!",
                    description: "En giltig token för FM Access hämtades och version kunde verifieras.",
                });
            } else {
                 throw new Error("Test failed silently.");
            }
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Anslutning misslyckades",
                description: error.message || "Kunde inte ansluta till FM Access.",
            });
        } finally {
            setIsTesting(false);
            setTimeout(() => setTestSuccess(false), 3000); // Reset button color after 3s
        }
    };


    if (!isOpen) return null;

    const renderCredentialsFields = (config: any, setConfig: any) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="text-xs text-zinc-500">Användarnamn</label>
                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" value={config.username} onChange={e => setConfig((p: any) => ({...p, username: e.target.value}))} />
            </div>
            <div>
                <label className="text-xs text-zinc-500">Lösenord</label>
                <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" type="password" value={config.password} onChange={e => setConfig((p: any) => ({...p, password: e.target.value}))} />
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh] md:max-h-[80vh]">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-3"><KeyRound className="text-amber-500" /> API-inställningar</h2>
                    <Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button>
                </div>
                <ScrollArea className="flex-1">
                    <div className="p-6">
                        <Tabs defaultValue="fm_access">
                            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto sm:h-10">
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
                                {renderCredentialsFields(assetPlusConfig, setAssetPlusConfig)}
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
                                {renderCredentialsFields(ivionConfig, setIvionConfig)}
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
                                {renderCredentialsFields(senslincConfig, setSenslincConfig)}
                            </TabsContent>
                            <TabsContent value="fm_access" className="mt-6 space-y-4">
                                <h3 className="font-bold text-lg text-zinc-300">FM Access API</h3>
                                <div>
                                    <label className="text-xs text-zinc-500">Token URL</label>
                                    <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.tokenUrl} onChange={e => setFmAccessConfig(p => ({...p, tokenUrl: e.target.value}))} />
                                </div>
                                <div>
                                    <label className="text-xs text-zinc-500">API URL (för dokument)</label>
                                    <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.apiUrl} onChange={e => setFmAccessConfig(p => ({...p, apiUrl: e.target.value}))} />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="md:col-span-1">
                                        <label className="text-xs text-zinc-500">Client ID</label>
                                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.clientId} onChange={e => setFmAccessConfig(p => ({...p, clientId: e.target.value}))} />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="text-xs text-zinc-500">Tenant ID (Domänkod)</label>
                                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.tenantId} onChange={e => setFmAccessConfig(p => ({...p, tenantId: e.target.value}))} />
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="text-xs text-zinc-500">Version ID</label>
                                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={fmAccessConfig.versionId} onChange={e => setFmAccessConfig(p => ({...p, versionId: e.target.value}))} />
                                    </div>
                                </div>
                                {renderCredentialsFields(fmAccessConfig, setFmAccessConfig)}
                                <div className="pt-4">
                                     <Button 
                                        onClick={handleTestFmAccess} 
                                        disabled={isTesting}
                                        className={`transition-colors ${testSuccess ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                    >
                                        {isTesting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Testar...
                                            </>
                                        ) : testSuccess ? (
                                            <>
                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                Anslutning OK!
                                            </>
                                        ) : (
                                            "Testa FM Access-anslutning"
                                        )}
                                    </Button>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/> Spara alla inställningar</Button>
                </div>
             </div>
        </div>
    );
};

export default ApiConfigModal;
