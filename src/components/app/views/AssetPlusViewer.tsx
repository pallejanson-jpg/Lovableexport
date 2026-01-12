'use client';
import React, { useRef, useState, useEffect } from 'react';
import { X as XIcon, Loader2, AlertTriangle } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import XeokitWrapper from './XeokitWrapper';

export type AssetPlusViewerRef = {
  selectFmGuid: (fmGuid: string) => void;
};

interface AssetPlusViewerProps {
    facility: { fmGuid: string };
    onClose: () => void;
}

const AssetPlusViewer = React.forwardRef<AssetPlusViewerRef, AssetPlusViewerProps>(({ facility, onClose }, ref) => {
    const [models, setModels] = useState<{ id: string, src: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!facility?.fmGuid) {
            setError("Facility FMGUID is missing.");
            setLoading(false);
            return;
        }

        const fetchModels = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch the list of models for the given FMGUID
                const response = await fetch(`/api/assetplus/models?fmguid=${facility.fmGuid}`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch models: ${response.statusText}`);
                }
                const data = await response.json();
                
                if (data.models && data.models.length > 0) {
                    setModels(data.models);
                } else {
                    setError("No 3D models found for this facility in Asset+.");
                }
            } catch (e: any) {
                console.error("Error fetching models:", e);
                setError(e.message || "An unknown error occurred while fetching models.");
            } finally {
                setLoading(false);
            }
        };

        fetchModels();
    }, [facility.fmGuid]);

    return (
        <div className="relative w-full h-full bg-zinc-900">
            {error && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-red-500 bg-red-900/20 p-4 text-center">
                    <AlertTriangle size={48} />
                    <h2 className="mt-4 text-xl font-bold">Could Not Load 3D Viewer</h2>
                    <p className="mt-2">{error}</p>
                </div>
            )}
            
            {!error && (
                loading ? (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white bg-black/30 gap-3">
                        <Loader2 className="animate-spin" size={32} />
                        <span>Fetching model list from Asset+...</span>
                    </div>
                ) : (
                    <XeokitWrapper models={models} />
                )
            )}

            <div className="absolute top-2 right-2 z-30">
                <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full">
                    <XIcon size={24} />
                </AppButton>
            </div>
        </div>
    );
});

AssetPlusViewer.displayName = "AssetPlusViewer";

export default AssetPlusViewer;
