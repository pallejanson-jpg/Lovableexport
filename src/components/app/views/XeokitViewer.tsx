'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X as XIcon, Loader2, AlertTriangle, Info } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { useScript } from '@/hooks/use-script';

declare global {
    interface Window {
        xeokit: any;
    }
}

type StatusType = 'loading' | 'ready' | 'error';

const XeokitViewer = ({ onClose }: { onClose: () => void }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<any>(null);
    const [log, setLog] = useState<string[]>([]);
    const [statusMessage, setStatusMessage] = useState('Förbereder 3D-visare...');
    const scriptStatus = useScript('https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk/dist/xeokit-sdk.es.min.js', 'module');

    const addLog = useCallback((message: string, isError = false) => {
        console.log(message);
        setLog(prev => [...prev, message]);
        if (isError) {
            setStatusMessage('Ett fel inträffade vid laddning.');
        }
    }, []);

    useEffect(() => {
        let viewer: any;
        if (scriptStatus === 'loading') {
            addLog('Startar Xeokit-visaren...');
            setStatusMessage('Laddar 3D-motor...');
        } else if (scriptStatus === 'error') {
            addLog('Fel: Skriptet för Xeokit kunde inte laddas.', true);
        } else if (scriptStatus === 'ready') {
            addLog('Xeokit-bibliotek laddat framgångsrikt!');
            
            if (!window.xeokit?.Viewer) {
                 addLog('Fel: window.xeokit.Viewer är inte tillgänglig efter att skriptet laddats.', true);
                 return;
            }

            try {
                addLog('Skapar en ny Viewer-instans...');
                setStatusMessage('Initierar 3D-miljö...');
                
                viewer = new window.xeokit.Viewer({
                    canvasId: "xeokit-canvas",
                    transparent: true,
                });
                viewerRef.current = viewer;
                addLog('Viewer-instans skapad.');

                viewer.camera.eye = [-3.933, 2.855, 27.018];
                viewer.camera.look = [4.400, 3.724, 8.899];
                viewer.camera.up = [-0.018, 0.999, 0.039];
                addLog('Kamera positionerad.');
                
                setStatusMessage('Visaren är redo. Ingen modell är laddad.');
                addLog('Visaren är redo. Datainhämtning från Asset+ är avsiktligt pausad.');

            } catch (error: any) {
                console.error("Failed to initialize Xeokit Viewer:", error);
                addLog(`Fel: ${error.message || String(error)}`, true);
            }
        }
        
        return () => {
            if (viewerRef.current) {
                addLog('Förstör Viewer-instans.');
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [scriptStatus, addLog]);

    const getLogColor = (logMessage: string) => {
        if (logMessage.toLowerCase().startsWith('fel:')) return 'text-red-400';
        if (logMessage.toLowerCase().includes('framgångsrikt') || logMessage.toLowerCase().includes('skapad') || logMessage.toLowerCase().includes('redo')) return 'text-green-400';
        return 'text-zinc-300';
    };
    
    const overallStatus: StatusType = scriptStatus === 'ready' && !log.some(l => l.startsWith('Fel:')) ? 'ready' : scriptStatus === 'error' || log.some(l => l.startsWith('Fel:')) ? 'error' : 'loading';


    return (
        <div className="w-full h-full bg-black relative flex flex-col">
            <header className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/70 to-transparent">
                <h3 className="text-white font-bold text-lg">3D Viewer</h3>
                <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-0 bg-black/30 hover:bg-black/60 backdrop-blur-sm rounded-full text-white">
                    <XIcon size={20} />
                </AppButton>
            </header>

            {overallStatus !== 'ready' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-zinc-900/95 text-white gap-4 p-4 text-center">
                    {overallStatus === 'loading' && <Loader2 className="animate-spin text-blue-400" size={32} />}
                    {overallStatus === 'error' && <AlertTriangle size={40} className="text-red-500" />}
                    <p className={`font-bold text-xl ${overallStatus === 'error' ? 'text-red-400' : 'text-white'}`}>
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
