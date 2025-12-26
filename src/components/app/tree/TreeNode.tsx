'use client';
import React, { useState, useEffect } from 'react';
import { Building2, Layers, DoorOpen, Package, ChevronRight, Table as TableIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const TreeNode = ({ node, level = 0, onShowMatrix, onNodeClick }: { node: any, level: number, onShowMatrix: (node: any) => void, onNodeClick: (node: any) => void }) => {
    const [isOpen, setIsOpen] = useState(level < 1 || !!node.forceOpen);

    useEffect(() => {
        if (node.forceOpen) {
            setIsOpen(true);
        }
    }, [node.forceOpen]);

    const isBuilding = node.type === 'building' || node.type === 'group';
    const isLevel = node.type === 'level';
    const isSpace = node.type === 'space';
    const isAsset = node.type === 'asset';
    const hasChildren = node.children && node.children.length > 0;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const handleNodeClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        // For buildings/groups, trigger the main node click (facility landing page)
        // For items without children (assets), also trigger the main click (edit modal)
        if (node.type === 'building' || node.type === 'group' || !hasChildren) {
          onNodeClick(node);
        } else {
          // For levels/spaces with children, toggle open/close
          setIsOpen(!isOpen);
        }
    };

    const Icon = isBuilding ? Building2 : isLevel ? Layers : isSpace ? DoorOpen : Package;
    const color = isBuilding ? 'text-blue-500' : isLevel ? 'text-amber-500' : isSpace ? 'text-emerald-500' : 'text-purple-500';

    return (
        <div className="select-none">
            <div
                className="group flex items-center gap-2 p-2 rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
                style={{ paddingLeft: `${level * 16 + (hasChildren ? 0 : 24)}px` }}
                onClick={handleNodeClick}
            >
                {hasChildren && (
                    <div onClick={handleToggle} className="p-1 -ml-1 text-zinc-500 hover:text-white rounded-full">
                        <ChevronRight size={14} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                )}
                <Icon size={16} className={`${color} shrink-0`} />
                <span className="truncate text-sm text-zinc-300 group-hover:text-white">{node.name || 'Unnamed'}</span>

                <div className="flex-1" />

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800" onClick={(e) => { e.stopPropagation(); onShowMatrix(node); }}>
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
                        <TreeNode key={child.id} node={child} level={level + 1} onShowMatrix={onShowMatrix} onNodeClick={onNodeClick} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TreeNode;
    
    