'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X as XIcon, Loader2, AlertTriangle, Info } from 'lucide-react';
import { AppButton } from '../common/AppButton';

type StatusType = 'loading' | 'ready' | 'error';

const XeokitViewer = ({ onClose }: { onClose: () => void }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<any>(null);
    const [log, setLog] = useState<string[]>([]);
    const [status, setStatus] = useState<StatusType>('loading');
    const [statusMessage, setStatusMessage] = useState('Laddar 3D-motor...');

    const addLog = useCallback((message: string, isError = false) => {
        console.log(message);
        setLog(prev => [...prev, message]);
        if (isError) {
            setStatus('error');
            setStatusMessage('Ett fel inträffade vid laddning.');
        }
    }, []);

    useEffect(() => {
        let isMounted = true;
        let checkInterval: NodeJS.Timeout;

        addLog('Startar Xeokit-visaren...');

        const initViewer = async () => {
            if (!isMounted || viewerRef.current || !canvasRef.current) return;

            try {
                // The global window.xeokit object is attached by the script loaded in layout.tsx
                const { Viewer, XKTLoaderPlugin } = (window as any).xeokit;

                addLog('Xeokit-bibliotek hittat på window-objektet.');
                setStatusMessage('Initierar 3D-miljö...');

                const viewer = new Viewer({
                    canvasId: "xeokit-canvas",
                    transparent: true,
                });
                viewerRef.current = viewer;

                viewer.camera.eye = [-3.933, 2.855, 27.018];
                viewer.camera.look = [4.400, 3.724, 8.899];
                viewer.camera.up = [-0.018, 0.999, 0.039];

                addLog('Viewer-instans skapad och kamera positionerad.');
                
                setStatus('ready');
                setStatusMessage('Visaren är redo. Ingen modell är laddad.');
                addLog('Datainhämtning från Asset+ är avsiktligt pausad.');

            } catch (error: any) {
                addLog(`Fel vid initiering av viewer: ${error.message}`, true);
            }
        };

        // Poll to see if the script has loaded
        checkInterval = setInterval(() => {
            if ((window as any).assetPlusViewerLoaded) {
                clearInterval(checkInterval);
                initViewer();
            } else {
                addLog('Väntar på att Xeokit-skriptet ska signalera "onLoad"...');
            }
        }, 250); // Check every 250ms

        // Timeout for loading
        const timeout = setTimeout(() => {
            if (!viewerRef.current) {
                clearInterval(checkInterval);
                if(isMounted) {
                    addLog('Fel: Timeout vid väntan på att Xeokit skulle laddas.', true);
                }
            }
        }, 10000); // 10 second timeout

        return () => {
            isMounted = false;
            clearInterval(checkInterval);
            clearTimeout(timeout);
            if (viewerRef.current) {
                addLog('Förstör Viewer-instans.');
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [addLog]);

    const getLogColor = (logMessage: string) => {
        if (logMessage.toLowerCase().startsWith('fel:')) return 'text-red-400';
        if (logMessage.toLowerCase().includes('hittat') || logMessage.toLowerCase().includes('skapad') || logMessage.toLowerCase().includes('redo')) return 'text-green-400';
        return 'text-zinc-400';
    };
    
    return (
        <div className="w-full h-full bg-black relative flex flex-col">
            <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/70 to-transparent">
                <h3 className="text-white font-bold text-lg">3D Viewer</h3>
                <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                </AppButton>
            </header>

            {status !== 'ready' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-900/95 text-white gap-4 p-4 text-center">
                    {status === 'loading' && <Loader2 className="animate-spin text-blue-400" size={32} />}
                    {status === 'error' && <AlertTriangle size={40} className="text-red-500" />}
                    <p className={`font-bold text-xl ${status === 'error' ? 'text-red-400' : 'text-white'}`}>
                        {statusMessage}
                    </p>
                    <div className="bg-black/30 rounded-lg p-4 max-w-lg w-full text-left text-xs font-mono space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
                        <p className="text-zinc-400 border-b border-zinc-700 pb-1 mb-2 font-sans font-bold flex items-center gap-2">
                            <Info size={14} /> Laddningslogg:
                        </p>
                        {log.map((entry, index) => (
                            <p key={index} className={`flex gap-2 items-start ${getLogColor(entry)}`}>
                                <span>{'>'}</span>
                                <span className="flex-1">{entry}</span>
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
