'use client';
import React, { useRef, useEffect, useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Viewer, XKTLoaderPlugin } from "@xeokit/xeokit-sdk";

const XeokitWrapper = ({ models }: { models: { id: string, src: string }[] }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const viewerRef = useRef<Viewer | null>(null);
    const xktLoaderRef = useRef<XKTLoaderPlugin | null>(null);

    useEffect(() => {
        if (!canvasRef.current) {
            return;
        }

        // Initialize viewer only once
        if (!viewerRef.current) {
            viewerRef.current = new Viewer({
                canvasId: "xeokit-canvas",
                transparent: true,
            });

            xktLoaderRef.current = new XKTLoaderPlugin(viewerRef.current);
        }

        const viewer = viewerRef.current;
        const xktLoader = xktLoaderRef.current;

        if (!xktLoader) {
            setError("XKT Loader could not be initialized.");
            return;
        }

        let firstModelLoaded = false;
        const listener = xktLoader.on("loaded", (model: any) => {
            if (!firstModelLoaded) {
                viewer.cameraFlight.flyTo(model);
                firstModelLoaded = true;
            }
        });

        const loadModels = async (loader: XKTLoaderPlugin) => {
            setLoading(true);
            setError(null);

            if (!models || models.length === 0) {
                setLoading(false);
                setError("No models were provided to the viewer.");
                return;
            }

            try {
                const modelPromises = models.map(model => loader.load(model));
                await Promise.all(modelPromises);
            } catch (e: any) {
                console.error("Error loading XKT models:", e);
                setError(e.message || "An unknown error occurred while loading models.");
            } finally {
                setLoading(false);
            }
        };

        loadModels(xktLoader);

        // Cleanup function
        return () => {
            if (xktLoader) {
                xktLoader.off(listener);
            }
            // We destroy the viewer when the component unmounts completely
            if (viewer) {
                // Clear all models before destroying, might help with cleanup
                viewer.scene.clear();
                viewer.destroy();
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
