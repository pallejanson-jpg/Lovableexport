'use client';
import React, { useState, useContext, useCallback } from 'react';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from '@/components/app/common/ScrollArea';
import { Loader2, PanelTopClose, PanelBottomClose, Network, X } from 'lucide-react';
import TreeNode from '@/components/app/tree/TreeNode';
import { AppContext } from '@/context/AppContext';
import { THEMES } from '@/lib/constants';
import { AppButton } from '../common/AppButton';
import AssetPlusViewer from './AssetPlusViewer';
import { fetchFmAccessDocuments } from '@/services/fm-access-service';

interface NavigatorViewProps {
    treeData: any[];
    isLoading: boolean;
    onNodeClick: (node: any) => void;
    onShowMatrix: (node: any) => void;
    onShowDrawing: (url: string) => void;
    expandedNodeId?: string | null;
    isOverlay?: boolean;
    onClose?: () => void;
}

const NavigatorView = ({ 
    treeData, 
    isLoading, 
    onNodeClick, 
    onShowMatrix, 
    onShowDrawing, 
    expandedNodeId,
    isOverlay = false,
    onClose
}: NavigatorViewProps) => {
    const [forceOpen, setForceOpen] = useState<boolean | null>(null);
    const [viewing3DFor, setViewing3DFor] = useState<any>(null);
    const { toast } = useToast();
    const { theme, appConfigs } = useContext(AppContext);
    const t = THEMES[theme];

    const handleActionClick = async (action: string, node: any) => {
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
                if (node.category === 'Building Storey' && node.fmGuid) {
                    try {
                        toast({ title: "Hämtar ritning...", description: `Letar efter arkitektritning för ${node.commonName}.` });
                        const documents = await fetchFmAccessDocuments(node.fmGuid);
                        const drawing = documents.find(doc => doc.category.toLowerCase().includes('arkitekt'));
                        if (drawing && drawing.url) {
                            onShowDrawing(drawing.url);
                        } else {
                            toast({ variant: 'destructive', title: "Ingen ritning hittades", description: "Kunde inte hitta ett arkitektdokument för denna våning." });
                        }
                    } catch (error: any) {
                        toast({ variant: 'destructive', title: "Fel vid hämtning", description: error.message });
                    }
                } else {
                    toast({ variant: 'destructive', title: "2D-vy Ej Tillgänglig", description: "2D-ritningar är endast tillgängliga för våningsplan." });
                }
                break;
            case '3d':
                if (node.category === 'Building') {
                   setViewing3DFor(node);
                } else {
                     toast({ variant: 'destructive', title: "3D View Unavailable", description: "3D views are only available for buildings." });
                }
                break;
            case '360':
                const siteId = node.siteId;
                const radarConfig = appConfigs['radar'];
                if (!radarConfig || !radarConfig.url) {
                    toast({
                        variant: 'destructive',
                        title: '360+ URL saknas',
                        description: 'Konfigurera URL för 360+ (Radar) i App Config.',
                    });
                    return;
                }
                if (!siteId) {
                    toast({
                        variant: "destructive",
                        title: "Site ID saknas",
                        description: "Det finns inget Site ID registrerat för detta objekt. Redigera objektet och lägg till ett Site ID.",
                    });
                    return;
                }

                let url = radarConfig.url;
                if (url.includes('{siteId}')) {
                    url = url.replace('{siteId}', siteId);
                } else {
                    url = `${url}?site_id=${siteId}`;
                }
                window.open(url, '_blank');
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

    if (viewing3DFor) {
        return <AssetPlusViewer facility={viewing3DFor} onClose={() => setViewing3DFor(null)} />;
    }

    const navigatorContent = (
         <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4 p-4">
                <h2 className={`text-2xl font-bold tracking-tight ${t.text} flex items-center gap-2`}><Network size={24} className="text-blue-500"/> Navigator</h2>
                <div className="flex items-center gap-1">
                    <AppButton onClick={() => toggleAll(false)} variant="ghost" title="Collapse All"><PanelTopClose size={16}/></AppButton>
                    <AppButton onClick={() => toggleAll(true)} variant="ghost" title="Expand All"><PanelBottomClose size={16}/></AppButton>
                    {isOverlay && <AppButton onClick={onClose} variant="ghost" title="Close"><X size={18}/></AppButton>}
                </div>
            </div>
             <ScrollArea className="h-full px-4 pb-4">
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
                            expandedNodeId={expandedNodeId}
                         />
                    ))
                ) : (
                    <div className={`text-center ${t.textSec} p-10 text-sm`}>Inga objekt att visa i navigatorn.</div>
                )}
            </ScrollArea>
        </div>
    );

    if (isOverlay) {
        return (
            <div className="absolute inset-0 z-50 flex justify-center items-center bg-black/50 backdrop-blur-sm p-4">
                <div className="w-full max-w-md h-[70vh] bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl flex flex-col">
                    {navigatorContent}
                </div>
            </div>
        )
    }

    return (
        <div className="h-full">
            {navigatorContent}
        </div>
    );
};

export default NavigatorView;
