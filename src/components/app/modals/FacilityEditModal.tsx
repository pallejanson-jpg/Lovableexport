'use client';
import React, { useState, useEffect } from 'react';
import { Pencil, Save, X as XIcon, MapPin, UploadCloud, Camera } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import CesiumViewer from '../map/CesiumViewer';

const FacilityEditModal = ({ isOpen, onClose, facility, onSave }: {isOpen:boolean, onClose:()=>void, facility:any, onSave:(facility:any)=>void}) => {
    const [localData, setLocalData] = useState<any>({});
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    
    useEffect(() => {
        if (facility) {
            setLocalData(facility);
            setImagePreview(facility.image || null);
        }
    }, [facility]);

    const handleSave = () => {
        onSave({ ...localData, image: imagePreview });
        onClose();
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    if (!isOpen || !facility) return null;

    const editableProperties = Object.entries(localData).filter(([key, value]) => {
        // Exclude complex objects and specific keys from the generic property list
        const excludedKeys = ['children', 'image', 'coordinates', 'stats'];
        return typeof value !== 'object' || value === null && !excludedKeys.includes(key);
    });

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-5xl rounded-2xl flex flex-col max-h-[90vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera {localData.buildingMetaDataName || 'Fastighet'}</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
                    {/* Left: Form */}
                    <ScrollArea className="w-full md:w-1/2 flex-shrink-0 p-6 border-b md:border-b-0 md:border-r border-zinc-800">
                        <div className="space-y-6">
                            {/* Image Upload */}
                            <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-2 block">Bild</label>
                                <div className="aspect-video bg-zinc-950 border-2 border-dashed border-zinc-700 rounded-lg flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden">
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="Förhandsvisning" className="w-full h-full object-cover" />
                                    ) : (
                                        <>
                                            <UploadCloud size={32} />
                                            <p className="text-xs mt-2">Ingen bild vald</p>
                                        </>
                                    )}
                                    <label htmlFor="image-upload" className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex flex-col items-center justify-center cursor-pointer transition-opacity text-white gap-2">
                                        <div className="flex items-center gap-2"><UploadCloud size={24} /> Ladda upp</div>
                                    </label>
                                    <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </div>
                            </div>
                            
                            {/* Other Properties */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {editableProperties.map(([key, value]) => (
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
                        </div>
                    </ScrollArea>
                    {/* Right: Map */}
                    <div className="flex-1 flex flex-col bg-zinc-950/50">
                        <div className="p-3 border-b border-zinc-800 text-xs text-zinc-400 font-semibold flex items-center gap-2"><MapPin size={14} className="text-blue-500"/>Välj nya koordinater</div>
                        <div className="flex-1 relative">
                            <CesiumViewer 
                                facilities={[]} 
                                enablePicker={true} 
                                onLocationPick={(coords) => setLocalData(prev => ({...prev, coordinates: coords}))} 
                                initialCoordinates={localData.coordinates} 
                            />
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/>Spara</Button>
                </div>
            </div>
        </div>
    );
};

export default FacilityEditModal;
