'use client';
import React, { useRef, useEffect, useState } from 'react';
import { Viewer, XKTLoaderPlugin } from "@xeokit/xeokit-sdk";
import { Loader2, AlertTriangle } from 'lucide-react';

const XeokitWrapper = ({ models }: { models: { id: string, src: string }[] }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [viewer, setViewer] = useState<Viewer | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const viewerInstance = new Viewer({
            canvasId: "xeokit-canvas",
            transparent: true,
        });

        setViewer(viewerInstance);

        return () => {
            if (viewerInstance) {
                viewerInstance.destroy();
            }
        };
    }, []);

    useEffect(() => {
        if (!viewer || !models || models.length === 0) return;

        setLoading(true);
        setError(null);

        const xktLoader = new XKTLoaderPlugin(viewer);
        let modelsLoaded = 0;
        let modelsErrored = 0;

        models.forEach(modelInfo => {
            console.log(`[Xeokit] Attempting to load model: ${modelInfo.id} from ${modelInfo.src}`);
            
            const model = xktLoader.load({
                id: modelInfo.id,
                src: modelInfo.src,
                edges: true,
            });

            model.on("loaded", () => {
                modelsLoaded++;
                console.log(`[Xeokit] Successfully loaded model: ${modelInfo.id}`);
                if (modelsLoaded + modelsErrored === models.length) {
                    setLoading(false);
                     if (modelsErrored > 0) {
                        setError(`Failed to load ${modelsErrored} model(s). Check console for details.`);
                    }
                    console.log(`[Xeokit] Finished loading. Success: ${modelsLoaded}, Errors: ${modelsErrored}`);
                }
            });

            model.on("error", (e: any) => {
                modelsErrored++;
                console.error(`[Xeokit] Error loading model ${modelInfo.id} from ${modelInfo.src}:`, e);
                if (modelsLoaded + modelsErrored === models.length) {
                    setLoading(false);
                    setError(`Failed to load ${modelsErrored} model(s). Check console for details.`);
                }
            });
        });

    }, [viewer, models]);


    return (
        <div className="w-full h-full relative bg-zinc-800">
            <canvas id="xeokit-canvas" ref={canvasRef} className="w-full h-full"></canvas>
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/50 text-white gap-2">
                    <Loader2 className="animate-spin" size={32} />
                    <span>Laddar 3D-modeller...</span>
                </div>
            )}
            {error && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/50 text-white p-4 text-center gap-2">
                    <AlertTriangle size={32} />
                    <span className="font-bold">Fel vid laddning av modell</span>
                    <span className="text-xs">{error}</span>
                </div>
            )}
        </div>
    );
};

export default XeokitWrapper;
