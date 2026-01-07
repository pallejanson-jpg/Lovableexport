'use client';
import React, { useState, useEffect } from 'react';
import { MapIcon, Save, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { CESIUM_TOKEN } from '@/lib/constants'; // Assuming this holds the current config
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";


const MapConfigModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: ()=>void }) => {
    const [cesiumToken, setCesiumToken] = useState(CESIUM_TOKEN);
    const [mapService, setMapService] = useState('cesium');
    const { toast } = useToast();

    useEffect(() => {
        setCesiumToken(CESIUM_TOKEN);
        // Here you would fetch the currently saved map service preference
        setMapService('cesium');
    }, [isOpen]);

    const handleSave = () => {
        // In a real app, you'd post this to a secure backend endpoint
        // to update the environment variables or a config file.
        // Here, we'll just simulate it and show a toast.
        console.log("Simulating save of map config:", { cesiumToken, mapService });
        toast({
            title: "Kartinställningar sparade",
            description: "Ändringarna kommer att tillämpas vid nästa omladdning (simulerat).",
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl overflow-hidden flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-3"><MapIcon className="text-green-500" /> Kartinställningar</h2>
                    <Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                     <div>
                        <label className="text-xs text-zinc-500 block mb-2">Map Service Provider</label>
                        <RadioGroup defaultValue={mapService} onValueChange={setMapService} className="space-y-2">
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="cesium" id="cesium" />
                                <Label htmlFor="cesium" className="font-normal">Cesium 3D Tiles</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="osm" id="osm" />
                                <Label htmlFor="osm" className="font-normal">Open Street Map</Label>
                            </div>
                        </RadioGroup>
                     </div>
                     <div>
                        <label className="text-xs text-zinc-500">Cesium ION Access Token</label>
                        <textarea 
                            className="w-full bg-zinc-800 border border-zinc-700 rounded p-2 mt-1 text-sm font-mono h-32 resize-none" 
                            value={cesiumToken} 
                            onChange={e => setCesiumToken(e.target.value)} 
                        />
                         <p className="text-xs text-zinc-500 mt-2">Denna token används för att komma åt Cesiums 3D-kartdata och terräng.</p>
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

export default MapConfigModal;
