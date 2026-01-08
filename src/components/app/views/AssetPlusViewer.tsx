'use client';
import React, { useContext } from 'react';
import { Loader2, AlertTriangle, X } from 'lucide-react';
import { AppContext } from '@/context/AppContext';
import { AppButton } from '../common/AppButton';
import { useToast } from '@/hooks/use-toast';

interface AssetPlusViewerProps {
    facility: any;
    onClose?: () => void;
}

const AssetPlusViewer: React.FC<AssetPlusViewerProps> = ({ facility, onClose }) => {
    const { appConfigs } = useContext(AppContext);
    const { toast } = useToast();

    const assetPlusConfig = appConfigs['asset_plus'];
    const baseUrl = assetPlusConfig?.url;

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
    
    if (!facility?.buildingBimObjectId) {
         return (
            <div className="w-full h-full flex flex-col items-center justify-center text-yellow-500 bg-yellow-900/20 p-4">
                <AlertTriangle size={48} />
                <h2 className="mt-4 text-xl font-bold">Inget objekt valt eller ID saknas</h2>
                <p className="mt-2 text-center">Välj en byggnad med ett giltigt 'buildingBimObjectId' för att ladda viewern.</p>
                {onClose && <AppButton onClick={onClose} variant="primary" className="mt-6">Stäng</AppButton>}
            </div>
        );
    }

    // Construct the final URL based on the example provided
    const viewerUrl = `${baseUrl.replace(/\/+$/, '')}/#/data-grid-3d/?buildingBimObjectId=${facility.buildingBimObjectId}`;

    return (
        <div className="relative w-full h-full bg-zinc-900">
            <iframe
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
};

export default AssetPlusViewer;
