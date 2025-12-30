'use client';
import React, { useState, useContext, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from '@/components/app/common/ScrollArea';
import { Loader2, PanelTopClose, PanelBottomClose, Network } from 'lucide-react';
import TreeNode from '@/components/app/tree/TreeNode';
import { AppContext } from '@/app/page';
import { THEMES } from '@/lib/constants';
import { AppButton } from '../common/AppButton';
import AssetPlusViewer from './AssetPlusViewer';

interface NavigatorViewProps {
    treeData: any[];
    isLoading: boolean;
    onNodeClick: (node: any) => void;
    onShowMatrix: (node: any) => void;
}

const NavigatorView = ({ treeData, isLoading, onNodeClick, onShowMatrix }: NavigatorViewProps) => {
    const [forceOpen, setForceOpen] = useState<boolean | null>(null);
    const [viewing2D, setViewing2D] = useState<any>(null);
    const { toast } = useToast();
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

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
            case '2d':
                 if (node.category === 'Building Storey' || node.category === 'Building') {
                    setViewing2D(node);
                } else {
                    toast({ title: "2D View Unavailable", description: "2D views are only available for buildings and storeys." });
                }
                break;
            case '3d':
                if (node.category === 'Building') {
                   setViewing2D(node); // Reusing the same viewer component for 3D
                } else {
                     toast({ title: "3D View Unavailable", description: "3D views are only available for buildings." });
                }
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

    if (viewing2D) {
        return <AssetPlusViewer facility={viewing2D} onClose={() => setViewing2D(null)} />;
    }

    return (
        <ScrollArea className="h-full p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className={`text-2xl font-bold tracking-tight ${t.text} flex items-center gap-2`}><Network size={24} className="text-blue-500"/> Navigator</h2>
                <div className="flex items-center gap-1">
                    <AppButton onClick={() => toggleAll(false)} variant="ghost" title="Collapse All"><PanelTopClose size={16}/></AppButton>
                    <AppButton onClick={() => toggleAll(true)} variant="ghost" title="Expand All"><PanelBottomClose size={16}/></AppButton>
                </div>
            </div>
            {isLoading ? (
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
