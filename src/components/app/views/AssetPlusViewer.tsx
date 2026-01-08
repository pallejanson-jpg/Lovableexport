'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, Loader2, AlertTriangle } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { useToast } from '@/hooks/use-toast';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { getAssetPlusToken } from '@/services/asset-plus-service';

// Korrekt typsignatur för den globala funktionen
interface AssetPlusViewerFunc {
  (
    baseUrl: string,
    apiKey: string,
    getAccessTokenCallback: () => Promise<string>,
    selectionChangedCallback: (items: any[], added: any[], removed: any[]) => void,
    selectedFmGuidsChangedCallback: (fmGuids: any[], added: any[], removed: any[]) => void,
    allModelsLoadedCallback: () => void,
    isItemIdEditableCallback: ((itemId: string) => Promise<boolean>) | undefined,
    isFmGuidEditableCallback: (fmGuid: string) => Promise<boolean>,
    additionalDefaultPredicate: (model: any) => boolean,
    externalCustomObjectContextMenuItems: any[],
    horizontalAngle: number | undefined,
    verticalAngle: number | undefined,
    annotationTopOffset: number | undefined,
    annotationLeftOffset: number | undefined
  ): Promise<any>;
}

declare global {
  var assetplusviewer: AssetPlusViewerFunc;
}


export type AssetPlusViewerRef = {
  selectFmGuid: (fmGuid: string) => void;
};

interface AssetPlusViewerProps {
    facility: { fmGuid: string };
    onClose: () => void;
}

const AssetPlusViewer = React.forwardRef<AssetPlusViewerRef, AssetPlusViewerProps>(({ facility, onClose }, ref) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [loadingMessage, setLoadingMessage] = useState('Initializing Asset+ Viewer...');
    const viewerRef = useRef<any>(null);

    useEffect(() => {
        let isMounted = true;

        const initializeViewer = async () => {
            if (typeof assetplusviewer === 'undefined') {
                setError('Asset+ viewer script not loaded.');
                setLoading(false);
                return;
            }
            
            if (!facility?.fmGuid) {
                setError('Facility FMGUID is missing.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const viewer = await assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    async () => getAssetPlusToken(), // Callback to get token
                    (items, added, removed) => console.log('Selection changed:', items),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', fmGuids),
                    () => { // allModelsLoadedCallback
                         if (isMounted) {
                            console.log('All models loaded!');
                            setLoading(false);
                             toast({ title: 'Models Loaded', description: '3D-viewer is ready.' });
                        }
                    },
                    undefined, // isItemIdEditableCallback
                    async (fmGuid) => true, // isFmGuidEditableCallback
                    (model) => (model?.name || "").toLowerCase().startsWith("a"),
                    [], // externalCustomObjectContextMenuItems
                    undefined, undefined, undefined, undefined
                );
                
                if (isMounted) {
                    viewerRef.current = viewer;
                    setLoadingMessage(`Loading models for ${facility.fmGuid}...`);
                    toast({ title: 'Loading 3D Models...', description: `Initializing viewer for FMGUID: ${facility.fmGuid}` });
                    await viewer.setAvailableModelsByFmGuid(facility.fmGuid);
                }

            } catch (e: any) {
                console.error("Failed to initialize Asset+ Viewer:", e);
                if (isMounted) {
                    setError(e.message || "An unknown error occurred during viewer initialization.");
                    setLoading(false);
                }
            }
        };

        initializeViewer();

        return () => {
            isMounted = false;
            // The official viewer might have its own cleanup logic, 
            // but for React, we should clear the container to prevent memory leaks.
            if (viewerRef.current) {
                const container = document.getElementById('AssetPlusViewer');
                if (container) container.innerHTML = '';
                viewerRef.current = null;
            }
        };
    }, [facility.fmGuid, toast]);

    React.useImperativeHandle(ref, () => ({
        selectFmGuid: (fmGuid: string) => {
            if (viewerRef.current) {
                console.log(`Programmatically selecting fmGuid: ${fmGuid}`);
                viewerRef.current.selectFmGuid(fmGuid);
            } else {
                 toast({ variant: 'destructive', title: 'Viewer Not Ready', description: 'Cannot select object yet.' });
            }
        }
    }));


    return (
        <div className="relative w-full h-full bg-zinc-900 dx-viewport">
            {error && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-red-500 bg-red-900/20 p-4">
                    <AlertTriangle size={48} />
                    <h2 className="mt-4 text-xl font-bold">Could Not Load 3D Viewer</h2>
                    <p className="mt-2 text-center">{error}</p>
                </div>
            )}
             <div id="AssetPlusViewer" style={{ width: '100%', height: '100%', display: 'flex', flex: '1 0 auto', backgroundImage: 'radial-gradient(90% 100% at center top, rgb(236, 236, 236), rgb(42, 42, 50));' }}>
                {loading && !error && (
                     <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white bg-black/30 gap-3">
                        <Loader2 className="animate-spin" size={32} />
                        <span>{loadingMessage}</span>
                    </div>
                )}
            </div>
             <div className="absolute top-2 right-2 z-30">
                <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full">
                    <X size={24} />
                </AppButton>
            </div>
        </div>
    );
});

AssetPlusViewer.displayName = "AssetPlusViewer";

export default AssetPlusViewer;
