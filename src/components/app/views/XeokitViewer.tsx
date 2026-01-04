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
    const [statusMessage, setStatusMessage] = useState('Förbereder 3D-visare...');

    const addLog = useCallback((message: string, isError = false) => {
        console.log(message);
        setLog(prev => [...prev, message]);
        if (isError) {
            setStatus('error');
            setStatusMessage('Ett fel inträffade vid laddning.');
        }
    }, []);

    useEffect(() => {
        addLog('Startar Xeokit-visaren...');
        let viewer: any;

        const initViewer = async () => {
            if (viewerRef.current || !canvasRef.current) {
                addLog('Fel: Viewer-instans finns redan eller canvas saknas.', true);
                return;
            }

            try {
                addLog('Importerar Xeokit-bibliotek från CDN som en modul...');
                const { Viewer, XKTLoaderPlugin } = await import("https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk/dist/xeokit-sdk.es.min.js");
                addLog('Xeokit-bibliotek importerat framgångsrikt.');

                setStatusMessage('Initierar 3D-miljö...');
                viewer = new Viewer({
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
                let errorMessage = error.message;
                if (error instanceof TypeError && error.message.includes('fetch')) {
                    errorMessage = `Nätverksfel vid hämtning av Xeokit-biblioteket. Kontrollera din internetanslutning och att CDN-länken är korrekt. Detaljer: ${error.message}`;
                }
                if (error.message.includes('__turbopack_context__')) {
                    errorMessage = `Turbopack-konflikt upptäckt. Next.js paketeringsverktyg stör den externa modulen. Detaljer: ${error.message}`;
                }
                addLog(`Fel: ${errorMessage}`, true);
            }
        };

        initViewer();

        return () => {
            if (viewerRef.current) {
                addLog('Förstör Viewer-instans.');
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [addLog]);

    const getLogColor = (logMessage: string) => {
        if (logMessage.toLowerCase().startsWith('fel:')) return 'text-red-400';
        if (logMessage.toLowerCase().includes('framgångsrikt') || logMessage.toLowerCase().includes('skapad') || logMessage.toLowerCase().includes('redo') || logMessage.toLowerCase().includes('hittat')) return 'text-green-400';
        return 'text-zinc-300';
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
