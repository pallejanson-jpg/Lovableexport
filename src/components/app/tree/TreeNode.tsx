'use client';
import React, { useState, useContext, useEffect } from 'react';
import { 
    Building2, Layers, DoorOpen, Package, ChevronRight, 
    Table as TableIcon, Box, Cuboid, View, BarChart2, Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AppContext } from '@/context/AppContext';
import { THEMES } from '@/lib/constants';

const TreeNode = ({ node, level = 0, onNodeClick, onActionClick, forceOpen }: { 
    node: any, 
    level?: number, 
    onNodeClick: (node: any) => void,
    onActionClick: (action: string, node: any) => void,
    forceOpen: boolean | null
}) => {
    const [isOpen, setIsOpen] = useState(false); // Set to false to be collapsed by default
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    useEffect(() => {
        if (forceOpen !== null) {
            setIsOpen(forceOpen);
        }
    }, [forceOpen]);


    const getIcon = (objectType: number, category: string) => {
        if (category === 'Building') return Building2;
        if (category === 'Building Storey') return Layers;
        if (category === 'Space') return DoorOpen;
        if (objectType === 4 || category === 'Door') return Package; // Assets / Doors
        return Building2; // Default for Sites/Complexes
    }
    
    const getColor = (objectType: number, category: string) => {
        if (category === 'Building') return 'text-blue-500';
        if (category === 'Building Storey') return 'text-amber-500';
        if (category === 'Space') return 'text-emerald-500';
        if (objectType === 4 || category === 'Door') return 'text-purple-500';
        return t.textSec; // Default
    }

    const hasChildren = node.children && node.children.length > 0;
    const isSpace = node.category === 'Space';

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const handleNodeClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onNodeClick(node);
    };
    
    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        // Future: Here you would open a custom context menu
        console.log("Context menu triggered for:", node.commonName);
    };

    const handleAction = (e: React.MouseEvent, action: string) => {
        e.stopPropagation();
        onActionClick(action, node);
    }

    const Icon = getIcon(node.objectType, node.category);
    const color = getColor(node.objectType, node.category);
    const nodeName = node.commonName || node.name || 'Unnamed';

    return (
        <div className="select-none" onContextMenu={handleContextMenu}>
            <div
                className={`group flex items-center gap-2 p-2 rounded-md ${t.hover} transition-colors cursor-pointer`}
                style={{ paddingLeft: `${level * 16 + (hasChildren ? 0 : 24)}px` }}
                onClick={handleNodeClick}
            >
                {hasChildren && (
                    <div onClick={handleToggle} className={`p-1 -ml-1 ${t.textSec} hover:${t.text} rounded-full`}>
                        <ChevronRight size={14} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                )}
                <Icon size={16} className={`${color} shrink-0`} />
                <span className={`truncate text-sm ${t.textSec} group-hover:${t.text}`}>{nodeName}</span>

                <div className="flex-1" />

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TooltipProvider>
                         {isSpace && (
                             <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-green-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, 'create_asset')}>
                                        <Plus size={14} />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>Create Asset</p></TooltipContent>
                            </Tooltip>
                         )}
                         <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-cyan-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, 'insights')}>
                                    <BarChart2 size={14} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Insights</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-sky-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, '2d')}>
                                    <Box size={14} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Show 2D</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-fuchsia-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, '3d')}>
                                    <Cuboid size={14} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Show 3D</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-rose-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, '360')}>
                                    <View size={14} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Show 360+</p></TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-6 w-6 ${t.textSec} hover:text-emerald-400 hover:bg-zinc-800`} onClick={(e) => handleAction(e, 'properties')}>
                                    <TableIcon size={14} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Show Properties</p></TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div>

            {isOpen && hasChildren && (
                <div className="animate-in slide-in-from-top-1 duration-200">
                    {node.children.map((child: any) => (
                        <TreeNode 
                            key={child.fmGuid} 
                            node={child} 
                            level={level + 1} 
                            onNodeClick={onNodeClick} 
                            onActionClick={onActionClick}
                            forceOpen={forceOpen}
                         />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TreeNode;
