
'use client';
import React, { useRef, useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';

export function InfiniteCanvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Center the initial view
    const { width, height } = canvas.getBoundingClientRect();
    setView(v => ({ ...v, x: -width / 2, y: -height / 2 }));

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { clientX, clientY, deltaY } = e;
      const { left, top } = canvas.getBoundingClientRect();
      const x = clientX - left;
      const y = clientY - top;
      const zoomFactor = 1 - deltaY * 0.001;
      
      setView(v => {
        const newZoom = Math.max(0.1, Math.min(5, v.zoom * zoomFactor));
        const newX = v.x + (x - v.x) * (1 - zoomFactor);
        const newY = v.y + (y - v.y) * (1 - zoomFactor);
        return { x: newX, y: newY, zoom: newZoom };
      });
    };

    let isPanning = false;
    let lastPos = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 1) return; // Middle mouse button for panning
      isPanning = true;
      lastPos = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPanning) return;
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      lastPos = { x: e.clientX, y: e.clientY };
      setView(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
    };

    const handleMouseUp = () => {
      isPanning = false;
      canvas.style.cursor = 'grab';
    };
    
    const handleMouseEnter = () => {
      canvas.style.cursor = 'grab';
    };
    
    const handleMouseLeave = () => {
      canvas.style.cursor = 'default';
    }

    canvas.addEventListener('wheel', handleWheel);
    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseenter', handleMouseEnter);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseenter', handleMouseEnter);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <Card 
      ref={canvasRef}
      className="w-full h-[75vh] flex items-center justify-center border-dashed border-2 overflow-hidden relative"
    >
        <div 
          className="absolute top-0 left-0 w-full h-full"
          style={{ 
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
            backgroundSize: `${40 * view.zoom}px ${40 * view.zoom}px`,
            backgroundImage:
              'radial-gradient(circle at 1px 1px, hsl(var(--border)) 1px, transparent 0)',
          }}
        >
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-muted-foreground">
                <h2 className="text-2xl font-headline">Gemini Canvas</h2>
                <p>Your collaborative space begins here.</p>
                <p className="text-xs mt-2">Use scroll to zoom and middle-click to pan.</p>
            </div>
        </div>
    </Card>
  );
}
