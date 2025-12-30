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
}

const NavigatorView = ({ onNodeClick, onShowMatrix }: NavigatorViewProps) => {
    const [treeData, setTreeData] = useState<any[]>([]);
    const [isNavigatorLoading, setIsNavigatorLoading] = useState(false);
    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    const buildTree = (items: any[]) => {
        if (!items || items.length === 0) return [];
    
        const itemMap = new Map();
        const roots: any[] = [];
    
        // First pass: create a map of all items, initializing children arrays.
        items.forEach(item => {
            itemMap.set(item.fmGuid, { ...item, children: [] });
        });
    
        // Second pass: link children to their parents.
        itemMap.forEach(item => {
            const parentGuid = item.parentFmGuid;
            if (parentGuid && itemMap.has(parentGuid)) {
                const parent = itemMap.get(parentGuid);
                parent.children.push(item);
            } else if (item.category === 'Building') {
                // If it's a building and has no parent in the map, it's a root.
                roots.push(item);
            }
        });
    
        // Sort children for each node
        itemMap.forEach(item => {
            if (item.children.length > 0) {
                item.children.sort((a: any, b: any) => {
                    const nameA = a.commonName || a.name || "";
                    const nameB = b.commonName || b.name || "";
                    // Use localeCompare with numeric option for natural sorting of level names like "Plan 1", "Plan 10"
                    return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
                });
            }
        });
    
        // Sort root buildings alphabetically by name
        roots.sort((a, b) => {
            const nameA = a.commonName || a.name || "";
            const nameB = b.commonName || b.name || "";
            return nameA.localeCompare(nameB);
        });
        
        return roots;
    };
    
    const fetchNavigatorData = useCallback(async () => {
        setIsNavigatorLoading(true);
        try {
            const navigatorObjects = await fetchAssetPlusData([
                ["category", "=", "Building"],
                "or",
                ["category", "=", "Building Storey"]
            ]);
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
    }, [toast]);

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
