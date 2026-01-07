'use client';
import React from 'react';
import { Lock, MapPin } from 'lucide-react';
import CesiumViewer from '@/components/app/map/CesiumViewer';

const ObjectPropertyEditor = ({ object, setObject }: { object: any, setObject: (data: any) => void }) => {

    const handleLocationPick = (newCoords: { lat: number; lng: number }) => {
        setObject((prev: any) => ({ ...prev, coordinates: newCoords }));
    };

    const handleInputChange = (key: string, value: string) => {
        setObject((prev: any) => ({ ...prev, [key]: value }));
    };
    
    // Properties that should NOT be shown in the detailed Asset+ editor
    const basicProperties = new Set(['name', 'address', 'image', 'area', 'numberOfLevels', 'numberOfSpaces', 'coordinates']);
    const isSpace = object.category === 'Space';

    const editableProperties = Object.entries(object).filter(([key]) => {
        const value = object[key];
        // Only show properties not in the basic set, and that are not complex objects (except null)
        return !basicProperties.has(key) && (typeof value !== 'object' || value === null);
    }).sort(([keyA], [keyB]) => keyA.localeCompare(keyB));

    return (
        <div className="flex flex-col md:flex-row min-h-0 gap-6">
            {/* Properties List */}
            <div className={`w-full ${isSpace ? '' : 'md:w-2/3'} space-y-4`}>
                {editableProperties.length > 0 ? editableProperties.map(([key, value]) => {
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
                                onChange={e => !isReadOnly && handleInputChange(key, e.target.value)}
                            />
                        </div>
                    );
                }) : (
                    <div className="text-sm text-zinc-500 text-center py-10">Inga detaljerade egenskaper från Asset+ att visa.</div>
                )}
            </div>
            
            {/* Map and Coordinates - Only show if not a space */}
            {!isSpace && (
                <div className="w-full md:w-1/3 flex flex-col gap-4">
                     <h3 className="text-sm font-bold text-zinc-400 flex items-center gap-2"><MapPin size={14}/> Position</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] uppercase font-bold text-zinc-500">Latitude</label>
                            <input 
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm" 
                                value={object.coordinates?.lat || ''} 
                                onChange={(e) => handleLocationPick({ ...(object.coordinates || {}), lat: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold text-zinc-500">Longitude</label>
                            <input 
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm" 
                                value={object.coordinates?.lng || ''} 
                                onChange={(e) => handleLocationPick({ ...(object.coordinates || {}), lng: parseFloat(e.target.value) })}
                            />
                        </div>
                     </div>
                     <div className="w-full rounded-lg overflow-hidden bg-zinc-900 aspect-square">
                        <CesiumViewer 
                            facilities={object ? [object] : []}
                            onLocationPick={handleLocationPick}
                            enablePicker={true}
                            initialCoordinates={object.coordinates}
                        />
                     </div>
                </div>
            )}
        </div>
    );
};

export default ObjectPropertyEditor;
