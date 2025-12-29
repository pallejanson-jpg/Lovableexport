'use client';
import React, { useState, useEffect } from 'react';
import { Pencil, Save, X as XIcon, Lock, MapPin } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import CesiumViewer from '@/components/app/map/CesiumViewer';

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
    
    const handleLocationPick = (newCoords: { lat: number; lng: number }) => {
        setLocalData((prev: any) => ({ ...prev, coordinates: newCoords }));
    };

    if (!isOpen || !object) return null;

    const editableProperties = Object.entries(localData).filter(([key]) => {
        // Exclude complex objects or internal state properties that shouldn't be manually edited in this view.
        const excludedKeys = ['children', 'image', 'coordinates', 'stats', 'forceOpen', 'type'];
        const value = localData[key];
        return !excludedKeys.includes(key) && typeof value !== 'object';
    }).sort(([keyA], [keyB]) => keyA.localeCompare(keyB));


    const getObjectName = () => {
        return localData.name || localData.commonName || localData.designation || 'Objekt';
    }

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl flex flex-col max-h-[90vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera {getObjectName()}</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <div className="flex-1 flex flex-col md:flex-row min-h-0">
                    <ScrollArea className="w-full md:w-1/2 p-6 border-b md:border-b-0 md:border-r border-zinc-800">
                        <div className="space-y-4">
                            {editableProperties.map(([key, value]) => {
                                const isReadOnly = key.toLowerCase().includes('guid') || ['objectType', 'id', 'buildingBimObjectId'].includes(key);
                                
                                return (
                                    <div key={key}>
                                        <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">
                                            {key}
                                            {isReadOnly && <Lock size={10}/>}
                                        </label>
                                        <input 
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                            value={value === null || value === undefined ? '' : String(value)}
                                            readOnly={isReadOnly}
                                            onChange={e => !isReadOnly && setLocalData((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                    <div className="w-full md:w-1/2 p-4 md:p-6 flex flex-col gap-4">
                         <h3 className="text-sm font-bold text-zinc-400 flex items-center gap-2"><MapPin size={14}/> Position</h3>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-zinc-500">Latitude</label>
                                <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm" value={localData.coordinates?.lat || ''} onChange={(e) => handleLocationPick({ ...localData.coordinates, lat: parseFloat(e.target.value) })}/>
                            </div>
                            <div>
                                <label className="text-[10px] uppercase font-bold text-zinc-500">Longitude</label>
                                <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm" value={localData.coordinates?.lng || ''} onChange={(e) => handleLocationPick({ ...localData.coordinates, lng: parseFloat(e.target.value) })}/>
                            </div>
                         </div>
                         <div className="flex-1 rounded-lg overflow-hidden min-h-[200px]">
                            <CesiumViewer 
                                facilities={[localData]}
                                onLocationPick={handleLocationPick}
                                enablePicker={true}
                                initialCoordinates={localData.coordinates}
                            />
                         </div>
                    </div>
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/>Spara Ändringar</Button>
                </div>
            </div>
        </div>
    );
};

export default ObjectEditModal;
