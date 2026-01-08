'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertTriangle, Info, Download, CheckCircle, X } from 'lucide-react';
import { AppButton } from '@/components/app/common/AppButton'; 

interface AssetModel {
    id: string;
    name: string;
    src: string;
}

const XeokitWrapper = ({onClose}: {onClose?: ()=>void}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState('loading');
    const [statusMessage, setStatusMessage] = useState('Initierar 3D-motor...');
    const [log, setLog] = useState<string[]>([]);
    const [modelsToLoad, setModelsToLoad] = useState<AssetModel[]>([]);
    const [isOverlayVisible, setIsOverlayVisible] = useState(true);

    const addLog = (message: string) => {
        setLog(prev => [...prev, message]);
    };

    useEffect(() => {
        const FMGUID = 'a8fe5835-e293-4ba3-92c6-c7e36f675f23'; // Using a valid FMGUID with known models

        const initViewer = async () => {
            addLog('Initierar 3D-motor via Next.js...');
            try {
                const { Viewer, XKTLoaderPlugin } = await import('@xeokit/xeokit-sdk');
                addLog('3D-motor har laddats.');

                if (!canvasRef.current) throw new Error('Canvas-elementet är inte tillgängligt.');

                const viewer = new Viewer({ canvasElement: canvasRef.current, transparent: true });
                viewerRef.current = viewer;
                
                viewer.camera.eye = [-3.933, 2.855, -27.013];
                viewer.camera.look = [4.400, 0.000, -0.000];
                viewer.camera.up = [0.466, 0.844, 0.252];

                setStatusMessage('Hämtar modeller från Asset+...');
                addLog(`Anropar Asset+ API för byggnad: ${FMGUID}`);
                
                // IMPORTANT: Fetching REAL data from the Asset+ API now
                const response = await fetch(`/api/assetplus/models?fmguid=${FMGUID}`);
                 if (!response.ok) {
                    throw new Error(`Kunde inte hämta modeller från API: ${response.statusText}`);
                }
                
                const data = await response.json();
                const fetchedModels = data.models;

                if (!fetchedModels || fetchedModels.length === 0) {
                     addLog('Inga specifika modeller returnerades för FMGUID. Laddar standardmodell istället.');
                    const defaultModel = {
                        id: "defaultModel",
                        name: "Standard Duplex Model",
                        src: "/models/xkt/duplex/duplex.xkt" 
                    };
                    setModelsToLoad([defaultModel]);
                    setStatusMessage('Laddar standardmodell...');
                    loadModels([defaultModel], viewer);
                } else {
                    setModelsToLoad(fetchedModels);
                    addLog(`Hämtade ${fetchedModels.length} modeller.`);
                    setStatusMessage(`Laddar ${fetchedModels.length} modeller...`);
                    loadModels(fetchedModels, viewer);
                }

            } catch (error) {
                console.error(error);
                const errorMessage = error instanceof Error ? error.message : String(error);
                addLog(`Kritiskt fel: ${errorMessage}`);
                setStatus('error');
                setStatusMessage('Ett allvarligt fel uppstod.');
            }
        };

        const loadModels = (models: AssetModel[], viewer: any) => {
            const xktLoader = new (require('@xeokit/xeokit-sdk').XKTLoaderPlugin)(viewer);
            let loadedCount = 0;
            let hasError = false;

            if (models.length === 0) {
                setStatus('ready');
                setStatusMessage('Inga modeller att ladda.');
                return;
            }

            models.forEach((modelData: AssetModel) => {
                addLog(`Startar laddning av: ${modelData.name}`);
                const model = xktLoader.load({ id: modelData.id, src: modelData.src, edges: true });

                model.on("loaded", () => {
                    loadedCount++;
                    addLog(`Modell '${modelData.name}' har laddats.`);
                    if (loadedCount === models.length) {
                        if (!hasError) {
                            addLog('Alla modeller har laddats!');
                            setStatus('ready');
                            setStatusMessage('Modeller laddade');
                        } else {
                            addLog('Vissa modeller kunde inte laddas.');
                            setStatus('error');
                            setStatusMessage('Ett fel uppstod vid laddning.');
                        }
                    }
                });

                model.on("error", (e: any) => {
                    hasError = true;
                    loadedCount++;
                    addLog(`Fel vid laddning av '${modelData.name}': ${e.message || JSON.stringify(e)}`);
                    if (loadedCount === models.length) {
                        addLog('Vissa modeller kunde inte laddas.');
                        setStatus('error');
                        setStatusMessage('Ett fel uppstod vid laddning.');
                    }
                });
            });
        };

        initViewer();

        return () => {
            if (viewerRef.current) {
                addLog('Rensar viewer-instansen.');
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, []);

    return (
        <div className="relative w-full h-full">
            {onClose && (
                <AppButton 
                    onClick={onClose}
                    variant="ghost"
                    className="absolute top-4 right-4 z-20 h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white"
                >
                    <X size={20} />
                </AppButton>
            )}
            <canvas id="xeokit-canvas" ref={canvasRef} className={`w-full h-full absolute top-0 left-0 transition-opacity duration-500 ${isOverlayVisible ? 'opacity-30' : 'opacity-100'}`}></canvas>
            {isOverlayVisible && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-900/80 backdrop-blur-sm text-white gap-4 p-4 text-center">
                    <div className="bg-black/50 rounded-2xl p-6 max-w-lg w-full flex flex-col items-center gap-4 shadow-lg">
                        {status === 'loading' && <Loader2 className="animate-spin text-blue-400" size={32} />}
                        {status === 'error' && <AlertTriangle size={40} className="text-red-500" />}
                        {status === 'ready' && <CheckCircle size={40} className="text-green-500" />}
                        
                        <p className={`font-bold text-xl ${status === 'error' ? 'text-red-400' : 'text-white'}`}>
                            {statusMessage}
                        </p>
                        
                        <div className="bg-zinc-900/70 rounded-lg p-4 w-full text-left text-xs font-mono space-y-2 max-h-60 overflow-y-auto scrollbar-thin border border-zinc-700">
                            <p className="text-zinc-400 border-b border-zinc-700 pb-1 mb-2 font-sans font-bold flex items-center gap-2">
                                <Info size={14} /> Laddningslogg:
                            </p>
                            {log.map((entry, index) => (
                                <p key={index} className="text-zinc-300 whitespace-pre-wrap">- {entry}</p>
                            ))}
                        </div>

                        {modelsToLoad.length > 0 && (
                             <div className="bg-zinc-900/70 rounded-lg p-4 w-full text-left text-xs font-mono space-y-2 border border-zinc-700">
                                <p className="text-zinc-400 border-b border-zinc-700 pb-1 mb-2 font-sans font-bold flex items-center gap-2">
                                    <Download size={14} /> Modeller att ladda:
                                </p>
                                {modelsToLoad.map((model, index) => (
                                    <p key={index} className="text-zinc-300"> - {model.name} ({model.id})</p>
                                ))}
                            </div>
                        )}

                        {status !== 'loading' && (
                            <AppButton onClick={() => setIsOverlayVisible(false)} variant="primary" className="mt-4">
                                Gå till Viewer
                            </AppButton>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default XeokitWrapper;
