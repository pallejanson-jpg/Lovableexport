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
        const loadScript = (src: string, id: string) => {
            return new Promise((resolve, reject) => {
                if (document.getElementById(id)) {
                    resolve(true);
                    return;
                }
                const script = document.createElement('script');
                script.id = id;
                script.src = src;
                script.async = true;
                script.onload = () => resolve(true);
                script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
                document.body.appendChild(script);
            });
        };

        const loadStyle = (href: string, id: string) => {
            return new Promise((resolve, reject) => {
                if (document.getElementById(id)) {
                    resolve(true);
                    return;
                }
                const link = document.createElement('link');
                link.id = id;
                link.rel = 'stylesheet';
                link.href = href;
                link.onload = () => resolve(true);
                link.onerror = () => reject(new Error(`Failed to load style: ${href}`));
                document.head.appendChild(link);
            });
        };

        const initViewer = async () => {
            try {
                // Set required classes on body
                document.body.classList.add('dx-device-desktop', 'dx-device-generic', 'dx-theme-material', 'dx-theme-material-typography');
                document.body.style.height = '100%';
                document.body.style.margin = '0px';
                
                // Load from CDN instead of local files
                await loadStyle('https://assetplus.serviceworksglobal.com/dist/assetplusviewer.css', 'assetplusviewer-css');
                await loadScript('https://assetplus.serviceworksglobal.com/dist/assetplusviewer.umd.min.js', 'assetplusviewer-js');

                if (typeof window.assetplusviewer !== 'function') {
                    throw new Error("Asset+ viewer function not available.");
                }

                setIsLoading(true);

                const getAccessToken = async () => {
                    if (!auth.currentUser) {
                        // This might be called before user is available, so we wait briefly
                        await new Promise(resolve => setTimeout(resolve, 1000));
                         if (!auth.currentUser) {
                            console.error("User not authenticated for Asset+ Viewer.");
                            throw new Error("User not authenticated.");
                        }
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
                        setIsLoading(false);
                    },
                    async (itemId) => true, // isItemIdEditableCallback
                    async (fmGuid) => true  // isFmGuidEditableCallback
                );

                viewerRef.current = viewerInstance;

                if (facility && facility.fmGuid) {
                    await viewerInstance.assetViewer.setAvailableModelsByFmGuid(facility.fmGuid);
                }

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                setIsLoading(false);
            }
        };

        initViewer();

        return () => {
            // Cleanup: remove classes and potentially the viewer instance if possible
            document.body.classList.remove('dx-device-desktop', 'dx-device-generic', 'dx-theme-material', 'dx-theme-material-typography');
            document.body.style.height = '';
            document.body.style.margin = '';
            // Safely call clearData if it exists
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
