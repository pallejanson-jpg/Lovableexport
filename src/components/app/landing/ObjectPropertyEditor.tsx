'use client';
import React, { useState, useMemo } from 'react';
import { Lock, MapPin, Search } from 'lucide-react';
import CesiumViewer from '@/components/app/map/CesiumViewer';

const ObjectPropertyEditor = ({ object, setObject, isEditing }: { object: any, setObject: (data: any) => void, isEditing: boolean }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const handleLocationPick = (newCoords: { lat: number; lng: number }) => {
        if (!isEditing) return;
        setObject((prev: any) => ({ ...prev, coordinates: newCoords }));
    };

    const handleInputChange = (key: string, value: string) => {
        if (!isEditing) return;
    
        // Check if the property is a nested custom property
        if (object[key] && typeof object[key] === 'object' && 'value' in object[key]) {
            setObject((prev: any) => ({
                ...prev,
                [key]: {
                    ...prev[key],
                    value: value
                }
            }));
        } else {
             setObject((prev: any) => ({ ...prev, [key]: value }));
        }
    };
    
    const isSpace = object.category === 'Space';

    const processedProperties = useMemo(() => {
        const allProperties = Object.entries(object).flatMap(([key, value]) => {
            if (key === 'children' || value === null) return [];
            
            // Handle nested custom properties
            if (typeof value === 'object' && value !== null && 'name' in value && 'value' in value) {
                const nestedValue = value as { name: string; value: any; readOnly?: boolean };
                return [{
                    key: key,
                    displayKey: nestedValue.name,
                    value: nestedValue.value,
                    isReadOnly: nestedValue.readOnly === true || !isEditing,
                    isGuid: key.toLowerCase().includes('guid')
                }];
            }
            
            // Handle simple properties
            if (typeof value !== 'object') {
                return [{
                    key: key,
                    displayKey: key,
                    value: value,
                    isReadOnly: key.toLowerCase().includes('guid') || ['id', 'objecttype'].includes(key.toLowerCase()) || !isEditing,
                    isGuid: key.toLowerCase().includes('guid')
                }];
            }
            
            return [];
        }).sort((a, b) => a.displayKey.localeCompare(b.displayKey));

        if (!searchTerm) {
            return allProperties;
        }

        const lowercasedFilter = searchTerm.toLowerCase();
        return allProperties.filter(prop => {
            const valueString = prop.value === null || prop.value === undefined ? '' : String(prop.value);
            return prop.displayKey.toLowerCase().includes(lowercasedFilter) || valueString.toLowerCase().includes(lowercasedFilter);
        });
    }, [object, searchTerm, isEditing]);


    return (
        <div className="flex flex-col md:flex-row min-h-0 gap-6">
            {/* Properties List */}
            <div className="flex-1 flex flex-col gap-4">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16}/>
                    <input 
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-blue-500 outline-none transition-colors"
                        placeholder="Sök egenskap eller värde..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="space-y-4">
                    {processedProperties.length > 0 ? processedProperties.map((prop) => {
                        return (
                            <div key={prop.key}>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">
                                    {prop.displayKey}
                                    {(prop.isGuid || prop.isReadOnly) && <Lock size={10}/>}
                                </label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono" 
                                    value={prop.value === null || prop.value === undefined ? '' : String(prop.value)}
                                    readOnly={prop.isReadOnly}
                                    onChange={e => !prop.isReadOnly && handleInputChange(prop.key, e.target.value)}
                                />
                            </div>
                        );
                    }) : (
                        <div className="text-sm text-zinc-500 text-center py-10">Inga egenskaper matchade din sökning.</div>
                    )}
                </div>
            </div>
            
            {/* Map and Coordinates - Only show if not a space */}
            {!isSpace && (
                <div className="w-full md:w-1/3 flex flex-col gap-4">
                     <h3 className="text-sm font-bold text-zinc-400 flex items-center gap-2"><MapPin size={14}/> Position</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] uppercase font-bold text-zinc-500">Latitude</label>
                            <input 
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm read-only:opacity-50 read-only:cursor-not-allowed" 
                                value={object.coordinates?.lat || ''} 
                                readOnly={!isEditing}
                                onChange={(e) => handleLocationPick({ ...(object.coordinates || {}), lat: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold text-zinc-500">Longitude</label>
                            <input 
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm read-only:opacity-50 read-only:cursor-not-allowed" 
                                value={object.coordinates?.lng || ''} 
                                readOnly={!isEditing}
                                onChange={(e) => handleLocationPick({ ...(object.coordinates || {}), lng: parseFloat(e.target.value) })}
                            />
                        </div>
                     </div>
                     <div className="w-full rounded-lg overflow-hidden bg-zinc-900 aspect-square">
                        <CesiumViewer 
                            facilities={object ? [object] : []}
                            onLocationPick={handleLocationPick}
                            enablePicker={isEditing}
                            initialCoordinates={object.coordinates}
                        />
                     </div>
                </div>
            )}
        </div>
    );
};

export default ObjectPropertyEditor;
