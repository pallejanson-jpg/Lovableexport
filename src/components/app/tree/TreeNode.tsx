'use client';
import React, { useState, useContext } from 'react';
import { Building2, Layers, DoorOpen, Package, ChevronRight, Table as TableIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AppContext } from '@/app/page';
import { THEMES } from '@/lib/constants';

const TreeNode = ({ node, level = 0, onShowMatrix, onNodeClick }: { node: any, level?: number, onShowMatrix: (node: any) => void, onNodeClick: (node: any) => void }) => {
    const [isOpen, setIsOpen] = useState(level < 1); // Open first level by default
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    const getIcon = (objectType: number, category: string) => {
        if (category === 'Building') return Building2;
        if (category === 'Building Storey') return Layers;
        if (objectType === 3) return DoorOpen;
        if (objectType === 4) return Package;
        // Default icon for Sites/Complexes or unknown types
        return Building2;
    }
    
    const getColor = (objectType: number, category: string) => {
        if (category === 'Building') return 'text-blue-500';
        if (category === 'Building Storey') return 'text-amber-500';
        if (objectType === 3) return 'text-emerald-500';
        if (objectType === 4) return 'text-purple-500';
        // Default color for Sites/Complexes
        return t.textSec;
    }

    const hasChildren = node.children && node.children.length > 0;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const handleNodeClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onNodeClick(node);
    };

    const Icon = getIcon(node.objectType, node.category);
    const color = getColor(node.objectType, node.category);
    const nodeName = node.commonName || node.name || 'Unnamed';

    return (
        <div className="select-none">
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

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className={`h-7 w-7 ${t.textSec} hover:text-emerald-400 hover:bg-zinc-800`} onClick={(e) => { e.stopPropagation(); onShowMatrix(node); }}>
                                    <TableIcon size={15} />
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
                        <TreeNode key={child.fmGuid} node={child} level={level + 1} onShowMatrix={onShowMatrix} onNodeClick={onNodeClick} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TreeNode;
