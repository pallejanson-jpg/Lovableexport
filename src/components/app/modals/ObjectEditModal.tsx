'use client';
import React, { useState, useEffect } from 'react';
import { Pencil, Save, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import ObjectPropertyEditor from '../landing/ObjectPropertyEditor';

const ObjectEditModal = ({ isOpen, onClose, object, onSave }: {isOpen:boolean, onClose:()=>void, object:any, onSave:(data:any)=>void}) => {
    const [localData, setLocalData] = useState<any>({});
    
    useEffect(() => {
        if (object) {
            setLocalData(JSON.parse(JSON.stringify(object)));
        }
    }, [object]);

    const handleSave = () => {
        onSave(localData);
        onClose();
    };

    if (!isOpen || !object) return null;

    const getObjectName = () => {
        return localData.name || localData.commonName || localData.designation || 'Objekt';
    }

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-6xl rounded-2xl flex flex-col max-h-[90vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera {getObjectName()}</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                    <ObjectPropertyEditor object={localData} setObject={setLocalData} />
                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/>Spara Ändringar</Button>
                </div>
            </div>
        </div>
    );
};

export default ObjectEditModal;
