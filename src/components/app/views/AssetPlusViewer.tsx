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
            allModelsLoadedCallback: () => void,
            isItemIdEditableCallback: (itemId: string) => Promise<boolean>,
            isFmGuidEditableCallback: (fmGuid: string) => Promise<boolean>,
            additionalDefaultPredicate?: (model: any) => boolean,
            externalCustomObjectContextMenuItems?: any[],
            horizontalAngle?: number,
            verticalAngle?: number,
            annotationTopOffset?: number,
            annotationLeftOffset?: number
        ) => Promise<any>;
    }
}

type Status = {
    loading: boolean;
    message: string;
    isError: boolean;
};

const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const auth = useAuth();
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({ loading: true, message: 'Väntar på att sidresurser ska laddas...', isError: false });

    useEffect(() => {
        let isMounted = true;
        
        const initViewer = async () => {
            if (!isMounted || !facility?.fmGuid || viewerRef.current) {
                return;
            }

            if (typeof window.assetplusviewer !== 'function') {
                setStatus({ loading: false, message: 'Visningsfunktionen är inte tillgänglig. Kontrollera att skripten laddats korrekt.', isError: true });
                return;
            }
            
            try {
                setStatus({ loading: true, message: "Initierar visare...", isError: false });

                const getAccessToken = async (): Promise<string> => {
                    if (!auth.currentUser) {
                        throw new Error("Användaren är inte inloggad.");
                    }
                    setStatus(prev => ({ ...prev, message: "Hämtar åtkomsttoken..." }));
                    return auth.currentUser.getIdToken();
                };

                let modelsLoaded = false;
                const loadTimeout = setTimeout(() => {
                    if (isMounted && !modelsLoaded) {
                        setStatus({ loading: false, message: "Timeout: Kunde inte ladda 3D-modeller. Kontrollera om fastigheten har kopplade modeller.", isError: true });
                    }
                }, 30000); 

                setStatus(prev => ({ ...prev, message: "Anropar visningsfunktionen..." }));
                const viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items, added, removed) => console.log('Selection changed:', { items, added, removed }),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', { fmGuids, added, removed }),
                    () => {
                        modelsLoaded = true;
                        clearTimeout(loadTimeout);
                        if (isMounted) {
                            setStatus({ loading: false, message: "", isError: false });
                        }
                    },
                    async (itemId) => true,
                    async (fmGuid) => true
                );

                if (!isMounted) return;
                viewerRef.current = viewerInstance;

                setStatus(prev => ({ ...prev, message: `Laddar modeller för fastighet...` }));
                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) setStatus({ loading: false, message: `Fel vid initiering: ${error instanceof Error ? error.message : 'Okänt fel'}`, isError: true });
            }
        };

        const handleLoad = () => {
            console.log("Window onload event fired. Attempting to init viewer.");
            initViewer();
        };

        if (document.readyState === 'complete') {
            initViewer();
        } else {
            window.addEventListener('load', handleLoad);
        }

        return () => {
            isMounted = false;
            window.removeEventListener('load', handleLoad);
            if (viewerRef.current) {
                try {
                    viewerRef.current.clearData?.();
                } catch (e) {
                    console.error("Fel vid nedmontering av visare:", e);
                }
                viewerRef.current = null;
            }
        };
    }, [facility, auth]);

    return (
        <div className="w-full h-full bg-black relative flex flex-col">
             <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/70 to-transparent">
                 <h3 className="text-white font-bold text-lg">3D Viewer: {facility.name}</h3>
                 <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                 </AppButton>
            </header>
            
            {status.loading && (
                 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white gap-3 p-4 text-center">
                    <Loader2 className="animate-spin" size={32}/>
                    <p>{status.message}</p>
                 </div>
            )}
             {status.isError && (
                 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 text-white gap-3 text-center p-4">
                    <AlertTriangle size={40} className="text-red-500" />
                    <p className="text-red-400 font-bold">Laddningen misslyckades</p>
                    <p className="text-sm max-w-sm">{status.message}</p>
                </div>
            )}

            <div className="dx-viewport flex-1">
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
