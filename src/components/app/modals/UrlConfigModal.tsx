'use client';
import React, { useState, useEffect } from 'react';
import { Box, Zap, KeyRound, Loader2, X as XIcon, LayoutDashboard, ExternalLink, Smartphone, Globe } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { CESIUM_TOKEN } from '@/lib/constants';


const UrlConfigModal = ({ isOpen, onClose, configs, onSave }: { isOpen: boolean, onClose: ()=>void, configs: Record<string, any>, onSave: (configs: Record<string,any>)=>void }) => {
    const [localConfigs, setLocalConfigs] = useState(configs);
    const [tab, setTab] = useState('apps');
    const [selectedApp, setSelectedApp] = useState(Object.keys(configs)[0]);
    const [assetPlusTestStatus, setAssetPlusTestStatus] = useState<'idle' | 'testing' | 'success' | 'fail'>('idle');
    const [iotTestStatus, setIotTestStatus] = useState<'idle' | 'testing' | 'success' | 'fail'>('idle');

    useEffect(() => { if (configs) setLocalConfigs(configs); }, [configs]);

    const handleAssetPlusTest = async () => {
        setAssetPlusTestStatus('testing');
        try {
            const config = localConfigs.asset_plus;
            if (!config.url || !config.authUrl || !config.clientId || !config.username || !config.password) {
                throw new Error("Asset+ configuration is incomplete.");
            }

            const tokenParams = new URLSearchParams();
            tokenParams.append('grant_type', 'password');
            tokenParams.append('client_id', config.clientId);
            tokenParams.append('username', config.username);
            tokenParams.append('password', config.password);

            const tokenResponse = await fetch(config.authUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: tokenParams
            });

            if (!tokenResponse.ok) throw new Error(`Authentication failed: ${tokenResponse.status}`);
            setAssetPlusTestStatus('success');

        } catch (e) {
            setAssetPlusTestStatus('fail');
        } finally {
            setTimeout(() => setAssetPlusTestStatus('idle'), 3000);
        }
    };
    
    const handleIotTest = async () => {
        setIotTestStatus('testing');
        try {
            const config = localConfigs.iot;
            if (!config.authUrl || !config.email || !config.password) {
                throw new Error("IoT+ configuration is incomplete.");
            }
            
            const response = await fetch(config.authUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: config.email, password: config.password })
            });

            if (!response.ok) {
                 throw new Error(`Authentication failed: ${response.status}`);
            }

            const data = await response.json();
            if (data.token) {
                 setIotTestStatus('success');
            } else {
                throw new Error('Token not found in response');
            }

        } catch(e) {
            setIotTestStatus('fail');
        } finally {
            setTimeout(() => setIotTestStatus('idle'), 3000);
        }
    }

    const handleChange = (appId: string, field: string, value: string) => {
        setLocalConfigs(prev => ({ ...prev, [appId]: { ...prev[appId], [field]: value } }));
    };

    if (!isOpen || !localConfigs) return null;

    const currentAppConfig = localConfigs[selectedApp];
    const getTestButtonStatus = (status: 'idle' | 'testing' | 'success' | 'fail') => {
        switch (status) {
            case 'testing': return { text: 'Testar...', variant: 'default', disabled: true, icon: <Loader2 size={12} className="animate-spin" /> };
            case 'success': return { text: 'Anslutning OK', variant: 'primary', disabled: true, icon: <KeyRound size={12} /> };
            case 'fail': return { text: 'Misslyckades', variant: 'destructive', disabled: false, icon: <KeyRound size={12} /> };
            default: return { text: 'Testa Token', variant: 'default', disabled: false, icon: <KeyRound size={12} /> };
        }
    };

    const assetPlusStatus = getTestButtonStatus(assetPlusTestStatus);
    const iotStatus = getTestButtonStatus(iotTestStatus);


    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh] text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center"><h2 className="text-xl font-bold">Applikationsinställningar</h2><Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button></div>
                <div className="flex border-b border-zinc-800">
                    <button onClick={() => setTab('apps')} className={`px-6 py-3 text-sm font-medium ${tab === 'apps' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Appar</button>
                    <button onClick={() => setTab('map')} className={`px-6 py-3 text-sm font-medium ${tab === 'map' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Kartor</button>
                    <button onClick={() => setTab('api')} className={`px-6 py-3 text-sm font-medium ${tab === 'api' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>API</button>
                </div>
                
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                    {tab === 'apps' ? (
                        <>
                            <div className="w-full md:w-64 max-h-48 md:max-h-full border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/50 p-2 overflow-y-auto flex-shrink-0">
                                {Object.entries(localConfigs).map(([key, config]) => {
                                    const Icon = config.icon || Box;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => setSelectedApp(key)}
                                            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors mb-1 ${selectedApp === key ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                                        >
                                            <Icon size={16} />
                                            {config.label || key}
                                        </button>
                                    );
                                })}
                            </div>

                            <ScrollArea className="flex-1 p-4 md:p-8 bg-zinc-900">
                                <div className="max-w-xl mx-auto space-y-8">
                                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-800">
                                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                            {currentAppConfig.icon ? <currentAppConfig.icon size={24} /> : <Box size={24}/>}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{currentAppConfig.label || 'Unknown App'}</h3>
                                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Konfiguration</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Visningsnamn (Label)</label>
                                            <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.label || ''} onChange={e => handleChange(selectedApp, 'label', e.target.value)} />
                                        </div>

                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">URL / Endpoint</label>
                                            <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.url || ''} onChange={e => handleChange(selectedApp, 'url', e.target.value)} placeholder="https://..." />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Användarnamn</label>
                                                <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.username || currentAppConfig.email || ''} onChange={e => handleChange(selectedApp, currentAppConfig.email ? 'email' : 'username', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Lösenord</label>
                                                <input type="password" className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.password || ''} onChange={e => handleChange(selectedApp, 'password', e.target.value)} />
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-zinc-800">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-2 block">Öppningsläge</label>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'internal')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'internal' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <LayoutDashboard size={16} /> Internt
                                                </button>
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'external')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'external' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <ExternalLink size={16} /> Extern Flik
                                                </button>
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'mobile')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'mobile' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <Smartphone size={16} /> Mobilapp
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </ScrollArea>
                        </>
                    ) : tab === 'api' ? (
                        <ScrollArea className="flex-1 p-6 space-y-6 bg-zinc-900">
                            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-blue-400 flex items-center gap-2"><Box size={16} /> Asset+ API Configuration</h3>
                                    <Button onClick={handleAssetPlusTest} variant={assetPlusStatus.variant as any} className="h-8 text-[10px] gap-2" disabled={assetPlusStatus.disabled}>
                                        {assetPlusStatus.icon} {assetPlusStatus.text}
                                    </Button>
                                </div>
                                <div className="space-y-4">
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Auth URL</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.authUrl || ''} onChange={e => handleChange('asset_plus', 'authUrl', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">API URL</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.url || ''} onChange={e => handleChange('asset_plus', 'url', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Client ID</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.clientId || ''} onChange={e => handleChange('asset_plus', 'clientId', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Subscription Key</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.subscriptionKey || ''} onChange={e => handleChange('asset_plus', 'subscriptionKey', e.target.value)} /></div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Username</label>
                                            <input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.username || ''} onChange={e => handleChange('asset_plus', 'username', e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Password</label>
                                            <input type="password" className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.password || ''} onChange={e => handleChange('asset_plus', 'password', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                           <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-yellow-400 flex items-center gap-2"><Zap size={16} /> IoT+ API Configuration</h3>
                                    <Button onClick={handleIotTest} variant={iotStatus.variant as any} className="h-8 text-[10px] gap-2" disabled={iotStatus.disabled}>
                                        {iotStatus.icon} {iotStatus.text}
                                    </Button>
                                </div>
                                <div className="space-y-4">
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Auth URL</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-yellow-500 outline-none" value={localConfigs.iot?.authUrl || ''} onChange={e => handleChange('iot', 'authUrl', e.target.value)} /></div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Email</label>
                                            <input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-yellow-500 outline-none" value={localConfigs.iot?.email || ''} onChange={e => handleChange('iot', 'email', e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Password</label>
                                            <input type="password" className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-yellow-500 outline-none" value={localConfigs.iot?.password || ''} onChange={e => handleChange('iot', 'password', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>
                    ) : (
                        <ScrollArea className="flex-1 p-6 space-y-6 overflow-y-auto">
                             <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2"><Globe size={16} /> Cesium Configuration</h3>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ion Access Token</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm" value={CESIUM_TOKEN} readOnly /></div>
                            </div>
                        </ScrollArea>
                    )}
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3"><Button onClick={onClose} variant="ghost">Avbryt</Button><Button onClick={() => { onSave(localConfigs); onClose(); }} variant="primary">Spara Ändringar</Button></div>
             </div>
        </div>
    );
};

export default UrlConfigModal;
