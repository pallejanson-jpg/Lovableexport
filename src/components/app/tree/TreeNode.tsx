'use client';
import React, { useState, useEffect } from 'react';
import { Building2, Layers, DoorOpen, Cuboid, ChevronRight, Globe, FileText } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';

const TreeNode = ({ node, level = 0, theme, onShowProperties, onShowMap }: {node: any, level?: number, theme: Record<string,string>, onShowProperties: (node:any)=>void, onShowMap: (node:any)=>void}) => {
    const [isOpen, setIsOpen] = useState(level === 0 || !!node.forceOpen);
    
    useEffect(() => { 
        if(node.forceOpen) setIsOpen(true); 
    }, [node.forceOpen]);
    
    if (!node) return null;
    
    const getIcon = () => {
        switch (node.type) {
            case 'building':
                return <Building2 size={14} className="text-blue-500"/>;
            case 'level':
                return <Layers size={14} className="text-green-600"/>;
            case 'space':
                return <DoorOpen size={14} className="text-orange-500"/>;
            case 'asset':
                return <Cuboid size={14} className="text-purple-500"/>;
            default:
                return <Cuboid size={14} className="text-gray-500"/>;
        }
    };

    const hasChildren = node.children && node.children.length > 0;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if(hasChildren) {
            setIsOpen(!isOpen);
        }
    };

    return (
        <div className="select-none">
            <div 
                className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-zinc-800/50 transition-colors text-xs group border-b border-transparent hover:border-zinc-800`} 
                style={{ paddingLeft: `${level * 1.25}rem` }} 
                onClick={handleToggle}
            >
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                    {hasChildren ? (
                        <ChevronRight size={14} className={`text-zinc-500 transition-transform shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
                    ) : <span className="w-3.5 shrink-0" />}
                    {getIcon()}
                    <span className={`truncate font-medium ${level === 0 ? 'text-white' : 'text-zinc-300'}`}>{String(node.name || 'Unnamed')}</span>
                </div>
                
                <div className="flex items-center gap-1 pl-2">
                    {node.coordinates && onShowMap && (
                         <Button variant="ghost" className="h-6 w-6 p-0 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10" onClick={(e) => { e.stopPropagation(); onShowMap(node); }} title="Visa på karta">
                            <Globe size={14} />
                        </Button>
                    )}
                    <Button variant="ghost" className="h-6 w-6 p-0 text-zinc-400 hover:text-white hover:bg-zinc-700" onClick={(e) => { e.stopPropagation(); onShowProperties(node); }} title="Visa egenskaper">
                        <FileText size={14} />
                    </Button>
                </div>
            </div>
            {isOpen && hasChildren && (
                <div className="border-l border-zinc-800 ml-3">
                    {node.children.map((child: any) => <TreeNode key={child.id} node={child} level={level + 1} theme={theme} onShowProperties={onShowProperties} onShowMap={onShowMap} />)}
                </div>
            )}
        </div>
    );
};

export default TreeNode;
