'use client';
import React, { useState, useEffect } from 'react';
import { KeyRound, Save, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config'; // Assuming this holds the current config
import { useToast } from '@/hooks/use-toast';


const ApiConfigModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: ()=>void }) => {
    const [localConfig, setLocalConfig] = useState(ASSET_PLUS_CONFIG);
    const { toast } = useToast();

    useEffect(() => {
        setLocalConfig(ASSET_PLUS_CONFIG);
    }, [isOpen]);

    const handleChange = (field: keyof typeof localConfig, value: string) => {
        setLocalConfig(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        // In a real app, you'd post this to a secure backend endpoint
        // to update the environment variables or a config file.
        // Here, we'll just simulate it and show a toast.
        console.log("Simulating save of API config:", localConfig);
        toast({
            title: "API-inställningar sparade",
            description: "Ändringarna kommer att tillämpas vid nästa omladdning (simulerat).",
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
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                     <div>
                        <label className="text-xs text-zinc-500">Asset+ API URL</label>
                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={localConfig.apiUrl} onChange={e => handleChange('apiUrl', e.target.value)} />
                    </div>
                     <div>
                        <label className="text-xs text-zinc-500">Asset+ Token URL</label>
                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={localConfig.tokenUrl} onChange={e => handleChange('tokenUrl', e.target.value)} />
                    </div>
                     <div>
                        <label className="text-xs text-zinc-500">Asset+ Subscription Key</label>
                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" type="password" value={localConfig.subscriptionKey} onChange={e => handleChange('subscriptionKey', e.target.value)} />
                    </div>
                     <div>
                        <label className="text-xs text-zinc-500">Asset+ Client ID</label>
                        <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono" value={localConfig.clientId} onChange={e => handleChange('clientId', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="text-xs text-zinc-500">Användarnamn</label>
                            <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" value={localConfig.username} onChange={e => handleChange('username', e.target.value)} />
                        </div>
                         <div>
                            <label className="text-xs text-zinc-500">Lösenord</label>
                            <input className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm" type="password" value={localConfig.password} onChange={e => handleChange('password', e.target.value)} />
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/> Spara ändringar</Button>
                </div>
             </div>
        </div>
    );
};

export default ApiConfigModal;
