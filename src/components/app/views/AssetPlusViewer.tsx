'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X as XIcon, Loader2, AlertTriangle, Info } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { ASSET_PLUS_CONFIG } from '@/lib/asset-plus-config';
import { getAssetPlusToken } from '@/services/asset-plus-service';

declare global {
    interface Window {
        assetplusviewer: any;
    }
}

type Status = {
    loading: boolean;
    message: string;
    isError: boolean;
    details: string[];
};

const AssetPlusViewer = ({ facility, onClose }: { facility: any, onClose: () => void }) => {
    const viewerRef = useRef<any>(null);
    const [status, setStatus] = useState<Status>({
        loading: true,
        message: 'Förbereder 3D-visare...',
        isError: false,
        details: []
    });

    const addStatusDetail = useCallback((detail: string, isError: boolean = false) => {
        setStatus(prev => ({
            ...prev,
            details: [...prev.details, detail],
            ...(isError && { isError: true, loading: false, message: 'Ett fel inträffade.' })
        }));
    }, []);

    useEffect(() => {
        let isMounted = true;
        let viewerInstance: any = null;
        let checkInterval: NodeJS.Timeout;

        const initViewer = async () => {
            if (!isMounted || !facility) return;
            
            addStatusDetail(`Startar för byggnad: ${facility.name} (FMGUID: ${facility.fmGuid})`);

            try {
                if (typeof window.assetplusviewer !== 'function') {
                    addStatusDetail("Väntar på att 3D-biblioteket ska laddas...", true);
                    let attempts = 0;
                    const maxAttempts = 40; // 10 seconds

                    checkInterval = setInterval(async () => {
                        attempts++;
                        if (typeof window.assetplusviewer === 'function') {
                            clearInterval(checkInterval);
                            addStatusDetail("Biblioteket laddat. Fortsätter initiering.");
                            await startViewer();
                        } else if (attempts >= maxAttempts) {
                            clearInterval(checkInterval);
                            throw new Error("window.assetplusviewer function not found after script load.");
                        }
                    }, 250);
                } else {
                   await startViewer();
                }

            } catch (error) {
                console.error("Failed to initialize Asset+ Viewer:", error);
                if (isMounted) {
                    addStatusDetail(error instanceof Error ? error.message : String(error), true);
                }
            }
        };

        const startViewer = async () => {
             const getAccessToken = async (): Promise<string> => {
                if (!isMounted) throw new Error("Komponenten avmonterades under token-hämtning");
                addStatusDetail("Hämtar säkerhetstoken från Asset+...");
                const token = await getAssetPlusToken();
                if (!token) {
                    throw new Error("Mottog en tom token från Asset+.");
                }
                if (!isMounted) throw new Error("Komponenten avmonterades efter token-hämtning");
                addStatusDetail("Säkerhetstoken mottagen.");
                return token;
            };

            let modelsLoaded = false;
            const loadTimeout = setTimeout(() => {
                if (isMounted && !modelsLoaded) {
                    addStatusDetail(`Timeout: Kunde inte ladda 3D-modeller inom 30 sekunder.`, true);
                    addStatusDetail(`Kontrollera nätverksanslutningen och att FMGUID: ${facility.fmGuid} har 3D-modeller i Asset+.`, true);
                }
            }, 30000);
            
            try {
                addStatusDetail("Anropar 'assetplusviewer' för att skapa instans...");
                viewerInstance = await window.assetplusviewer(
                    ASSET_PLUS_CONFIG.apiUrl,
                    ASSET_PLUS_CONFIG.subscriptionKey,
                    getAccessToken,
                    (items: any[], added: any[], removed: any[]) => { },
                    (fmGuids: string[], added: any[], removed: any[]) => { },
                    (models: any[]) => {
                        modelsLoaded = true;
                        clearTimeout(loadTimeout);
                        if (isMounted) {
                            const modelNames = models.map(m => m.name).join(', ') || 'Inga';
                            addStatusDetail(`Modeller färdigladdade! Visar: ${modelNames}`);
                            setStatus(prev => ({ ...prev, loading: false, message: 'Modeller laddade!' }));
                        }
                    },
                    async (itemId: string) => true,
                    async (fmGuid: string) => true
                );
    
                if (!isMounted || !viewerInstance) {
                    throw new Error('Kunde inte skapa en instans av 3D-visaren.');
                };
    
                viewerRef.current = viewerInstance;
                addStatusDetail(`Visar-instans skapad. Anropar 'setAvailableModelsByFmGuid' med FMGUID: ${facility.fmGuid}`);
                await viewerInstance.setAvailableModelsByFmGuid(facility.fmGuid);
            } catch(e) {
                 if (isMounted) {
                    addStatusDetail(e instanceof Error ? e.message : String(e), true);
                }
            }
        }

        initViewer();

        return () => {
            isMounted = false;
            if(checkInterval) clearInterval(checkInterval);
            if (viewerRef.current?.clearData) {
                try {
                    viewerRef.current.clearData();
                } catch (e) {
                    console.error("Fel vid nedmontering av visare:", e);
                }
            }
            viewerRef.current = null;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [facility?.fmGuid, facility?.name, addStatusDetail]);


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
                            <p key={index} className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{`> ${detail}`}</p>
                        ))}
                    </div>
                 </div>
            )}

            <div className="dx-viewport flex-1 h-full w-full">
                <div
                    id="AssetPlusViewer"
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        flex: '1 0 auto',
                        backgroundImage: 'radial-gradient(90% 100% at center top, rgb(236, 236, 236), rgb(42, 42, 50))'
                    }}
                >
                </div>
            </div>
        </div>
    );
};

export default AssetPlusViewer;
