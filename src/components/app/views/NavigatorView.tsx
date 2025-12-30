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
        const itemMap = new Map();
        const roots: any[] = [];
    
        // Initialize map with all items and an empty children array
        items.forEach(item => {
            itemMap.set(item.fmGuid, { ...item, children: [] });
        });
    
        // Link children to their parents
        items.forEach(item => {
            const parentGuid = item.parentFmGuid;
            if (parentGuid && itemMap.has(parentGuid)) {
                const parentNode = itemMap.get(parentGuid);
                const childNode = itemMap.get(item.fmGuid);
                if (parentNode && childNode) {
                    parentNode.children.push(childNode);
                }
            } else if (item.category === 'Building') {
                 // If an item is a Building and has no mapped parent, it's a root
                 const rootNode = itemMap.get(item.fmGuid);
                 if (rootNode) roots.push(rootNode);
            }
        });
        
        // Sort children for each node
        itemMap.forEach(item => {
            if (item.children.length > 0) {
                item.children.sort((a: any, b: any) => {
                    const nameA = a.commonName || a.name || "";
                    const nameB = b.commonName || b.name || "";
                    return nameA.localeCompare(nameB, undefined, { numeric: true, sensitivity: 'base' });
                });
            }
        });

        // Sort root buildings alphabetically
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
