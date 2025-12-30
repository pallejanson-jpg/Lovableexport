'use client';
import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useToast } from "@/hooks/use-toast";
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { ScrollArea } from '@/components/app/common/ScrollArea';
import { Loader2, PanelTopClose, PanelBottomClose, Network } from 'lucide-react';
import TreeNode from '@/components/app/tree/TreeNode';
import { AppContext } from '@/app/page';
import { THEMES } from '@/lib/constants';
import { AppButton } from '../common/AppButton';

interface NavigatorViewProps {
    onNodeClick: (node: any) => void;
    onShowMatrix: (node: any) => void;
}

const NavigatorView = ({ onNodeClick, onShowMatrix }: NavigatorViewProps) => {
    const [treeData, setTreeData] = useState<any[]>([]);
    const [isNavigatorLoading, setIsNavigatorLoading] = useState(false);
    const [forceOpen, setForceOpen] = useState<boolean | null>(null);
    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    const buildTree = (items: any[]) => {
        const itemMap = new Map();
        items.forEach(item => {
            itemMap.set(item.fmGuid, { ...item, children: [] });
        });

        const roots: any[] = [];
        items.forEach(item => {
            const node = itemMap.get(item.fmGuid);
            let parentNode;

            if (item.category === 'Building Storey' && item.buildingCommonName) {
                // Find building by common name for storeys
                 const parentBuilding = items.find(b => (b.commonName || b.name) === item.buildingCommonName && b.category === 'Building');
                 if(parentBuilding) {
                    parentNode = itemMap.get(parentBuilding.fmGuid);
                 }
            } else if (item.category === 'Space' && item.levelFmGuid) {
                // Find storey by fmGuid for spaces
                parentNode = itemMap.get(item.levelFmGuid);
            }
            
            if (parentNode) {
                parentNode.children.push(node);
            } else if (item.category === 'Building') {
                roots.push(node);
            }
        });

        const sortChildren = (node: any) => {
            if (node.children && node.children.length > 0) {
                node.children.sort((a: any, b: any) => (a.commonName || a.name || '').localeCompare(b.commonName || b.name || '', undefined, { numeric: true }));
                node.children.forEach(sortChildren);
            }
        };

        roots.forEach(sortChildren);
        roots.sort((a,b) => (a.commonName || a.name || '').localeCompare(b.commonName || b.name || ''));

        return roots;
    };
    
    const fetchNavigatorData = useCallback(async () => {
        setIsNavigatorLoading(true);
        try {
            const navigatorObjects = await fetchAssetPlusData([
                ["category", "=", "Building"], "or",
                ["category", "=", "Building Storey"], "or",
                ["category", "=", "Space"]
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

    const handleActionClick = (action: string, node: any) => {
        console.log("Action:", action, "on node:", node.commonName);
        switch (action) {
            case 'properties':
                onShowMatrix(node);
                break;
            case 'insights':
                toast({ title: "Insights", description: `Showing insights for ${node.commonName}` });
                // Here you would navigate to an insights page for the node
                break;
            default:
                toast({ title: `Action: ${action}`, description: `Action '${action}' on ${node.commonName} is not yet implemented.` });
                break;
        }
    };
    
    const toggleAll = (open: boolean) => {
        setForceOpen(open);
        setTimeout(() => setForceOpen(null), 100); // Reset after a short delay
    };

    return (
        <ScrollArea className="h-full p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className={`text-2xl font-bold tracking-tight ${t.text} flex items-center gap-2`}><Network size={24} className="text-blue-500"/> Navigator</h2>
                <div className="flex items-center gap-1">
                    <AppButton onClick={() => toggleAll(false)} variant="ghost" title="Collapse All"><PanelTopClose size={16}/></AppButton>
                    <AppButton onClick={() => toggleAll(true)} variant="ghost" title="Expand All"><PanelBottomClose size={16}/></AppButton>
                </div>
            </div>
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
                        onActionClick={handleActionClick}
                        forceOpen={forceOpen}
                     />
                ))
            ) : (
                <div className={`text-center ${t.textSec} p-10 text-sm`}>Inga objekt att visa i navigatorn.</div>
            )}
        </ScrollArea>
    );
};

export default NavigatorView;
