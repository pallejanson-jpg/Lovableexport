'use client';
import React, { useRef, useEffect, useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Viewer, XKTLoaderPlugin } from "@xeokit/xeokit-sdk";

// --- SINGLETON PATTERN ---
// By declaring the viewer and loader instances outside the component,
// we ensure they are created only ONCE for the entire application lifecycle.
// This is the key to preventing race conditions on component re-mount/unmount.
let viewer: Viewer | null = null;
let xktLoader: XKTLoaderPlugin | null = null;
// --- END SINGLETON PATTERN ---

const XeokitWrapper = ({ models }: { models: { id: string, src: string }[] }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!canvasRef.current) {
            return;
        }

        // --- INITIALIZATION ---
        // Initialize the viewer and loader only if they don't already exist.
        if (!viewer) {
            viewer = new Viewer({
                canvasId: "xeokit-canvas",
                transparent: true,
            });
        }
        
        if (!xktLoader) {
            xktLoader = new XKTLoaderPlugin(viewer);
        }
        // --- END INITIALIZATION ---

        if (!xktLoader || !viewer) {
            setError("Viewer or loader could not be initialized.");
            setLoading(false);
            return;
        }

        let firstModelLoaded = false;
        const listener = xktLoader.on("loaded", (model: any) => {
            if (!firstModelLoaded) {
                viewer?.cameraFlight.flyTo(model);
                firstModelLoaded = true;
            }
        });

        const loadModels = async (loader: XKTLoaderPlugin) => {
            setLoading(true);
            setError(null);
            
            // Clear previous models before loading new ones
            viewer?.scene.clear();

            if (!models || models.length === 0) {
                setLoading(false);
                setError("No models were provided to the viewer.");
                return;
            }

            try {
                // IMPORTANT FIX: Use .map() to extract just the 'src' URL from each model object.
                // The loader expects an array of strings (URLs), not an array of objects.
                const modelSrcs = models.map(model => model.src);
                const modelPromises = modelSrcs.map(src => loader.load(src));
                await Promise.all(modelPromises);

            } catch (e: any) {
                console.error("Error loading XKT models:", e);
                setError(e.message || "An unknown error occurred while loading models.");
            } finally {
                setLoading(false);
            }
        };

        loadModels(xktLoader);

        // --- CLEANUP ---
        // The cleanup function now ONLY clears the models and detaches the listener.
        // It DOES NOT destroy the viewer instance, which prevents the race condition.
        return () => {
            if (xktLoader) {
                xktLoader.off(listener);
            }
        };
    }, [models]); // Rerun effect ONLY if the list of models changes.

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
