'use client';
import React, { useState, useEffect } from 'react';
import { Box, Zap, KeyRound, Loader2, X as XIcon, LayoutDashboard, ExternalLink, Smartphone, Globe, Tag, Eye, EyeOff } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { CESIUM_TOKEN } from '@/lib/constants';
// Temporarily removing LabelManager to fix circular dependency
// import LabelManager from '../views/LabelManager';


const UrlConfigModal = ({ isOpen, onClose, configs, onSave }: { isOpen: boolean, onClose: ()=>void, configs: Record<string, any>, onSave: (configs: Record<string,any>)=>void }) => {
    const [localConfigs, setLocalConfigs] = useState(configs);
    const [tab, setTab] = useState('apps');
    const [selectedApp, setSelectedApp] = useState(Object.keys(configs.applications)[0]);
    const [selectedApi, setSelectedApi] = useState(Object.keys(configs.apis)[0]);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => { if (configs) setLocalConfigs(JSON.parse(JSON.stringify(configs))); }, [configs]);

    const handleAppChange = (appId: string, field: string, value: string) => {
        setLocalConfigs((prev:any) => ({ 
            ...prev, 
            applications: {
                ...prev.applications,
                [appId]: { ...prev.applications[appId], [field]: value } 
            }
        }));
    };
    
    const handleApiChange = (apiId: string, field: string, value: string) => {
        setLocalConfigs((prev:any) => ({ 
            ...prev,
            apis: {
                ...prev.apis,
                [apiId]: { ...prev.apis[apiId], [field]: value }
            }
        }));
    }

    if (!isOpen || !localConfigs) return null;

    const currentAppConfig = localConfigs.applications[selectedApp];
    const currentApiConfig = localConfigs.apis[selectedApi];

    const renderTabContent = () => {
        switch (tab) {
            case 'apps':
                return (
                    <>
                        <div className="w-full md:w-64 max-h-48 md:max-h-full border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/50 p-2 overflow-y-auto flex-shrink-0">
                            {Object.entries(localConfigs.applications).map(([key, config]: [string, any]) => {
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
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.label || ''} onChange={e => handleAppChange(selectedApp, 'label', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">URL</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.url || ''} onChange={e => handleAppChange(selectedApp, 'url', e.target.value)} placeholder="https://..." />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Användarnamn</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.username || ''} onChange={e => handleAppChange(selectedApp, 'username', e.target.value)} />
                                    </div>
                                     <div className="relative">
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Lösenord</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors pr-10" type={showPassword ? 'text' : 'password'} value={currentAppConfig.password || ''} onChange={e => handleAppChange(selectedApp, 'password', e.target.value)} />
                                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-7 text-zinc-500 hover:text-white">
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    <div className="pt-4 border-t border-zinc-800">
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-2 block">Öppningsläge</label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <button 
                                                onClick={() => handleAppChange(selectedApp, 'openMode', 'internal')}
                                                className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'internal' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                            >
                                                <LayoutDashboard size={16} /> Internt
                                            </button>
                                            <button 
                                                onClick={() => handleAppChange(selectedApp, 'openMode', 'external')}
                                                className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'external' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                            >
                                                <ExternalLink size={16} /> Extern Flik
                                            </button>
                                            <button 
                                                onClick={() => handleAppChange(selectedApp, 'openMode', 'mobile')}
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
                );
            case 'labels':
                // return <LabelManager />;
                return <div className="p-6 text-zinc-500">Label manager coming soon.</div>;
            case 'map':
                return (
                    <ScrollArea className="flex-1 p-6 space-y-6 overflow-y-auto">
                         <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                            <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2"><Globe size={16} /> Cesium Configuration</h3>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ion Access Token</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm" value={CESIUM_TOKEN} readOnly /></div>
                        </div>
                    </ScrollArea>
                );
            case 'api':
                 return (
                    <>
                        <div className="w-full md:w-64 max-h-48 md:max-h-full border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/50 p-2 overflow-y-auto flex-shrink-0">
                            {Object.entries(localConfigs.apis).map(([key, config]: [string, any]) => {
                                const Icon = config.icon || KeyRound;
                                return (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedApi(key)}
                                        className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors mb-1 ${selectedApi === key ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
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
                                        {currentApiConfig.icon ? <currentApiConfig.icon size={24} /> : <KeyRound size={24}/>}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold">{currentApiConfig.label || 'Unknown API'}</h3>
                                        <p className="text-xs text-zinc-500 uppercase tracking-wider">API Konfiguration</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                     <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">API URL</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentApiConfig.apiUrl || ''} onChange={e => handleApiChange(selectedApi, 'apiUrl', e.target.value)} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Token URL</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentApiConfig.tokenUrl || ''} onChange={e => handleApiChange(selectedApi, 'tokenUrl', e.target.value)} />
                                    </div>
                                     <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Client ID</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentApiConfig.clientId || ''} onChange={e => handleApiChange(selectedApi, 'clientId', e.target.value)} />
                                    </div>
                                     <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Användarnamn</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentApiConfig.username || ''} onChange={e => handleApiChange(selectedApi, 'username', e.target.value)} />
                                    </div>
                                     <div className="relative">
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Lösenord</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors pr-10" type={showPassword ? 'text' : 'password'} value={currentApiConfig.password || ''} onChange={e => handleApiChange(selectedApi, 'password', e.target.value)} />
                                        <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-7 text-zinc-500 hover:text-white">
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                     <div>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Subscription Key</label>
                                        <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentApiConfig.subscriptionKey || ''} onChange={e => handleApiChange(selectedApi, 'subscriptionKey', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </ScrollArea>
                    </>
                );
            default:
                return null;
        }
    };


    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh] text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center"><h2 className="text-xl font-bold">Applikationsinställningar</h2><Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button></div>
                <div className="flex border-b border-zinc-800">
                    <button onClick={() => setTab('apps')} className={`px-6 py-3 text-sm font-medium ${tab === 'apps' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Appar</button>
                    <button onClick={() => setTab('labels')} className={`px-6 py-3 text-sm font-medium ${tab === 'labels' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Labels</button>
                    <button onClick={() => setTab('map')} className={`px-6 py-3 text-sm font-medium ${tab === 'map' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Kartor</button>
                    <button onClick={() => setTab('api')} className={`px-6 py-3 text-sm font-medium ${tab === 'api' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>API</button>
                </div>
                
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                   {renderTabContent()}
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3"><Button onClick={onClose} variant="ghost">Avbryt</Button><Button onClick={() => { onSave(localConfigs); onClose(); }} variant="primary">Spara Ändringar</Button></div>
             </div>
        </div>
    );
};

export default UrlConfigModal;
