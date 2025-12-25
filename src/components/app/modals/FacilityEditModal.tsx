'use client';
import React, { useState, useEffect } from 'react';
import { Pencil, Save, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';

const FacilityEditModal = ({ isOpen, onClose, facility, onSave }: {isOpen:boolean, onClose:()=>void, facility:any, onSave:(facility:any)=>void}) => {
    const [localData, setLocalData] = useState<any>({});
    
    useEffect(() => {
        if (facility) {
            // Keep only non-complex values for editing
            const editableData = Object.entries(facility).reduce((acc, [key, value]) => {
                if (typeof value !== 'object' || value === null) {
                    acc[key] = value;
                }
                return acc;
            }, {} as any);
            setLocalData(editableData);
        }
    }, [facility]);

    const handleSave = () => {
        onSave({ ...facility, ...localData });
        onClose();
    };
    
    if (!isOpen || !facility) return null;

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera Egenskaper</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(localData).map(([key, value]) => (
                            <div key={key}>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate">{key}</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" 
                                    value={value || ''}
                                    onChange={e => setLocalData(prev => ({ ...prev, [key]: e.target.value }))}
                                />
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/>Spara</Button>
                </div>
            </div>
        </div>
    );
};

export default FacilityEditModal;
