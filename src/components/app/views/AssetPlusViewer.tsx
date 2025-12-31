
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X as XIcon, Loader2, AlertTriangle } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { getAssetPlusToken } from '@/services/asset-plus-service';

declare global {
    interface Window {
        assetplusviewer: (
            baseUrl: string,
            apiKey: string,
            getAccessTokenCallback: () => Promise<string>,
            selectionChangedCallback: (items: any[], added: any[], removed: any[]) => void,
            selectedFmGuidsChangedCallback: (fmGuids: string[], added: string[], removed: any[]) => void,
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
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({ 
        loading: true, 
        message: `Förbereder 3D-visning för ${facility?.name}...`, 
        isError: false 
    });

    useEffect(() => {
        let isMounted = true;
        let viewerInstance: any = null;

        const loadScript = (src: string): Promise<void> => {
            return new Promise((resolve, reject) => {
                if (document.querySelector(`script[src="${src}"]`)) {
                    resolve();
                    return;
                }
                const script = document.createElement('script');
                script.src = src;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error(`Script load error for ${src}`));
                document.head.appendChild(script);
            });
        };

        const initViewer = async () => {
            if (!isMounted || !facility) return;

            try {
                setStatus(prev => ({ ...prev, message: "Laddar 3D-visningsbibliotek...", details: "assetplusviewer.umd.min.js" }));
                await loadScript('/vendor/assetplusviewer/assetplusviewer.umd.min.js');
                
                if (!isMounted) return;
                
                if (!window.assetplusviewer) {
                    throw new Error("window.assetplusviewer function not found after script load.");
                }

                setStatus(prev => ({ ...prev, message: "Bibliotek laddat. Startar visaren...", isError: false }));

                const getAccessToken = async (): Promise<string> => {
                    if (!isMounted) throw new Error("Viewer unmounted during token fetch");
                    setStatus(prev => ({ ...prev, message: "Hämtar säkerhetstoken..." }));
                    const token = await getAssetPlusToken();
                    if (!isMounted) throw new Error("Viewer unmounted after token fetch");
                    setStatus(prev => ({ ...prev, message: "Token mottagen." }));
                    return token;
                };

                let modelsLoaded = false;
                const loadTimeout = setTimeout(() => {
                    if (isMounted && !modelsLoaded) {
                        setStatus({ 
                            loading: false, 
                            message: `Timeout: Kunde inte ladda modeller för FMGUID.`, 
                            isError: true, 
                            details: `Kontrollera nätverksanslutningen och att FMGUID: ${facility.fmGuid} har modeller i Asset+.` 
                        });
                    }
                }, 30000); // 30 second timeout

                viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items, added, removed) => console.log('Selection changed:', { items, added, removed }),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', { fmGuids, added, removed }),
                    (models) => {
                        modelsLoaded = true;
                        clearTimeout(loadTimeout);
                        if (isMounted) {
                            const modelNames = models.map(m => m.name).join(', ') || 'Inga';
                            setStatus({ loading: false, message: `Modeller färdigladdade: ${modelNames}`, isError: false });
                        }
                    },
                    async (itemId) => true, // isItemIdEditableCallback
                    async (fmGuid) => true  // isFmGuidEditableCallback
                );

                if (!isMounted) return;
                viewerRef.current = viewerInstance;

                setStatus({ 
                    loading: true, 
                    message: `Söker efter modeller...`,
                    details: `Använder FMGUID: ${facility.fmGuid}`,
                    isError: false 
                });
                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) {
                    setStatus({ 
                        loading: false, 
                        message: "Ett fel inträffade vid initiering av 3D-visaren.",
                        isError: true, 
                        details: error instanceof Error ? error.message : String(error)
                    });
                }
            }
        };

        const timerId = setTimeout(initViewer, 100);

        return () => {
            isMounted = false;
            clearTimeout(timerId);
            if (viewerRef.current?.clearData) {
                try {
                    viewerRef.current.clearData();
                } catch (e) {
                    console.error("Fel vid nedmontering av visare:", e);
                }
            }
            viewerRef.current = null;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [facility?.fmGuid, facility?.name]);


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
                    {status.loading && <Loader2 className="animate-spin text-blue-400" size={32}/>}
                    {status.isError && <AlertTriangle size={40} className="text-red-500" />}
                    <p className={`font-bold text-lg ${status.isError ? 'text-red-400' : 'text-white'}`}>
                        {status.message}
                    </p>
                    {status.details && <p className="text-sm max-w-md text-zinc-400 font-mono bg-zinc-900/50 p-2 rounded-md">{status.details}</p>}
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

    