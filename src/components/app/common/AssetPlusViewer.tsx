'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertTriangle, CheckCircle, X as XIcon, Upload } from 'lucide-react';
import { AppButton } from '@/components/app/common/AppButton';

import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';

const AssetPlusViewer = ({ onClose }: { onClose: () => void }) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState('loading');
    const [statusMessage, setStatusMessage] = useState('Laddar isolerad värdmiljö...');
    const [log, setLog] = useState<string[]>([]);

    const addLog = (message: string) => {
        setTimeout(() => setLog(prev => [...prev, message]), 0);
    };

    const handleFileUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        addLog(`REACT: Lokal fil vald: ${file.name}`);
        const fileUrl = URL.createObjectURL(file);
        iframeRef.current?.contentWindow?.postMessage({ command: 'LOAD_LOCAL_XKT', url: fileUrl }, '*');

        event.target.value = '';
    };

    useEffect(() => {
        const FMGUID = 'cc27795e-f6b6-4ee3-841b-3e5634f69b54';

        const handleMessage = async (event: MessageEvent) => {
            const { type, message, status: newStatus } = event.data;

            if (type === 'log') {
                addLog(message);
            } else if (type === 'status') {
                if(newStatus) setStatus(newStatus);
                if(message) setStatusMessage(message);

                // KORREKT LOGIK: Vänta på den explicita signalen 'script_ready'
                if (newStatus === 'script_ready') {
                    addLog("REACT: Mottagen bekräftelse att viewer-skriptet är redo.");
                    addLog("REACT: Hämtar konfiguration och autentiseringstoken...");

                    const getAuthToken = async (): Promise<string | null> => {
                        try {
                            addLog("REACT: Försöker hämta JWT token från servern...");
                            const params = new URLSearchParams();
                            params.append('grant_type', 'password');
                            params.append('client_id', ASSET_PLUS_CONFIG.clientId);
                            params.append('username', ASSET_PLUS_CONFIG.username);
                            params.append('password', ASSET_PLUS_CONFIG.password);

                            const response = await fetch(ASSET_PLUS_CONFIG.tokenUrl, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded'
                                },
                                body: params
                            });

                            if (!response.ok) {
                                throw new Error(`Token-servern svarade med status ${response.status}`);
                            }

                            const data = await response.json();
                            addLog("REACT: Giltig JWT token har hämtats!");
                            return data.access_token;
                        } catch (error) {
                            const errorMessage = error instanceof Error ? error.message : String(error);
                            addLog(`REACT: KRITISKT FEL vid token-hämtning: ${errorMessage}`);
                            setStatus('error');
                            setStatusMessage('Kunde inte hämta autentiseringstoken.');
                            return null;
                        }
                    };
                    
                    const token = await getAuthToken();

                    if (token) {
                        addLog("REACT: Token och konfiguration redo. Skickar 'INIT_AND_LOAD' till Iframe.");
                        iframeRef.current?.contentWindow?.postMessage({
                            command: 'INIT_AND_LOAD',
                            fmguid: FMGUID,
                            authToken: token,
                            baseUrl: ASSET_PLUS_CONFIG.apiUrl,
                            apiKey: ASSET_PLUS_CONFIG.subscriptionKey
                        }, '*');
                    } else {
                         // Felhantering sker redan inuti getAuthToken
                    }
                }
            }
        };

        window.addEventListener('message', handleMessage);

        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    return (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 md:p-16">
            <div className="relative w-full h-full flex flex-col bg-gray-900 rounded-lg shadow-2xl overflow-hidden dx-viewport">
                <iframe 
                    ref={iframeRef}
                    src="/assetplus_host.html"
                    className="w-full h-full border-0 flex-grow"
                    title="Asset+ Viewer Host"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                ></iframe>

                <div className="absolute top-2 right-2 z-10">
                    <AppButton onClick={onClose} variant="ghost" className="h-10 w-10 p-2 text-white bg-black/40 hover:bg-white/20 rounded-full"><XIcon size={24}/></AppButton>
                </div>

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

export default AssetPlusViewer;
