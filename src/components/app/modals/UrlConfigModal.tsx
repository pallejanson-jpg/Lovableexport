'use client';
import React, { useState, useEffect } from 'react';
import { Box, Zap, KeyRound, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { DEFAULT_APP_CONFIGS } from '@/lib/constants';

const UrlConfigModal = ({ isOpen, onClose, configs, onSave }: {isOpen: boolean, onClose: ()=>void, configs: Record<string, any>, onSave: (configs: Record<string,any>)=>void}) => {
    const [localConfigs, setLocalConfigs] = useState(configs);

    useEffect(() => {
        setLocalConfigs(configs);
    }, [configs]);

    const handleChange = (appId: string, field: string, value: string) => {
        setLocalConfigs((prev:any) => ({ ...prev, [appId]: { ...prev[appId], [field]: value } }));
    };

    if (!isOpen || !localConfigs) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center"><h2 className="text-xl font-bold">Applikationsinställningar</h2><Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button></div>
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {Object.entries(localConfigs).map(([key, config]: [string, any]) => {
                         const Icon = DEFAULT_APP_CONFIGS[key]?.icon || Box;
                         return (
                            <div key={key} className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800">
                                <h3 className="font-bold mb-3 flex items-center gap-2 text-blue-400"><Icon size={16}/> {DEFAULT_APP_CONFIGS[key]?.label || key}</h3>
                                <div className="space-y-3 text-sm">
                                     <div>
                                        <label className="text-xs text-zinc-500">URL</label>
                                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2" value={config.url || ''} onChange={e => handleChange(key, 'url', e.target.value)} />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-zinc-500">Användarnamn</label>
                                            <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2" value={config.username || ''} onChange={e => handleChange(key, 'username', e.target.value)} />
                                        </div>
                                         <div>
                                            <label className="text-xs text-zinc-500">Lösenord</label>
                                            <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2" type="password" value={config.password || ''} onChange={e => handleChange(key, 'password', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3"><Button onClick={onClose} variant="ghost">Avbryt</Button><Button onClick={() => onSave(localConfigs)} variant="primary">Spara Ändringar</Button></div>
             </div>
        </div>
    );
};

export default UrlConfigModal;
