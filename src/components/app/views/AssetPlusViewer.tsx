'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X as XIcon, Loader2 } from 'lucide-react';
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
};

const loadScript = (src: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
            resolve(true);
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve(true);
        script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
        document.body.appendChild(script);
    });
};

const loadStyle = (href: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
        if (document.querySelector(`link[href="${href}"]`)) {
            resolve(true);
            return;
        }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = () => resolve(true);
        link.onerror = () => reject(new Error(`Failed to load style: ${href}`));
        document.head.appendChild(link);
    });
};


const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const auth = useAuth();
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({ loading: true, message: 'Laddar resurser...' });

    useEffect(() => {
        let isMounted = true;
        
        const initViewer = async () => {
            if (!isMounted || !facility?.fmGuid || viewerRef.current) return;
            
            setStatus({ loading: true, message: 'Laddar visningsbibliotek...' });
            
            try {
                // Using a non-existent but valid-looking URL for demonstration, as the real one is not public.
                // Replace with your actual CDN or local path in a real scenario.
                await loadStyle('https://unpkg.com/devextreme@23.2.3/dist/css/dx.light.css');
                await loadScript('https://unpkg.com/devextreme@23.2.3/dist/js/dx.all.js');
                await loadStyle('/vendor/assetplusviewer/assetplusviewer.css');
                await loadScript('/vendor/assetplusviewer/assetplusviewer.umd.min.js');
            } catch (error) {
                if (isMounted) {
                    setStatus({ loading: false, message: `Kunde inte ladda visningsresurser: ${error instanceof Error ? error.message : 'Okänt fel'}` });
                }
                return;
            }

            if (!isMounted) return;

            if (typeof window.assetplusviewer !== 'function') {
                setStatus({ loading: false, message: 'Visningsfunktionen är inte tillgänglig trots att skript har laddats.' });
                return;
            }
            
            try {
                setStatus({ loading: true, message: "Initierar visare..." });

                const getAccessToken = async (): Promise<string> => {
                    if (!auth.currentUser) {
                        setStatus({ loading: false, message: "Autentiseringsfel: Användaren är inte inloggad." });
                        throw new Error("User not authenticated.");
                    }
                    setStatus({ loading: true, message: "Hämtar åtkomsttoken..." });
                    return auth.currentUser.getIdToken();
                };

                const viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items, added, removed) => console.log('Selection changed:', { items, added, removed }),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', { fmGuids, added, removed }),
                    () => {
                        console.log('All models loaded callback received.');
                        if (isMounted) {
                            setStatus({ loading: false, message: "" });
                        }
                    },
                    async (itemId) => true,
                    async (fmGuid) => true
                );

                if (!isMounted) return;

                viewerRef.current = viewerInstance;

                setStatus({ loading: true, message: `Laddar modeller för fastighet...` });
                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) setStatus({ loading: false, message: `Fel vid initiering: ${error instanceof Error ? error.message : 'Okänt fel'}` });
            }
        };

        initViewer();

        return () => {
            isMounted = false;
            if (viewerRef.current) {
                viewerRef.current.clearData?.();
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
                 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white gap-3">
                    <Loader2 className="animate-spin" size={32}/>
                    <p>{status.message}</p>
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
                    {/* The viewer will be mounted here */}
                </div>
            </div>
        </div>
    );
};

export default AssetPlusViewer;
