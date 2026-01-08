'use client';
import React, { useRef, useEffect, useState } from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

// This component is no longer used by AssetPlusViewer,
// but is kept for potential future use or reference.

const XeokitWrapper = ({ models }: { models: { id: string, src: string }[] }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // This component is effectively disabled as we are using the official Asset+ viewer.
        // The code is left here for reference.
        setLoading(false);
        setError("XeokitWrapper is deprecated. Use the official Asset+ viewer component.");
    }, [models]);

    return (
        <div className="w-full h-full relative bg-zinc-800">
            <canvas id="xeokit-canvas-deprecated" ref={canvasRef} className="w-full h-full"></canvas>
            {loading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/50 text-white gap-2">
                    <Loader2 className="animate-spin" size={32} />
                    <span>Laddar 3D-modeller...</span>
                </div>
            )}
            {error && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/50 text-white p-4 text-center gap-2">
                    <AlertTriangle size={32} />
                    <span className="font-bold">Komponent inaktiverad</span>
                    <span className="text-xs">{error}</span>
                </div>
            )}
        </div>
    );
};

export default XeokitWrapper;
