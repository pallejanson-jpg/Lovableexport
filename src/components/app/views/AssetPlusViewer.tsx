'use client';

import React, { useEffect, useRef } from 'react';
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

const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const auth = useAuth();
    const viewerRef = useRef<any>(null);
    const [isLoading, setIsLoading] = React.useState(true);

    useEffect(() => {
        let isMounted = true;
        
        const initViewer = async () => {
            if (!isMounted || !facility?.fmGuid) return;

            setIsLoading(true);

            try {
                const getAccessToken = async (): Promise<string> => {
                    // This function now has access to the `auth` object from the hook's scope
                    if (!auth.currentUser) {
                        console.error("User not authenticated for Asset+ Viewer.");
                        throw new Error("User not authenticated.");
                    }
                    return auth.currentUser.getIdToken();
                };

                const viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items, added, removed) => console.log('Selection changed:', { items, added, removed }),
                    (fmGuids, added, removed) => console.log('FMGUIDs changed:', { fmGuids, added, removed }),
                    () => {
                        console.log('All models loaded');
                        if (isMounted) setIsLoading(false);
                    },
                    async (itemId) => true, // isItemIdEditableCallback
                    async (fmGuid) => true  // isFmGuidEditableCallback
                );

                if (!isMounted) return;

                viewerRef.current = viewerInstance;

                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) setIsLoading(false);
            }
        };

        // Poll for the existence of the assetplusviewer function
        const intervalId = setInterval(() => {
            if (typeof window.assetplusviewer === 'function') {
                clearInterval(intervalId);
                initViewer();
            } else {
                 console.log("Asset+ viewer function not available yet. Retrying...");
            }
        }, 100); // Check every 100ms

        return () => {
            isMounted = false;
            clearInterval(intervalId); // Clear interval on unmount
            viewerRef.current?.clearData?.();
            viewerRef.current = null;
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
            
            {isLoading && (
                 <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white gap-3">
                    <Loader2 className="animate-spin" size={32}/>
                    <p>Laddar 3D-modell...</p>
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
