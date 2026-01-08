'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertTriangle, CheckCircle, X as XIcon, Upload } from 'lucide-react';
import { AppButton } from '@/components/app/common/AppButton';

import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { getAssetPlusToken } from '@/services/asset-plus-service';

const XeokitWrapper = ({ onClose }: { onClose?: () => void }) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState('loading');
    const [statusMessage, setStatusMessage] = useState('Laddar isolerad värdmiljö...');
    const [log, setLog] = useState<string[]>([]);

    const addLog = (message: string) => {
        // Use a timeout to ensure state updates are batched and don't cause race conditions
        setTimeout(() => setLog(prev => [...prev, message]), 0);
    };

    const handleFileUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        addLog(`REACT: Lokal fil vald: ${file.name}`);
        // This functionality is currently not implemented in the mock viewer,
        // but the UI hook is here for future implementation.
        log(`REACT: (Simulerad) Skickar ${file.name} till iframe...`);
    };

    useEffect(() => {
        // This is the FMGUID for "Akerselva Atrium", which we know has models in the mock viewer.
        const FMGUID = 'a8fe5835-e293-4ba3-92c6-c7e36f675f23'; 

        const handleMessage = async (event: MessageEvent) => {
            // Ensure the message is from our iframe
            if (event.source !== iframeRef.current?.contentWindow) {
                return;
            }

            const { type, message, status: newStatus } = event.data;

            if (type === 'log') {
                addLog(message);
            } else if (type === 'status') {
                if(newStatus) setStatus(newStatus);
                if(message) setStatusMessage(message);

                if (newStatus === 'script_ready') {
                    addLog("REACT: Mottagen bekräftelse att viewer-skriptet är redo.");
                    addLog("REACT: Hämtar konfiguration och autentiseringstoken...");

                    try {
                        addLog("REACT: Försöker hämta JWT token från servern...");
                        const token = await getAssetPlusToken();
                         if (!token) {
                            throw new Error("Hämtad token är ogiltig eller tom.");
                        }
                        addLog("REACT: Giltig JWT token har hämtats!");
                        
                        addLog("REACT: Token och konfiguration redo. Skickar 'INIT_AND_LOAD' till Iframe.");
                        iframeRef.current?.contentWindow?.postMessage({
                            command: 'INIT_AND_LOAD',
                            fmguid: FMGUID,
                            authToken: token,
                            baseUrl: ASSET_PLUS_CONFIG.apiUrl,
                            apiKey: ASSET_PLUS_CONFIG.subscriptionKey
                        }, '*');

                    } catch(error) {
                        const errorMessage = error instanceof Error ? error.message : String(error);
                        addLog(`REACT: KRITISKT FEL vid token-hämtning: ${errorMessage}`);
                        setStatus('error');
                        setStatusMessage('Kunde inte hämta autentiseringstoken.');
                    }
                }
            }
        };

        window.addEventListener('message', handleMessage);

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []); // Empty dependency array ensures this runs only once

    return (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 md:p-16">
            <div className="relative w-full h-full flex flex-col bg-gray-900 rounded-lg shadow-2xl overflow-hidden dx-viewport">
                <iframe 
                    ref={iframeRef}
                    src="/assetplus_host.html"
                    className="w-full h-full border-0 flex-grow"
                    title="Asset+ Viewer Host"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-downloads"
                ></iframe>

                {onClose && (
                    <div className="absolute top-2 right-2 z-10">
                        <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full"><XIcon size={24}/></AppButton>
                    </div>
                )}

                <input type="file" ref={fileInputRef} onChange={handleFileSelected} accept=".xkt" style={{ display: 'none' }} />

                <div className="absolute bottom-4 left-4 max-w-2xl w-full bg-black/60 backdrop-blur-md rounded-xl shadow-2xl text-white font-mono text-xs p-4 border border-white/10 z-10">
                    <div className="flex items-center gap-4 mb-3 pb-3 border-b border-white/20">
                        {status === 'loading' && <Loader2 className="animate-spin text-blue-400" size={24} />}
                        {status === 'error' && <AlertTriangle size={24} className="text-red-500" />}
                        {status === 'ready' && <CheckCircle size={24} className="text-green-500" />}
                        <div className="flex flex-col flex-grow min-w-0">
                            <p className={`font-sans text-sm font-bold ${status === 'error' ? 'text-red-400' : 'text-white'} truncate`}>
                                {statusMessage}
                            </p>
                            {status === 'error' && (
                                <p className="font-sans text-xs text-gray-400 mt-1">Modellen kunde inte laddas. Kontrollera loggen och försök ladda en lokal .xkt-fil.</p>
                            )}
                        </div>
                         {status === 'error' && (
                             <AppButton onClick={handleFileUploadClick} variant="primary" className="flex-shrink-0">
                                <Upload size={16} className="mr-2" />
                                Ladda .xkt...
                            </AppButton>
                        )}
                    </div>
                    
                    <div className="space-y-1 h-32 overflow-y-auto scrollbar-thin mt-2" style={{ scrollbarColor: 'rgba(255,255,255,0.2) transparent' }}>
                        {log.map((entry, index) => (
                            <p key={index} className="whitespace-pre-wrap text-white/80 leading-relaxed break-words">- {entry}</p>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default XeokitWrapper;
