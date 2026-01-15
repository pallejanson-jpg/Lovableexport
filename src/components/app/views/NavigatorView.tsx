'use client';
import React, { useState, useContext, useCallback, useEffect } from 'react';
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
    onCreateAsset: (node: any) => void;
    selectedFacility: any;
}

const NavigatorView = ({ 
    treeData, 
    isLoading, 
    onNodeClick, 
    onShowMatrix, 
    onShowDrawing,
    onCreateAsset, 
    selectedFacility,
}: NavigatorViewProps) => {
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
    const { toast } = useToast();
    const { theme, appConfigs, setActiveApp, setViewMode } = useContext(AppContext);
    const t = THEMES[theme];

    // Effect to expand buildings by default when treeData is loaded
    useEffect(() => {
        if (treeData && treeData.length > 0) {
            const buildingIds = new Set<string>();
            treeData.forEach(node => {
                if (node.category === 'Building') {
                    buildingIds.add(node.fmGuid);
                }
            });
            setExpandedNodes(prev => new Set([...prev, ...buildingIds]));
        }
    }, [treeData]);


    const toggleNode = useCallback((nodeId: string) => {
        setExpandedNodes(prev => {
            const newSet = new Set(prev);
            if (newSet.has(nodeId)) {
                newSet.delete(nodeId);
            } else {
                newSet.add(nodeId);
            }
            return newSet;
        });
    }, []);

     useEffect(() => {
        if (selectedFacility && treeData.length > 0) {
            const findPathAndExpand = (nodes: any[], targetId: string): string[] => {
                for (const node of nodes) {
                    if (node.fmGuid === targetId) {
                        const path = [node.fmGuid];
                        // If the target is a building, also expand its direct children (storeys)
                        if (node.category === 'Building' && node.children) {
                            node.children.forEach((child: any) => {
                                if (child.category === 'Building Storey') {
                                    path.push(child.fmGuid)
                                }
                            });
                        }
                        return path;
                    }
                    if (node.children) {
                        const path = findPathAndExpand(node.children, targetId);
                        if (path.length > 0) return [node.fmGuid, ...path];
                    }
                }
                return [];
            };
            const pathToExpand = findPathAndExpand(treeData, selectedFacility.fmGuid);
            if (pathToExpand.length > 0) {
                 setExpandedNodes(prev => new Set([...prev, ...pathToExpand]));
            }
        }
    }, [selectedFacility, treeData]);


    const handleActionClick = async (action: string, node: any) => {
        console.log("Action:", action, "on node:", node.commonName);
        switch (action) {
            case 'create_asset':
                onCreateAsset(node);
                break;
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
                // This is now handled by the parent component logic
                onNodeClick(node); // Select the node
                setActiveApp('assetplus_viewer'); // Switch to the viewer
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
        if (open) {
            const allIds = new Set<string>();
            const traverse = (nodes: any[]) => {
                nodes.forEach(node => {
                    if (node.children && node.children.length > 0) {
                        allIds.add(node.fmGuid);
                        traverse(node.children);
                    }
                });
            };
            traverse(treeData);
            setExpandedNodes(allIds);
        } else {
            setExpandedNodes(new Set());
        }
    };

    const renderTree = (nodes: any[], level = 0): React.ReactNode[] => {
        return nodes.map(node => (
             <TreeNode
                key={node.fmGuid}
                node={node}
                level={level}
                onNodeClick={onNodeClick}
                onActionClick={handleActionClick}
                expandedNodes={expandedNodes}
                onToggleExpand={toggleNode}
            />
        ));
    };


    const navigatorContent = (
         <div className="flex flex-col h-full">
            <div className="p-4 border-b border-zinc-800">
                <h2 className={`text-2xl font-bold tracking-tight ${t.text} flex items-center gap-2`}><Network size={24} className="text-blue-500"/> Navigator</h2>
                <div className={`flex items-center gap-1 mt-2`}>
                    <AppButton onClick={() => toggleAll(false)} variant="ghost" title="Collapse All"><PanelTopClose size={16}/></AppButton>
                    <AppButton onClick={() => toggleAll(true)} variant="ghost" title="Expand All"><PanelBottomClose size={16}/></AppButton>
                </div>
            </div>
             <ScrollArea className="h-full px-2 pt-2 pb-4">
                {isLoading ? (
                    <div className={`flex flex-col items-center justify-center h-64 gap-2 ${t.textSec}`}>
                        <Loader2 className="animate-spin text-blue-500" size={32} />
                        <span className="font-medium text-sm">Laddar navigator...</span>
                    </div>
                ) : treeData.length > 0 ? (
                    renderTree(treeData)
                ) : (
                    <div className={`text-center ${t.textSec} p-10 text-sm`}>Inga objekt att visa i navigatorn.</div>
                )}
            </ScrollArea>
        </div>
    );

    return (
        <div className="h-full">
            {navigatorContent}
        </div>
    );
};

export default NavigatorView;
