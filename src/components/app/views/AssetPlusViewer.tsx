'use client';
import React from 'react';
import { X as XIcon } from 'lucide-react';
import { AppButton } from '../common/AppButton';

const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    if (!facility || !facility.fmGuid) {
        return (
            <div className="w-full h-48 flex items-center justify-center bg-zinc-900 text-zinc-500 rounded-lg">
                3D-modell kunde inte laddas. Fastighets-ID saknas.
            </div>
        );
    }
    
    // Construct the URL for the viewer
    const viewerUrl = `https://stage-demo-asset-plus.serviceworksglobal.cloud/asset-viewer?assetId=${facility.fmGuid}`;

    return (
        <div className="w-full h-full bg-black relative flex flex-col">
            <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/70 to-transparent">
                 <h3 className="text-white font-bold text-lg">3D Viewer: {facility.name}</h3>
                 <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                 </AppButton>
            </header>
            <iframe
                src={viewerUrl}
                className="w-full flex-1 border-0"
                title={`Asset+ 3D Viewer for ${facility.name}`}
                allow="fullscreen"
            />
        </div>
    );
};

export default AssetPlusViewer;
