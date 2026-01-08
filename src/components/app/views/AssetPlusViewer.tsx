'use client';
import React, { useState, useEffect, useContext } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { AppButton } from '../common/AppButton';
import dynamic from 'next/dynamic';
import { useToast } from '@/hooks/use-toast';

const XeokitWrapper = dynamic(() => import('./XeokitWrapper'), {
    ssr: false,
    loading: () => (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3">
            <Loader2 className="animate-spin" size={32} />
            Laddar viewer-komponent...
        </div>
    ),
});

interface AssetPlusViewerProps {
    facility: { fmGuid: string };
    onClose: () => void;
}

const AssetPlusViewer: React.FC<AssetPlusViewerProps> = ({ facility, onClose }) => {
    const [models, setModels] = useState<{id: string, name: string, src: string}[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const fetchModels = async () => {
            if (!facility || !facility.fmGuid) {
                setError("Facility FMGUID is missing.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);
            
            try {
                const response = await fetch(`/api/assetplus/models?fmguid=${facility.fmGuid}`);
                
                if (!response.ok) {
                    throw new Error(`Failed to fetch models: ${response.statusText}`);
                }

                const data = await response.json();

                if (!data.models || data.models.length === 0) {
                     toast({ variant: "destructive", title: 'Inga modeller hittades', description: `API returnerade inga modeller för fmguid: ${facility.fmGuid}` });
                } else {
                     const modelNames = data.models.map((m: any) => m.id).join(', ');
                     toast({ 
                         title: `Laddar ${data.models.length} modeller...`, 
                         description: `Modeller: ${modelNames}` 
                     });
                }
                
                setModels(data.models);

            } catch (e: any) {
                setError(e.message || "An unknown error occurred.");
                toast({ variant: "destructive", title: 'Fel vid hämtning av modeller', description: e.message });
            } finally {
                setLoading(false);
            }
        };

        fetchModels();
    }, [facility, toast]);

    return (
        <div className="relative w-full h-full bg-zinc-900">
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-3">
                    <Loader2 className="animate-spin" size={32} />
                    Hämtar modellinformation...
                </div>
            )}
            {error && !loading &&(
                <div className="w-full h-full flex flex-col items-center justify-center text-red-500 bg-red-900/20 p-4">
                    <AlertTriangle size={48} />
                    <h2 className="mt-4 text-xl font-bold">Kunde inte ladda 3D-vy</h2>
                    <p className="mt-2 text-center">{error}</p>
                    <AppButton onClick={onClose} variant="primary" className="mt-6">Stäng</AppButton>
                </div>
            )}
            {!loading && !error && models && (
                <XeokitWrapper models={models} />
            )}
             <div className="absolute top-2 right-2 z-10">
                <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full">
                    <X size={24} />
                </AppButton>
            </div>
        </div>
    );
};

export default AssetPlusViewer;
