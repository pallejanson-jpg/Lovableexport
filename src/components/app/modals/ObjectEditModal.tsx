'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Pencil, Save, X as XIcon, Edit3 } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import ObjectPropertyEditor from '../landing/ObjectPropertyEditor';
import { isEqual } from 'lodash';

const ObjectEditModal = ({ isOpen, onClose, object, onSave }: {isOpen:boolean, onClose:()=>void, object:any, onSave:(data:any)=>void}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [initialData, setInitialData] = useState<any>({});
    const [localData, setLocalData] = useState<any>({});
    
    useEffect(() => {
        if (object) {
            const deepCopy = JSON.parse(JSON.stringify(object));
            setInitialData(deepCopy);
            setLocalData(deepCopy);
            setIsEditing(false); // Reset to view mode whenever a new object is passed in
        }
    }, [object]);
    
    const hasChanges = useMemo(() => {
        return !isEqual(initialData, localData);
    }, [initialData, localData]);

    const handleSave = () => {
        const payload: any = {
            fmGuid: localData.fmGuid, // Always include fmGuid
        };

        Object.keys(localData).forEach(key => {
            const value = localData[key];
            
            // Skip undefined/null values, except for specific known keys if needed
            if (value === null || value === undefined) return;
            
            // Skip children array, image, etc.
            if (key === 'children' || key === 'image' || key === 'coordinates') return;

            const isComplexProperty = typeof value === 'object' && 'name' in value && 'value' in value;

            if (isComplexProperty) {
                 if (!value.readOnly) {
                    payload[key] = value;
                }
            } else if (typeof value !== 'object') { // Only include simple types (string, number, boolean)
                const isSimpleReadOnly = key.toLowerCase().includes('guid') || ['id', 'objecttype'].includes(key.toLowerCase());
                 if (!isSimpleReadOnly) {
                    payload[key] = value;
                }
            }
            // This logic correctly ignores other object types like 'coordinates'
        });

        onSave(payload);
        onClose();
    };

    const handleCancel = () => {
        setLocalData(initialData); // Revert changes
        setIsEditing(false); // Exit edit mode
    };

    if (!isOpen || !object) return null;

    const getObjectName = () => {
        return localData.name || localData.commonName || localData.designation || 'Objekt';
    }

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-6xl rounded-2xl flex flex-col max-h-[90vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-bold flex items-center gap-3">
                        <Pencil size={18} className="text-blue-500"/>
                        {isEditing ? `Redigera ${getObjectName()}` : getObjectName()}
                    </h2>
                    <div className="flex items-center gap-2">
                         {!isEditing && (
                            <Button onClick={() => setIsEditing(true)} variant="ghost" title="Show Properties">
                                <Edit3 size={18} />
                            </Button>
                        )}
                        <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-6">
                    <ObjectPropertyEditor 
                        object={localData} 
                        setObject={setLocalData} 
                        isEditing={isEditing}
                    />
                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    {isEditing ? (
                        <>
                            <Button onClick={handleCancel} variant="ghost">Avbryt</Button>
                            {hasChanges && (
                                <Button onClick={handleSave} variant="primary" className="gap-2 animate-in fade-in">
                                    <Save size={16}/> Spara Ändringar
                                </Button>
                            )}
                        </>
                    ) : (
                        <Button onClick={onClose} variant="ghost">Stäng</Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ObjectEditModal;
