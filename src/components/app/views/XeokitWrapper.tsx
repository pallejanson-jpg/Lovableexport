'use client';
import React, { useRef, useEffect, useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Viewer, XKTLoaderPlugin } from "@xeokit/xeokit-sdk";

const XeokitWrapper = ({ models }: { models: { id: string, src: string }[] }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<Viewer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!canvasRef.current) return;

        const viewer = new Viewer({
            canvasId: "xeokit-canvas",
            transparent: true,
        });
        viewerRef.current = viewer;

        const xktLoader = new XKTLoaderPlugin(viewer);

        const loadModels = async () => {
            setLoading(true);
            setError(null);

            if (!models || models.length === 0) {
                setLoading(false);
                setError("No models were provided to the viewer.");
                return;
            }

            try {
                let firstModelLoaded = false;
                xktLoader.on("loaded", (model) => {
                    if (!firstModelLoaded) {
                        viewer.cameraFlight.flyTo(model);
                        firstModelLoaded = true;
                    }
                });

                const modelPromises = models.map(model => xktLoader.load(model));
                await Promise.all(modelPromises);

            } catch (e: any) {
                console.error("Error loading XKT models:", e);
                setError(e.message || "An unknown error occurred while loading models.");
            } finally {
                setLoading(false);
            }
        };

        loadModels();

        return () => {
            if (viewerRef.current) {
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [models]); // Rerun effect if models array changes

    return (
        <div className="w-full h-full relative bg-zinc-800">
            <canvas id="xeokit-canvas" ref={canvasRef} className="w-full h-full"></canvas>
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/50 text-white gap-2">
                    <Loader2 className="animate-spin" size={32} />
                    <span>Laddar modeller...</span>
                </div>
            )}
            {error && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/50 text-white p-4 text-center gap-2">
                    <AlertTriangle size={32} />
                    <span className="font-bold">Kunde inte ladda modell</span>
                    <span className="text-xs">{error}</span>
                </div>
            )}
        </div>
    );
};

export default XeokitWrapper;
