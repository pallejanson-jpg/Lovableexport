'use client';
import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useToast } from "@/hooks/use-toast";
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { ScrollArea } from '@/components/app/common/ScrollArea';
import { Loader2 } from 'lucide-react';
import TreeNode from '@/components/app/tree/TreeNode';
import { AppContext } from '@/app/page';
import { THEMES } from '@/lib/constants';

interface NavigatorViewProps {
    onNodeClick: (node: any) => void;
    onShowMatrix: (node: any) => void;
    apiConfig: any;
}

const NavigatorView = ({ onNodeClick, onShowMatrix, apiConfig }: NavigatorViewProps) => {
    const [treeData, setTreeData] = useState<any[]>([]);
    const [isNavigatorLoading, setIsNavigatorLoading] = useState(false);
    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    const buildTree = (items: any[]) => {
        if (!items || items.length === 0) return [];
    
        const itemMap = new Map();
        const roots: any[] = [];
    
        // First pass: create a map of all items and initialize children arrays.
        for (const item of items) {
            itemMap.set(item.fmGuid, { ...item, children: [] });
        }
    
        // Second pass: build the tree by linking children to their parents.
        for (const item of itemMap.values()) {
            if (item.parentFmGuid && itemMap.has(item.parentFmGuid)) {
                const parent = itemMap.get(item.parentFmGuid);
                if (parent) {
                    parent.children.push(item);
                }
            } else if (item.category === 'Building') {
                // If it has no parent but is a building, it's a root.
                roots.push(item);
            }
        }
    
        // Sort children for each node
        for (const item of itemMap.values()) {
            if (item.children.length > 0) {
                // Sort levels/storeys numerically by designation if possible
                item.children.sort((a: any, b: any) => {
                    const nameA = a.commonName || a.name || "";
                    const nameB = b.commonName || b.name || "";
                    return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
                });
            }
        }
    
        // Sort root buildings alphabetically
        roots.sort((a, b) => (a.commonName || a.name || "").localeCompare(b.commonName || b.name || ""));
        
        return roots;
    };
    
    const fetchNavigatorData = useCallback(async () => {
        if (!apiConfig) {
            toast({
                variant: "destructive",
                title: "API Configuration Missing",
                description: "Cannot fetch navigator data without API config.",
            });
            return;
        }
        setIsNavigatorLoading(true);
        try {
            const navigatorObjects = await fetchAssetPlusData([
                ["category", "=", "Building"],
                "or",
                ["category", "=", "Building Storey"]
            ], apiConfig);
            const constructedTree = buildTree(navigatorObjects);
            setTreeData(constructedTree);
        } catch (e: any) {
            toast({
                variant: "destructive",
                title: "Navigator could not be loaded",
                description: e.message || 'Unknown error fetching navigator data',
            });
        } finally {
            setIsNavigatorLoading(false);
        }
    }, [toast, apiConfig]);

    useEffect(() => {
        fetchNavigatorData();
    }, [fetchNavigatorData]);

    return (
        <ScrollArea className="h-full p-4">
            <h2 className={`text-2xl font-bold tracking-tight ${t.text} mb-4`}>Navigator</h2>
            {isNavigatorLoading ? (
                <div className={`flex flex-col items-center justify-center h-64 gap-2 ${t.textSec}`}>
                    <Loader2 className="animate-spin text-blue-500" size={32} />
                    <span className="font-medium text-sm">Laddar navigator...</span>
                </div>
            ) : treeData.length > 0 ? (
                treeData.map(rootNode => (
                    <TreeNode 
                        key={rootNode.fmGuid} 
                        node={rootNode}
                        onNodeClick={onNodeClick}
                        onShowMatrix={onShowMatrix}
                     />
                ))
            ) : (
                <div className={`text-center ${t.textSec} p-10 text-sm`}>Inga objekt att visa i navigatorn.</div>
            )}
        </ScrollArea>
    );
};

export default NavigatorView;
