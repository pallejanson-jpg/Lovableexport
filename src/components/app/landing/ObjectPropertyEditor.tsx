'use client';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Lock, Search, Camera, UploadCloud, Image as ImageIcon, X, AlertTriangle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { AppButton } from '../common/AppButton';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const ObjectPropertyEditor = ({ object, setObject, isEditing }: { object: any, setObject: (data: any) => void, isEditing: boolean }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [imagePreview, setImagePreview] = useState<string | null>(object?.image || null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState(true);
    const [isTakingPhoto, setIsTakingPhoto] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        setImagePreview(object?.image || null);
    }, [object?.image]);
    
    useEffect(() => {
        let stream: MediaStream | null = null;
        const getCameraPermission = async () => {
            if (!isTakingPhoto) return;
            try {
                stream = await navigator.mediaDevices.getUserMedia({video: true});
                setHasCameraPermission(true);
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (error) {
                console.error('Error accessing camera:', error);
                setHasCameraPermission(false);
                setIsTakingPhoto(false);
                toast({
                    variant: 'destructive',
                    title: 'Kameraåtkomst nekad',
                    description: 'Tillåt kameraåtkomst i din webbläsare för att använda den här funktionen.',
                });
            }
        };

        getCameraPermission();
        
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }, [isTakingPhoto, toast]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImagePreview(result);
                setObject({ ...object, image: result });
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleTakePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/png');
        setImagePreview(dataUrl);
        setObject({ ...object, image: dataUrl });
        setIsTakingPhoto(false);
    };

    const handleInputChange = (key: string, value: string) => {
        if (!isEditing) return;
    
        if (object[key] && typeof object[key] === 'object' && 'value' in object[key]) {
            // This is a complex property like { name: '...', value: '...', readOnly: ... }
            if (object[key].readOnly) return; // Explicitly block edit
            setObject((prev: any) => ({
                ...prev,
                [key]: { ...prev[key], value: value }
            }));
        } else {
             // This is a simple key-value property
             const isSimpleReadOnly = key.toLowerCase().includes('guid') || ['id', 'objecttype', 'coordinates'].includes(key.toLowerCase());
             if (isSimpleReadOnly) return; // Block edit by convention
             setObject((prev: any) => ({ ...prev, [key]: value }));
        }
    };

    const processedProperties = useMemo(() => {
        const allProperties = Object.entries(object).flatMap(([key, value]) => {
            // Exclude properties that are not for direct display/edit
            if (key === 'children' || value === null || key === 'image' || key === 'coordinates') return [];
            
            if (typeof value === 'object' && value !== null && 'name' in value && 'value' in value) {
                // This is a complex property from Asset+
                const nestedValue = value as { name: string; value: any; readOnly?: boolean };
                return [{
                    key: key, displayKey: nestedValue.name, value: nestedValue.value,
                    isReadOnly: nestedValue.readOnly === true,
                    isGuid: key.toLowerCase().includes('guid')
                }];
            }
            
            if (typeof value !== 'object') {
                 // This is a simple property on the object
                const isReadOnlyByConvention = key.toLowerCase().includes('guid') || ['id', 'objecttype'].includes(key.toLowerCase());
                return [{
                    key: key, displayKey: key, value: value,
                    isReadOnly: isReadOnlyByConvention,
                    isGuid: key.toLowerCase().includes('guid')
                }];
            }
            
            return []; // Ignore other complex objects we don't know how to render
        }).sort((a, b) => a.displayKey.localeCompare(b.displayKey));

        if (!searchTerm) return allProperties;

        const lowercasedFilter = searchTerm.toLowerCase();
        return allProperties.filter(prop => 
            String(prop.displayKey).toLowerCase().includes(lowercasedFilter) || 
            String(prop.value).toLowerCase().includes(lowercasedFilter)
        );
    }, [object, searchTerm]);

    return (
        <div className="flex flex-col md:flex-row min-h-0 gap-6">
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
                    {processedProperties.length > 0 ? processedProperties.map((prop) => (
                        <div key={prop.key}>
                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">
                                {prop.displayKey}
                                {(prop.isGuid || (prop.isReadOnly && isEditing)) && <Lock size={10}/>}
                            </label>
                            <input 
                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-mono" 
                                value={prop.value === null || prop.value === undefined ? '' : String(prop.value)}
                                readOnly={!isEditing || prop.isReadOnly}
                                disabled={!isEditing || prop.isReadOnly}
                                onChange={e => handleInputChange(prop.key, e.target.value)}
                            />
                        </div>
                    )) : (
                        <div className="text-sm text-zinc-500 text-center py-10">Inga egenskaper matchade din sökning.</div>
                    )}
                </div>
            </div>
            
            <div className="w-full md:w-1/3 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-zinc-400 flex items-center gap-2"><ImageIcon size={14}/> Bild</h3>
                <div className="aspect-video bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-lg flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden">
                    {isTakingPhoto ? (
                        <>
                             <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                             {!hasCameraPermission && (
                                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-4">
                                     <Alert variant="destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Kameraåtkomst krävs</AlertTitle>
                                        <AlertDescription>
                                            Tillåt kameraåtkomst för att kunna ta en bild.
                                        </AlertDescription>
                                    </Alert>
                                </div>
                            )}
                        </>
                    ) : imagePreview ? (
                        <img src={imagePreview} alt="Förhandsgranskning" className="w-full h-full object-cover" />
                    ) : (
                        <p className="text-xs">Ingen bild vald</p>
                    )}
                     <canvas ref={canvasRef} className="hidden" />
                </div>
                {isEditing && (
                    <div className="grid grid-cols-2 gap-2">
                        {isTakingPhoto ? (
                             <>
                                <AppButton variant="ghost" onClick={() => setIsTakingPhoto(false)} className="gap-2"><X size={14}/> Avbryt</AppButton>
                                <AppButton variant="primary" onClick={handleTakePhoto} className="gap-2" disabled={!hasCameraPermission}><Camera size={14}/> Ta bild</AppButton>
                            </>
                        ) : (
                            <>
                                <label htmlFor="image-upload" className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-all p-2 bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer gap-2">
                                    <UploadCloud size={14} /> Ladda upp
                                </label>
                                <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                <AppButton variant="primary" onClick={() => setIsTakingPhoto(true)} className="gap-2"><Camera size={14}/> Använd kamera</AppButton>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ObjectPropertyEditor;

    