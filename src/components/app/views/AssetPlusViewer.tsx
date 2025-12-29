'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X as XIcon, Loader2, AlertTriangle } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { useAuth } from '@/firebase';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';

declare global {
    interface Window {
        assetplusviewer: (
            baseUrl: string,
            apiKey: string,
            getAccessTokenCallback: () => Promise<string>,
            selectionChangedCallback: (items: any[], added: any[], removed: any[]) => void,
            selectedFmGuidsChangedCallback: (fmGuids: string[], added: string[], removed: string[]) => void,
            allModelsLoadedCallback: (models: any[]) => void,
            isItemIdEditableCallback: (itemId: string) => Promise<boolean>,
            isFmGuidEditableCallback: (fmGuid: string) => Promise<boolean>,
            additionalDefaultPredicate?: (model: any) => boolean,
            externalCustomObjectContextMenuItems?: any[],
            horizontalAngle?: number,
            verticalAngle?: number,
            annotationTopOffset?: number,
            annotationLeftOffset?: number
        ) => Promise<any>;
        dx: any;
    }
}

type Status = {
    loading: boolean;
    message: string;
    isError: boolean;
    details?: string;
};

const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const auth = useAuth();
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({ loading: true, message: 'Startar visaren...', isError: false });

    useEffect(() => {
        let isMounted = true;

        // Add body classes
        const body = document.body;
        const classesToAdd = ["dx-device-desktop", "dx-device-generic", "dx-theme-material", "dx-theme-material-typography"];
        body.classList.add(...classesToAdd);
        body.style.height = "100%";
        body.style.margin = "0px";

        const initViewer = async () => {
            if (typeof window.assetplusviewer !== 'function') {
                if (isMounted) {
                    setStatus({ loading: false, isError: true, message: 'Laddningen misslyckades', details: 'Visningsfunktionen är inte tillgänglig. Kontrollera att skripten laddats korrekt.' });
                }
                return;
            }

            if (!isMounted) return;

            try {
                setStatus({ loading: true, message: 'Initierar visaren...', isError: false });

                const getAccessToken = async (): Promise<string> => {
                    if (!auth.currentUser) {
                         setStatus(prev => ({...prev, isError: true, message: "Fel: Användaren är inte inloggad.", details: "Kan inte hämta åtkomsttoken."}));
                        throw new Error("Användaren är inte inloggad.");
                    }
                    setStatus(prev => ({ ...prev, message: "Hämtar säkerhetstoken..." }));
                    return auth.currentUser.getIdToken();
                };

                let modelsLoaded = false;
                const loadTimeout = setTimeout(() => {
                    if (isMounted && !modelsLoaded) {
                        setStatus({ loading: false, message: `Timeout: Kunde inte ladda modeller för FMGUID: ${facility.fmGuid}.`, isError: true, details: "Kontrollera nätverksanslutningen och om det finns modeller kopplade till fastigheten i Asset+." });
                    }
                }, 30000); // 30 second timeout

                const viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items, added, removed) => console.log('Selection changed:', { items, added, removed }),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', { fmGuids, added, removed }),
                    (models) => { // allModelsLoadedCallback
                        modelsLoaded = true;
                        clearTimeout(loadTimeout);
                        if (isMounted) {
                            const modelNames = models.map(m => m.name).join(', ') || 'Inga';
                            setStatus({ loading: false, message: `Modeller färdigladdade: ${modelNames}`, isError: false });
                        }
                    },
                    async (itemId) => true,
                    async (fmGuid) => true
                );

                if (!isMounted) return;
                viewerRef.current = viewerInstance;

                setStatus({ loading: true, message: `Söker efter modeller för fastighet med FMGUID: ${facility.fmGuid}...`, isError: false });
                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) setStatus({ loading: false, message: `Fel vid initiering av visare`, isError: true, details: error instanceof Error ? error.message : 'Okänt fel' });
            }
        };

        // Defer init until next tick to ensure scripts are processed
        const timer = setTimeout(initViewer, 0);

        return () => {
            isMounted = false;
            clearTimeout(timer);
            // Cleanup: remove body classes
            body.classList.remove(...classesToAdd);
            body.style.height = "";
            body.style.margin = "";
            if (viewerRef.current?.clearData) {
                try {
                    viewerRef.current.clearData();
                } catch (e) {
                    console.error("Fel vid nedmontering av visare:", e);
                }
            }
            viewerRef.current = null;
        };
    }, [facility.fmGuid, auth]);

    return (
        <div className="w-full h-full bg-black relative flex flex-col">
             <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/70 to-transparent">
                 <h3 className="text-white font-bold text-lg">3D Viewer: {facility.name}</h3>
                 <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                 </AppButton>
            </header>
            
            {(status.loading || status.isError) && (
                 <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 text-white gap-3 p-4 text-center">
                    {status.loading && <Loader2 className="animate-spin" size={32}/>}
                    {status.isError && <AlertTriangle size={40} className="text-red-500" />}
                    <p className={`font-bold ${status.isError ? 'text-red-400' : 'text-white'}`}>
                        {status.message}
                    </p>
                    {status.details && <p className="text-sm max-w-sm text-zinc-400 font-mono">{status.details}</p>}
                 </div>
            )}

            <div className="dx-viewport flex-1 h-full w-full">
                <div 
                    id="AssetPlusViewer" 
                    style={{ 
                        width: '100%', 
                        height: '100%', 
                        display: 'flex', 
                        flex: '1 0 auto', 
                        backgroundImage: 'radial-gradient(90% 100% at center top, rgb(236, 236, 236), rgb(42, 42, 50))' 
                    }}
                >
                </div>
            </div>
        </div>
    );
};

export default AssetPlusViewer;
