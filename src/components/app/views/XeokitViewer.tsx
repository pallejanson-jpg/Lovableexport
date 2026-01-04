'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X as XIcon, Loader2, AlertTriangle, Info } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import useScript from '@/hooks/use-script';

declare global {
    // Extend the Window interface
    interface Window {
        Viewer: any;
        XKTLoaderPlugin: any;
    }
}

type Status = {
    loading: boolean;
    message: string;
    isError: boolean;
    details: string[];
};

const XeokitViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({
        loading: true,
        message: 'Förbereder 3D-visare...',
        isError: false,
        details: [],
    });

    const scriptStatus = useScript("https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk/dist/xeokit-sdk.es.min.js");

    const addStatusDetail = useCallback((detail: string, type: 'info' | 'error' | 'success' = 'info') => {
        setStatus(prev => ({
            ...prev,
            details: [...prev.details, detail],
            ...(type === 'error' && { isError: true, loading: false, message: 'Ett fel inträffade.' }),
        }));
    }, []);

    useEffect(() => {
        let viewer: any;
        let isMounted = true;

        const initViewer = async () => {
            if (scriptStatus !== 'ready' || !isMounted || !facility || !canvasRef.current) {
                return;
            }
            
            setStatus({ loading: true, message: 'Initierar 3D-miljö...', isError: false, details: [] });
            addStatusDetail(`Startar för byggnad: ${facility.name} (FMGUID: ${facility.fmGuid})`);

            try {
                addStatusDetail('Xeokit-bibliotek laddat!', 'success');

                addStatusDetail('Skapar en ny Viewer-instans...');
                const { Viewer, XKTLoaderPlugin } = window;

                viewer = new Viewer({
                    canvasId: "xeokit-canvas",
                    transparent: true,
                });
                viewerRef.current = viewer;

                viewer.camera.eye = [-3.933, 2.855, 27.018];
                viewer.camera.look = [4.400, 3.724, 8.899];
                viewer.camera.up = [-0.018, 0.999, 0.039];
                addStatusDetail('Viewer-instans skapad och kamera positionerad.', 'success');

                addStatusDetail('Hämtar 3D-modeller från Asset+...');
                const models = await fetchAssetPlusData([
                    ["buildingFmGuid", "=", facility.fmGuid], 
                    "and", 
                    ["category", "=", "BIM Model"]
                ]);

                if (!models || models.length === 0) {
                    throw new Error(`Inga BIM-modeller (Category='BIM Model') hittades för FMGUID: ${facility.fmGuid}`);
                }

                addStatusDetail(`${models.length} modell(er) hittades i Asset+.`, 'success');

                const xktLoader = new XKTLoaderPlugin(viewer);

                for (const model of models) {
                    if (!model.xktFile) {
                        addStatusDetail(`Modell '${model.commonName}' saknar XKT-fil URL. Hoppar över.`, 'info');
                        continue;
                    }
                    addStatusDetail(`Laddar modell: ${model.commonName} från ${model.xktFile}`);
                    xktLoader.load({
                        id: model.fmGuid,
                        src: model.xktFile,
                        edges: true,
                    });
                }
                
                setStatus(prev => ({ ...prev, loading: false, message: 'Modeller laddade!' }));

            } catch (error: any) {
                console.error("Failed to initialize Xeokit Viewer:", error);
                if (isMounted) {
                    addStatusDetail(error.message || String(error), 'error');
                }
            }
        };
        
        if (scriptStatus === 'ready') {
            initViewer();
        } else if (scriptStatus === 'loading') {
            setStatus({ loading: true, message: 'Laddar 3D-bibliotek...', isError: false, details: [] });
        } else if (scriptStatus === 'error') {
            setStatus({ loading: false, message: 'Fel vid laddning av 3D-bibliotek', isError: true, details: ['Kunde inte ladda skriptet från CDN.'] });
        }


        return () => {
            isMounted = false;
            if (viewerRef.current) {
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [scriptStatus, facility?.fmGuid, facility?.name]);


    return (
        <div className="w-full h-full bg-black relative flex flex-col">
             <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/70 to-transparent">
                 <h3 className="text-white font-bold text-lg">3D Viewer: {facility.name}</h3>
                 <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                 </AppButton>
            </header>

            {(status.loading || status.isError) && (
                 <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-900/95 text-white gap-4 p-4 text-center">
                    {status.loading && <Loader2 className="animate-spin text-blue-400" size={32}/>}
                    {status.isError && <AlertTriangle size={40} className="text-red-500" />}
                    <p className={`font-bold text-xl ${status.isError ? 'text-red-400' : 'text-white'}`}>
                        {status.message}
                    </p>
                    <div className="bg-black/30 rounded-lg p-4 max-w-lg w-full text-left text-xs font-mono space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                        <p className="text-zinc-400 border-b border-zinc-700 pb-1 mb-2 font-sans font-bold flex items-center gap-2"><Info size={14}/>Laddningslogg:</p>
                        {status.details.map((detail, index) => (
                             <p key={index} className={`flex gap-2 items-start ${
                                detail.includes('Error') || detail.toLowerCase().includes('kunde inte') ? 'text-red-400' 
                                : detail.toLowerCase().includes('laddat') || detail.toLowerCase().includes('hittades') ? 'text-green-400'
                                : 'text-zinc-300'
                             }`}>
                                <span>{'>'}</span>
                                <span className="flex-1">{detail}</span>
                            </p>
                        ))}
                    </div>
                 </div>
            )}

            <canvas id="xeokit-canvas" ref={canvasRef} className="w-full h-full" style={{ backgroundImage: 'linear-gradient(lightblue, white)' }} />
        </div>
    );
};

export default XeokitViewer;
