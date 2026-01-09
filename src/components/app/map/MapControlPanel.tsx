'use client';
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Layers, Tag } from 'lucide-react';

interface MapControlPanelProps {
    labelsVisible: boolean;
    tilesVisible: boolean;
    onToggleLabels: (visible: boolean) => void;
    onToggleTiles: (visible: boolean) => void;
}

const MapControlPanel: React.FC<MapControlPanelProps> = ({
    labelsVisible,
    tilesVisible,
    onToggleLabels,
    onToggleTiles,
}) => {
    return (
        <div className="absolute bottom-4 left-4 z-10 bg-zinc-900/80 backdrop-blur-md border border-zinc-700/80 rounded-lg p-3 shadow-2xl text-white">
            <div className="grid gap-3">
                <div className="flex items-center space-x-2">
                    <Switch
                        id="tiles-switch"
                        checked={tilesVisible}
                        onCheckedChange={onToggleTiles}
                        className="scale-90"
                    />
                    <Label htmlFor="tiles-switch" className="flex items-center gap-2 cursor-pointer text-xs">
                        <Layers size={14} /> 3D-Byggnader
                    </Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="labels-switch"
                        checked={labelsVisible}
                        onCheckedChange={onToggleLabels}
                        className="scale-90"
                    />
                    <Label htmlFor="labels-switch" className="flex items-center gap-2 cursor-pointer text-xs">
                        <Tag size={14} /> Etiketter
                    </Label>
                </div>
            </div>
        </div>
    );
};

export default MapControlPanel;
