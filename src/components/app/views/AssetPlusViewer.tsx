'use client';
import React, { useContext, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { AppButton } from '../common/AppButton';
import { useToast } from '@/hooks/use-toast';

interface AssetPlusViewerProps {
    facility: any;
    onClose?: () => void;
}

export interface AssetPlusViewerRef {
    selectFmGuid: (fmGuid: string) => void;
}

const AssetPlusViewer = forwardRef<AssetPlusViewerRef, AssetPlusViewerProps>(({ facility, onClose }, ref) => {
    const { appConfigs } = useContext(AppContext);
    const { toast } = useToast();
    const iframeRef = useRef<HTMLIFrameElement>(null);

    const assetPlusConfig = appConfigs['asset_plus'];
    const baseUrl = assetPlusConfig?.url;

    // Expose the selectFmGuid function via the ref
    useImperativeHandle(ref, () => ({
        selectFmGuid(fmGuid: string) {
            if (iframeRef.current?.contentWindow) {
                iframeRef.current.contentWindow.postMessage({
                    type: 'SELECT_FMGUID',
                    payload: fmGuid,
                }, '*');
                 toast({
                    title: "Selecting Object",
                    description: `Requesting viewer to select FMGUID: ${fmGuid}`,
                });
            }
        },
    }));

    useEffect(() => {
        const handleIframeMessage = (event: MessageEvent) => {
            // Optional: Handle messages back from the iframe if needed in the future
            if (event.data.type === 'VIEWER_READY') {
                console.log("React Host: Received confirmation that viewer script is ready.");
                // You could automatically select an initial object here if needed
                 if (facility?.fmGuid) {
                    if (iframeRef.current?.contentWindow) {
                        iframeRef.current.contentWindow.postMessage({
                            type: 'SELECT_FMGUID',
                            payload: facility.fmGuid,
                        }, '*');
                    }
                }
            }
        };

        window.addEventListener('message', handleIframeMessage);
        return () => {
            window.removeEventListener('message', handleIframeMessage);
        };
    }, [facility]);

    if (!baseUrl) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-red-500 bg-red-900/20 p-4">
                <AlertTriangle size={48} />
                <h2 className="mt-4 text-xl font-bold">Asset+ URL är inte konfigurerad</h2>
                <p className="mt-2 text-center">Vänligen ange en giltig URL för Asset+ i applikationsinställningarna.</p>
                {onClose && <AppButton onClick={onClose} variant="primary" className="mt-6">Stäng</AppButton>}
            </div>
        );
    }
    
    if (!facility?.fmGuid) {
         return (
            <div className="w-full h-full flex flex-col items-center justify-center text-yellow-500 bg-yellow-900/20 p-4">
                <AlertTriangle size={48} />
                <h2 className="mt-4 text-xl font-bold">Inget objekt valt eller ID saknas</h2>
                <p className="mt-2 text-center">Välj en byggnad med ett giltigt 'fmGuid' för att ladda viewern.</p>
                {onClose && <AppButton onClick={onClose} variant="primary" className="mt-6">Stäng</AppButton>}
            </div>
        );
    }

    // Construct the URL without any specific object, as we will send it via postMessage
    const viewerUrl = `${baseUrl.replace(/\/+$/, '')}/#/data-grid-3d/`;

    return (
        <div className="relative w-full h-full bg-zinc-900">
            <iframe
                ref={iframeRef}
                src={viewerUrl}
                className="w-full h-full border-0"
                title="Asset+ Viewer"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
            {onClose && (
                <div className="absolute top-2 right-2 z-10">
                    <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full">
                        <X size={24} />
                    </AppButton>
                </div>
            )}
        </div>
    );
});

AssetPlusViewer.displayName = 'AssetPlusViewer';

export default AssetPlusViewer;
