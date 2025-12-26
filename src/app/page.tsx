'use client';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Loader2, 
  Server, 
  FileJson, 
  RefreshCw, 
  Building2, 
  Layers,    
  DoorOpen,
  ChevronRight, 
  ChevronDown, 
  LayoutDashboard,
  Search,
  Database,
  XCircle,
  Table as TableIcon,
  Maximize2,
  Minimize2,
  X,
  Cuboid, 
  UploadCloud,
  TestTube,
  Menu,
  ChevronLeft,
  CheckCircle2,
  Play,
  Pencil, 
  Save    
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

// Konfiguration
const DEFAULT_CONFIG = {
  tokenUrl: "https://sso-test.serviceworksglobal.cloud/realms/AssetPlusStaging/protocol/openid-connect/token",
  apiUrl: "https://stage-demo-asset-plus.serviceworksglobal.cloud/api/v1/AssetDB",
  clientId: "asset-api",
  subscriptionKey: "e132b81e-45ba-43a3-8513-83d77ab2dbb7",
  username: "paljanson@swg.com",
  password: "Huggej2050!" 
};

// --- HjÃ¤lpfunktioner ---

const inferPropertyType = (value) => {
    if (typeof value === 'boolean') return 4;
    if (typeof value === 'number') {
        return Number.isInteger(value) ? 1 : 2;
    }
    return 0;
};

const getFreshToken = async () => {
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', DEFAULT_CONFIG.clientId);
    params.append('username', DEFAULT_CONFIG.username);
    params.append('password', DEFAULT_CONFIG.password);

    const response = await fetch(DEFAULT_CONFIG.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
    });

    if (!response.ok) {
        throw new Error(`Kunde inte fÃ¶rnya token: ${response.status}`);
    }
    const data = await response.json();
    return data.access_token;
};

const loadScriptFromUrl = (url) => {
  return new Promise((resolve, reject) => {
    if (window.XeokitBIMViewer) { // Check for Xeokit global
      resolve();
      return;
    }
    console.log("[Script Loader] Laddar Xeokit:", url);
    const script = document.createElement('script');
    script.src = url; 
    script.async = true;
    script.onload = () => {
        console.log("[Script Loader] Xeokit laddat.");
        resolve();
    };
    script.onerror = () => {
        reject(new Error(`Kunde inte ladda Xeokit frÃ¥n: ${url}`));
    };
    document.body.appendChild(script);
  });
};

function buildTree(flatData) {
  const groupsByName = {}; 
  const levelsByName = {}; 
  const orphans = [];
  const processedIds = new Set();

  const getLevelKey = (buildingDesig, levelName) => {
      const b = buildingDesig || "UnknownBldg";
      const l = levelName ? levelName.trim().toLowerCase() : "unknownlevel";
      return `${b}::${l}`;
  };

  flatData.forEach(item => {
    if (item.objectType === 2) {
      if (item.fmGuid && processedIds.has(item.fmGuid)) return;
      if (item.fmGuid) processedIds.add(item.fmGuid);

      const groupName = item.buildingCommonName || item.buildingDesignation || "Ãvriga byggnader";
      
      if (!groupsByName[groupName]) {
        groupsByName[groupName] = {
          id: `group-${groupName}`,
          name: groupName,
          type: 'group',
          fmGuid: item.buildingFmGuid, 
          buildingFmGuid: item.buildingFmGuid,
          designation: item.buildingDesignation,
          children: []
        };
      } else if (!groupsByName[groupName].fmGuid && item.buildingFmGuid) {
          groupsByName[groupName].fmGuid = item.buildingFmGuid;
          groupsByName[groupName].buildingFmGuid = item.buildingFmGuid;
      }

      const levelName = item.commonName || item.designation;
      const levelKey = getLevelKey(item.buildingDesignation, levelName);
      
      const levelNode = {
        ...item,
        type: 'level',
        id: item.fmGuid || `lvl-${levelKey}-${Math.random()}`,
        children: [] 
      };

      levelsByName[levelKey] = levelNode;
      groupsByName[groupName].children.push(levelNode);
    }
  });

  flatData.forEach(item => {
    if (item.objectType === 3) {
      if (item.fmGuid && processedIds.has(item.fmGuid)) return;
      if (item.fmGuid) processedIds.add(item.fmGuid);

      const targetLevelName = item.levelCommonName || item.levelDesignation;
      const levelKey = getLevelKey(item.buildingDesignation, targetLevelName);
      const parentLevel = levelsByName[levelKey];

      const spaceNode = { 
          ...item, 
          type: 'space',
          id: item.fmGuid || `space-${Math.random()}`,
          children: [] 
      };

      if (parentLevel) {
        parentLevel.children.push(spaceNode);
      } else {
        orphans.push(spaceNode);
      }
    }
  });

  const tree = Object.values(groupsByName).sort((a, b) => a.name.localeCompare(b.name));

  tree.forEach(group => {
    group.children.sort((a, b) => {
       const nameA = a.commonName || a.designation || '';
       const nameB = b.commonName || b.designation || '';
       return nameA.localeCompare(nameB, undefined, { numeric: true });
    });

    group.children.forEach(level => {
      level.children.sort((a, b) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
    });
  });

  if (orphans.length > 0) {
    tree.push({
      id: 'orphans-group',
      name: 'Oplacerade rum',
      type: 'group-orphan',
      children: orphans.map(o => ({ ...o, type: 'space' }))
    });
  }

  return tree;
}

function filterTree(nodes, term) {
  const lowerTerm = term.toLowerCase();
  
  return nodes.map(node => {
    const filteredChildren = filterTree(node.children || [], term);
    
    let searchableText = "";
    const name = node.name || "";
    const commonName = node.commonName || "";
    const designation = node.designation || "";
    const bldgDesig = node.buildingDesignation || "";

    if (node.type === 'level') {
        searchableText = `${commonName} ${designation} ${bldgDesig}`;
    } else if (node.type === 'space') {
        searchableText = `${designation} ${commonName}`;
    } else {
        searchableText = `${name}`;
    }

    const matchesSelf = searchableText.toLowerCase().includes(lowerTerm);
    const hasMatchingChildren = filteredChildren.length > 0;

    if (matchesSelf || hasMatchingChildren) {
      return {
        ...node,
        children: filteredChildren,
        forceOpen: hasMatchingChildren
      };
    }
    return null;
  }).filter(Boolean);
}

// --- Komponenter ---

const READ_ONLY_KEYS = [
    'fmGuid', 'objectType', 'children', 'forceOpen', 'type', 'id', 'status',
    'buildingFmGuid', 'buildingDesignation', 'buildingCommonName',
    'levelFmGuid', 'levelDesignation', 'levelCommonName',
    'inRoomDesignation', 'ObjectTypeValue',
    'createdBy', 'createdDate', 'modifiedBy', 'modifiedDate',
    'isValid', 'validationStatus'
];

const PropertyMatrixModal = ({ node, onClose, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
      if (node) {
          const initialData = {};
          Object.entries(node).forEach(([key, value]) => {
              if (typeof value !== 'object' && key !== 'children') {
                  initialData[key] = value;
              }
          });
          setFormData(initialData);
      }
  }, [node]);

  if (!node) return null;

  const properties = Object.entries(node).filter(([key]) => 
    key !== 'children' && 
    key !== 'forceOpen' && 
    key !== 'type' && 
    key !== 'id'
  );

  const handleInputChange = (key, value) => {
      setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveClick = async () => {
      setIsSaving(true);
      setSaveError(null);
      try {
          const freshToken = await getFreshToken();
          await onSave(node.fmGuid, formData, node, freshToken);
          setIsEditing(false);
      } catch (err) {
          setSaveError(String(err.message));
      } finally {
          setIsSaving(false);
      }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl flex flex-col overflow-hidden shadow-2xl rounded-lg h-[80vh]">
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950 shrink-0">
          <div className="flex items-center gap-2">
            <TableIcon className="text-emerald-500" />
            <h2 className="text-lg font-semibold text-white">
                {isEditing ? "Redigera Egenskaper" : `Egenskaper: ${node.designation || node.name}`}
            </h2>
          </div>
          <div className="flex items-center gap-2">
             {!isEditing ? (
                 <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-2 bg-zinc-800 border-zinc-700 hover:bg-zinc-700 text-white">
                    <Pencil size={14} /> Redigera
                 </Button>
             ) : (
                 <div className="flex gap-2">
                     <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => { setIsEditing(false); setSaveError(null); }} 
                        disabled={isSaving}
                        className="text-zinc-400 hover:text-white"
                     >
                        Avbryt
                     </Button>
                     <Button 
                        variant="default" 
                        size="sm" 
                        onClick={handleSaveClick} 
                        disabled={isSaving}
                        className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                     >
                        {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Spara
                     </Button>
                 </div>
             )}
             <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-zinc-800 text-zinc-400">
                <X size={20} />
             </Button>
          </div>
        </div>
        
        {saveError && (
            <div className="p-4 bg-red-950/30 border-b border-red-900/50 text-red-400 text-sm break-all">
                {saveError}
            </div>
        )}

        <ScrollArea className="flex-1 w-full p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            {properties.map(([key, originalValue]) => {
                const isReadOnly = READ_ONLY_KEYS.some(k => k.toLowerCase() === key.toLowerCase()) || key.startsWith('_');
                const displayValue = isEditing ? (formData[key] || '') : String(originalValue);
                
                if (isEditing && !isReadOnly) {
                    return (
                        <div key={key} className="bg-zinc-950 p-3 rounded border border-zinc-700/50">
                            <Label className="text-xs text-blue-400 font-mono mb-1.5 block uppercase">{key}</Label>
                            <Input 
                                value={displayValue} 
                                onChange={(e) => handleInputChange(key, e.target.value)}
                                className="h-8 bg-black border-zinc-800 focus-visible:ring-emerald-600"
                            />
                        </div>
                    );
                }

                return (
                    <div key={key} className={`bg-zinc-950/50 p-3 rounded border border-zinc-800/50 ${isReadOnly && isEditing ? 'opacity-50' : 'hover:bg-zinc-900'} transition-colors break-words`}>
                        <div className="text-xs text-zinc-500 font-mono mb-1 uppercase flex items-center justify-between">
                            {key}
                            {isEditing && isReadOnly && <span className="text-[10px] text-zinc-600 italic">LÃ¥st</span>}
                        </div>
                        <div className="text-sm text-zinc-200 font-medium">{String(originalValue)}</div>
                    </div>
                );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

// 3D Viewer Modal - MED XEOKIT (Automatisk laddning)
const ViewerModal = ({ fmGuid, modelIds, token, onClose }) => {
  const viewerContainerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("Initierar Xeokit...");
  const [errorDetails, setErrorDetails] = useState(null); 
  const viewerInstanceRef = useRef(null);

  const updateStatus = (msg) => {
      console.log(`[Xeokit Status] ${msg}`);
      setStatus(msg);
  };

  const startXeokit = async () => {
    try {
        updateStatus("Konfigurerar BIMViewer...");

        if (!window.XeokitBIMViewer) {
            throw new Error("Xeokit biblioteket laddades inte korrekt.");
        }

        // Instansiera Xeokit BIMViewer
        const bimViewer = new window.XeokitBIMViewer.BIMViewer({
            canvasId: "xeokit-canvas",
            transparent: false,
            backgroundColor: [0.1, 0.1, 0.1] // MÃ¶rk bakgrund
        });
        
        viewerInstanceRef.current = bimViewer;
        
        // Ladda modeller
        updateStatus(`Laddar ${modelIds.length} modeller...`);
        
        for (const modelId of modelIds) {
            console.log("Laddar modell:", modelId);
            
            // Antagande om URL-struktur fÃ¶r XKT-fil. 
            // OBS: Detta kan behÃ¶va justeras beroende pÃ¥ hur Asset+ exponerar filen.
            // Ofta Ã¤r det /ExternalFeed/{id}/File eller liknande.
            const modelSrc = `${DEFAULT_CONFIG.apiUrl}/ExternalFeed/${modelId}/File`;

            bimViewer.loadModel({
                id: modelId,
                src: modelSrc,
                saoEnabled: true, // Snyggare skuggor
                edges: true,      // Kanter pÃ¥ objekt
                // Skicka med headers fÃ¶r autentisering
                httpHeaders: {
                     "Authorization": `Bearer ${token}`,
                     "Ocp-Apim-Subscription-Key": DEFAULT_CONFIG.subscriptionKey
                }
            });
        }
        
        // NÃ¤r modeller laddats (Xeokit har inget globalt 'all loaded' promise pÃ¥ samma sÃ¤tt, 
        // men vi antar att det startar).
        setLoading(false);
        updateStatus("Klar. Navigera med musen.");

    } catch (e) {
        console.error("[Xeokit Error]", e);
        setErrorDetails(String(e.message)); 
        setStatus("Fel i Xeokit");
        setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Ladda Xeokit Script frÃ¥n CDN
    const init = async () => {
        try {
            updateStatus("HÃ¤mtar Xeokit frÃ¥n CDN...");
            // AnvÃ¤nd en stabil version av Xeokit BIM Viewer via CDN
            await loadScriptFromUrl("https://cdn.jsdelivr.net/npm/@xeokit/xeokit-bim-viewer@2.3.10/dist/xeokit-bim-viewer.js");
            
            // Starta
            startXeokit();
        } catch (e) {
            setErrorDetails("Kunde inte ladda Xeokit biblioteket. Kontrollera nÃ¤tverket.");
            setLoading(false);
        }
    };

    if (token && modelIds.length > 0) {
        init();
    } else {
        setErrorDetails("Saknar token eller modeller att visa.");
        setLoading(false);
    }

    return () => {
        // Cleanup om mÃ¶jligt (Xeokit BIMViewer har en destroy metod?)
        // bimViewer.destroy() om den finns
    };
  }, [token, modelIds]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in zoom-in-95 duration-300">
      <div className="bg-zinc-950 border border-zinc-800 w-full h-full max-w-7xl max-h-[90vh] rounded-lg shadow-2xl flex flex-col overflow-hidden relative">
        
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-10 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
          <div className="pointer-events-auto">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Cuboid className="text-blue-500" />
              3D Vy (Xeokit)
            </h2>
            <p className="text-sm text-zinc-400 mt-1 font-mono">
               Visar objekt: {fmGuid}
            </p>
          </div>
          <Button variant="secondary" size="icon" onClick={onClose} className="pointer-events-auto hover:bg-red-900/50 hover:text-red-200 bg-zinc-800/80 backdrop-blur">
            <X size={24} />
          </Button>
        </div>

        <div className="flex-1 bg-zinc-900 relative w-full h-full" ref={viewerContainerRef}>
            
            {/* CANVAS FÃR XEOKIT */}
            <canvas id="xeokit-canvas" style={{ width: '100%', height: '100%', display: 'block' }}></canvas>

            {(loading || errorDetails) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-sm z-20 pointer-events-none">
                    {errorDetails ? (
                        <div className="text-red-400 flex flex-col items-center p-6 bg-zinc-900 rounded-lg border border-red-900/50 text-center max-w-lg pointer-events-auto select-text">
                            <XCircle size={48} className="mb-4" />
                            <p className="text-lg font-medium mb-2">{status}</p>
                            <p className="text-sm opacity-90 break-all font-mono bg-black/50 p-2 rounded border border-red-900/30">
                                {String(errorDetails)}
                            </p>
                            <Button variant="outline" size="sm" onClick={onClose} className="mt-4 pointer-events-auto">
                                StÃ¤ng
                            </Button>
                        </div>
                    ) : (
                        <>
                            <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
                            <p className="text-zinc-200 animate-pulse font-mono mb-4">{status}</p>
                             <Button variant="outline" size="sm" onClick={onClose} className="pointer-events-auto bg-zinc-900/50 hover:bg-red-900/30 hover:text-red-200 border-zinc-700">
                                Avbryt
                            </Button>
                        </>
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const TreeNode = ({ node, level = 0, globalExpandState, onShowMatrix }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  useEffect(() => {
    if (globalExpandState !== null) setIsOpen(globalExpandState === 'expand');
  }, [globalExpandState]);

  useEffect(() => {
    if (node.forceOpen) setIsOpen(true);
  }, [node.forceOpen]);

  const isGroup = node.type === 'group';
  const isLevel = node.type === 'level';
  const isSpace = node.type === 'space';
  const isOrphan = node.type === 'group-orphan';
  
  const hasChildren = node.children && node.children.length > 0;

  let containerClass = "group flex items-center gap-2 p-2 rounded-md transition-colors ";
  
  if (level === 0) { 
      containerClass += "bg-zinc-900 hover:bg-zinc-800 mb-1 border border-zinc-800 font-semibold text-zinc-100";
  } else if (level === 1) { 
      containerClass += "hover:bg-zinc-800/50 ml-4 border-l border-zinc-800 pl-4 text-zinc-200";
  } else { 
      containerClass += "hover:bg-zinc-800/30 ml-8 border-l border-zinc-800/50 pl-4 text-zinc-400";
  }

  let displayName = node.name || node.commonName || node.designation || "NamnlÃ¶s";
  let subText = "";

  if (isLevel) {
    if (node.designation && node.designation !== displayName) subText = node.designation;
  } else if (isSpace) {
    displayName = node.designation;
    if (node.commonName && node.commonName !== displayName) subText = node.commonName;
  }

  const showActions = !isOrphan;

  return (
    <div className="select-none">
      <div className={containerClass} onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}>
        <div className="flex items-center justify-center w-5 h-5 text-zinc-500 cursor-pointer">
           {hasChildren ? (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <div className="w-4" />}
        </div>

        <div className="flex items-center gap-2 flex-1 overflow-hidden cursor-pointer">
          {isGroup && <Building2 className={isOrphan ? "text-red-400" : "text-blue-500"} size={18} />}
          {isLevel && <Layers className="text-amber-500" size={16} />}
          {isSpace && <DoorOpen className="text-emerald-600" size={15} />}
          
          <div className="flex flex-col truncate">
            <div className="flex items-baseline gap-2">
                <span className="text-sm truncate">{displayName}</span>
                {isLevel && subText && <span className="text-xs text-zinc-500 font-mono bg-zinc-950 px-1 rounded border border-zinc-800">{subText}</span>}
            </div>
            {isSpace && subText && <span className="text-xs text-zinc-500 truncate">{subText}</span>}
          </div>
        </div>

        {showActions && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800" onClick={(e) => { e.stopPropagation(); onShowMatrix(node); }}>
                                <TableIcon size={15} />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Visa egenskaper</p></TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        )}
      </div>

      {isOpen && hasChildren && (
        <div className="animate-in slide-in-from-top-1 duration-200">
          {node.children.map((child) => (
            <TreeNode key={child.fmGuid || child.id} node={child} level={level + 1} globalExpandState={globalExpandState} onShowMatrix={onShowMatrix} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function AssetViewer() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState('live');
  const [jsonInput, setJsonInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [token, setToken] = useState(null); 
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true); 
  
  const [globalExpandState, setGlobalExpandState] = useState(null); 
  const [matrixNode, setMatrixNode] = useState(null); 
  const [viewerData, setViewerData] = useState(null); // { fmGuid, modelIds }

  // Manuell 3D state
  const [manualFmGuid, setManualFmGuid] = useState("a8fe5835-e293-4ba3-92c6-c7e36f675f23");
  const [searchStatus, setSearchStatus] = useState(null);
  const [foundModels, setFoundModels] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const fullTree = useMemo(() => {
    if (!data.length) return [];
    return buildTree(data);
  }, [data]);

  const visibleTree = useMemo(() => {
    if (!searchTerm.trim()) return fullTree;
    return filterTree(fullTree, searchTerm);
  }, [fullTree, searchTerm]);

  const fetchData = async (force = false) => {
    if (!force && data.length > 0) return; 

    setLoading(true);
    setError(null);
    if(force) setData([]); 

    try {
      const tokenParams = new URLSearchParams();
      tokenParams.append('grant_type', 'password');
      tokenParams.append('client_id', DEFAULT_CONFIG.clientId);
      tokenParams.append('username', DEFAULT_CONFIG.username);
      tokenParams.append('password', DEFAULT_CONFIG.password);

      const tokenResponse = await fetch(DEFAULT_CONFIG.tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: tokenParams
      });

      if (!tokenResponse.ok) throw new Error(`Token-fel: ${tokenResponse.status}.`);

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;
      setToken(accessToken);

      const payload = {
        outputType: "raw",
        apiKey: DEFAULT_CONFIG.subscriptionKey,
        filter: [
          ["objectType", "=", 2], 
          "or",
          ["objectType", "=", 3] 
        ]
      };

      const dataResponse = await fetch(`${DEFAULT_CONFIG.apiUrl}/PublishDataServiceGetMerged`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'Ocp-Apim-Subscription-Key': DEFAULT_CONFIG.subscriptionKey
        },
        body: JSON.stringify(payload)
      });

      if (!dataResponse.ok) throw new Error(`API-fel: ${dataResponse.status}`);

      const result = await dataResponse.json();
      setData(result.data || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveProperties = async (fmGuid, updatedProperties, originalNode, forcedToken) => {
      const updates = [];
      
      for (const [key, val] of Object.entries(updatedProperties)) {
          if (!READ_ONLY_KEYS.some(k => k.toLowerCase() === key.toLowerCase()) && !key.startsWith('_')) {
             
             const originalValue = originalNode ? originalNode[key] : null;
             const typeToUse = (originalValue !== undefined) ? inferPropertyType(originalValue) : inferPropertyType(val);

              updates.push({
                  Name: key,
                  Type: typeToUse, 
                  Value: val
              });
          }
      }

      if (updates.length === 0) return; 

      const payload = {
          APIKey: DEFAULT_CONFIG.subscriptionKey,
          UpdateBimObjectProperties: [{
              FmGuid: fmGuid,
              UpdateProperties: updates
          }]
      };
      
      console.log("Saving properties...", payload);

      const response = await fetch(`${DEFAULT_CONFIG.apiUrl}/UpdateBimObjectProperties`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${forcedToken}`,
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': DEFAULT_CONFIG.subscriptionKey
          },
          body: JSON.stringify(payload)
      });

      if (!response.ok) {
          const errText = await response.text().catch(() => "");
          throw new Error(`Kunde inte spara: ${response.status} ${response.statusText} (${errText})`);
      }

      await fetchData(true);
  };

  const handleJsonPaste = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const items = Array.isArray(parsed) ? parsed : (parsed.data || []);
      setData(items);
      setError(null);
    } catch (e) {
      setError("Ogiltig JSON.");
    }
  };

  const expandAll = () => setGlobalExpandState('expand');
  const collapseAll = () => setGlobalExpandState('collapse');

  const handleSearchModels = async () => {
      setIsSearching(true);
      setSearchStatus(null);
      setFoundModels([]);

      try {
        let currentToken = token;
        if (!currentToken) {
             currentToken = await getFreshToken();
             setToken(currentToken);
        }

        const modelsUrl = `${DEFAULT_CONFIG.apiUrl}/GetAllRelatedModels?fmguid=${manualFmGuid}`;
        const modelsResponse = await fetch(modelsUrl, {
            headers: {
                'Authorization': `Bearer ${currentToken}`,
                'Ocp-Apim-Subscription-Key': DEFAULT_CONFIG.subscriptionKey
            }
        });

        if (!modelsResponse.ok) throw new Error(`Status ${modelsResponse.status}`);
        
        const models = await modelsResponse.json();
        
        if (models && models.length > 0) {
            setFoundModels(models);
            setSearchStatus(`Lyckades! Hittade ${models.length} relaterade modeller.`);
        } else {
            setSearchStatus("Inga modeller hittades fÃ¶r detta FMGUID.");
        }

      } catch (err) {
          setSearchStatus(`Fel vid sÃ¶kning: ${err.message}`);
      } finally {
          setIsSearching(false);
      }
  };

  const handleStartViewer = () => {
      if (!foundModels.length) return;
      const modelIds = foundModels.map(m => m.modelId);
      setViewerData({ fmGuid: manualFmGuid, modelIds: modelIds });
  };

  return (
    <div className="flex h-screen w-full bg-black text-zinc-100 font-sans overflow-hidden">
      
      {/* Sidebar */}
      <div 
        className={`bg-zinc-950 border-r border-zinc-800 flex flex-col shrink-0 transition-all duration-300 ${isSidebarCollapsed ? 'w-16' : 'w-64'}`}
      >
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center h-16">
          {!isSidebarCollapsed && (
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 overflow-hidden whitespace-nowrap">
              <LayoutDashboard className="text-emerald-500 shrink-0" />
              Asset+
            </h1>
          )}
          {isSidebarCollapsed && (
             <div className="w-full flex justify-center">
                <LayoutDashboard className="text-emerald-500" />
             </div>
          )}
          {!isSidebarCollapsed && (
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarCollapsed(true)} className="text-zinc-500 hover:text-white">
                <ChevronLeft size={18} />
            </Button>
          )}
        </div>

        {isSidebarCollapsed && (
            <div className="p-2 flex justify-center border-b border-zinc-800">
                <Button variant="ghost" size="icon" onClick={() => setIsSidebarCollapsed(false)} className="text-zinc-500 hover:text-white">
                    <Menu size={20} />
                </Button>
            </div>
        )}

        <nav className="flex-1 p-2 space-y-2">
          
          <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        variant="ghost" 
                        className={`w-full ${isSidebarCollapsed ? 'justify-center px-0' : 'justify-start'} ${activeView === 'live' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}
                        onClick={() => setActiveView('live')}
                    >
                        <Server className={`${isSidebarCollapsed ? '' : 'mr-2'} h-5 w-5`} />
                        {!isSidebarCollapsed && "Live Fetch"}
                    </Button>
                </TooltipTrigger>
                {isSidebarCollapsed && <TooltipContent side="right"><p>Live Fetch</p></TooltipContent>}
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        variant="ghost" 
                        className={`w-full ${isSidebarCollapsed ? 'justify-center px-0' : 'justify-start'} ${activeView === 'json' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}
                        onClick={() => setActiveView('json')}
                    >
                        <FileJson className={`${isSidebarCollapsed ? '' : 'mr-2'} h-5 w-5`} />
                        {!isSidebarCollapsed && "JSON Import"}
                    </Button>
                </TooltipTrigger>
                {isSidebarCollapsed && <TooltipContent side="right"><p>JSON Import</p></TooltipContent>}
            </Tooltip>
          </TooltipProvider>

          <div className="pt-4 border-t border-zinc-800 mt-4 px-2">
             {!isSidebarCollapsed && <div className="text-xs text-zinc-500 font-semibold uppercase tracking-wider mb-2">3D Verktyg</div>}
             <TooltipProvider delayDuration={0}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button 
                            variant="ghost" 
                            className={`w-full ${isSidebarCollapsed ? 'justify-center px-0' : 'justify-start'} ${activeView === 'manual3d' ? 'bg-zinc-900 text-white' : 'text-blue-400 hover:text-blue-300 hover:bg-zinc-900'}`} 
                            onClick={() => setActiveView('manual3d')}
                        >
                            <Cuboid className={`${isSidebarCollapsed ? '' : 'mr-2'} h-5 w-5`} />
                            {!isSidebarCollapsed && "Manuell 3D"}
                        </Button>
                    </TooltipTrigger>
                    {isSidebarCollapsed && <TooltipContent side="right"><p>Manuell 3D</p></TooltipContent>}
                </Tooltip>
             </TooltipProvider>
          </div>
        </nav>

        {!isSidebarCollapsed && (
            <div className="p-4 border-t border-zinc-800 space-y-2">
                <div className="flex items-center justify-between text-[10px] uppercase text-zinc-500 font-semibold">
                    <span>Bibliotek status</span>
                </div>
                <div className="flex gap-2">
                   {/* Ingen filstatus behÃ¶vs hÃ¤r nu dÃ¥ vi laddar frÃ¥n CDN */}
                   <span className="text-xs text-zinc-400">CDN (Auto)</span>
                </div>
            </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 bg-black relative">
        
        {/* --- MANUELL 3D VY --- */}
        {activeView === 'manual3d' && (
            <div className="flex-1 p-6 md:p-12 overflow-y-auto">
                <div className="max-w-2xl mx-auto space-y-8">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                            <Cuboid className="text-blue-500 h-8 w-8" /> 
                            Manuell 3D Start
                        </h2>
                        <p className="text-zinc-400">
                            FÃ¶lj stegen fÃ¶r att ladda rÃ¤tt byggnad och starta 3D-visningen sÃ¤kert.
                        </p>
                    </div>

                    <div className="grid gap-6">
                        
                        {/* STEG 1 & 2: GUID & SÃK */}
                        <div className="p-4 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-4">
                            <h3 className="font-semibold text-lg">1. Ange FMGUID</h3>
                            <div className="flex gap-4">
                                <Input 
                                    value={manualFmGuid} 
                                    onChange={(e) => setManualFmGuid(e.target.value)} 
                                    className="font-mono bg-black border-zinc-800"
                                    placeholder="Ange GUID..."
                                />
                                <Button 
                                    onClick={handleSearchModels} 
                                    disabled={isSearching}
                                    className="bg-blue-600 hover:bg-blue-700 min-w-[120px]"
                                >
                                    {isSearching ? <Loader2 className="animate-spin" /> : "SÃ¶k Modeller"}
                                </Button>
                            </div>
                            
                            {searchStatus && (
                                <Alert className={`mt-4 ${foundModels.length > 0 ? 'bg-emerald-950/30 border-emerald-900 text-emerald-400' : 'bg-red-950/30 border-red-900 text-red-400'}`}>
                                    <AlertTitle>{foundModels.length > 0 ? "Klart" : "Fel / Inget resultat"}</AlertTitle>
                                    <AlertDescription>{searchStatus}</AlertDescription>
                                </Alert>
                            )}

                            {foundModels.length > 0 && (
                                <div className="mt-4 p-3 bg-black/50 rounded border border-zinc-800 max-h-40 overflow-y-auto">
                                    <p className="text-xs text-zinc-500 uppercase font-semibold mb-2">Hittade modeller:</p>
                                    <ul className="space-y-1 text-sm text-zinc-300 font-mono">
                                        {foundModels.map((m, idx) => (
                                            <li key={m.modelId || idx} className="truncate">â¢ {m.name}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                         {/* STEG 3: START */}
                         <div className={`p-4 rounded-lg border transition-all ${foundModels.length > 0 ? 'border-zinc-700 bg-zinc-900' : 'border-zinc-900 bg-zinc-950 opacity-50'}`}>
                            <h3 className="font-semibold text-lg mb-4">2. Starta Viewer</h3>
                            <Button 
                                size="lg" 
                                className="w-full gap-2 text-lg h-12 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                                disabled={!foundModels.length}
                                onClick={handleStartViewer}
                            >
                                <Play fill="currentColor" /> Starta 3D
                            </Button>
                        </div>

                    </div>
                </div>
            </div>
        )}

        {/* --- VANLIG VY --- */}
        {activeView !== 'manual3d' && (
            <>
                <div className="p-6 border-b border-zinc-800 bg-black/50 backdrop-blur-sm sticky top-0 z-10">
                    {/* Header Controls for Tree View */}
                    <div className="max-w-4xl mx-auto w-full space-y-4">
                        <div className="flex justify-between items-center">
                            {activeView === 'live' && (
                            <div className="flex items-center gap-4">
                                <Button onClick={() => fetchData(true)} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white border-0">
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                                Uppdatera Data
                                </Button>
                                <div className="text-sm text-zinc-500">{loading ? 'HÃ¤mtar data...' : data.length > 0 ? 'Data cachad' : 'Ingen data'}</div>
                            </div>
                            )}
                            {activeView === 'json' && (
                            <div className="flex gap-4 items-end flex-1">
                                <div className="flex-1 space-y-2">
                                <Label className="text-zinc-400">Klistra in JSON data</Label>
                                <Input className="bg-zinc-900 border-zinc-800 text-zinc-300 font-mono text-xs" placeholder='{"data": [...] }' value={jsonInput} onChange={(e) => setJsonInput(e.target.value)}/>
                                </div>
                                <Button onClick={handleJsonPaste} variant="secondary" className="bg-zinc-800 text-zinc-200 hover:bg-zinc-700">LÃ¤s in</Button>
                            </div>
                            )}
                        </div>
                        {error && (<Alert variant="destructive" className="bg-red-950/20 border-red-900 text-red-400"><AlertDescription>{String(error)}</AlertDescription></Alert>)}
                    </div>
                </div>

                <ScrollArea className="flex-1 p-6">
                    <div className="max-w-4xl mx-auto w-full pb-20">
                        {data.length > 0 && (
                        <div className="mb-4 relative flex items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                                <Input placeholder="SÃ¶k rum, vÃ¥ning, byggnad..." className="pl-9 bg-zinc-900 border-zinc-800 text-zinc-200 focus-visible:ring-emerald-600" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/>
                                {searchTerm && (<button onClick={() => setSearchTerm('')} className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300"><XCircle size={16} /></button>)}
                            </div>
                            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" onClick={expandAll} className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"><Maximize2 size={18} /></Button></TooltipTrigger><TooltipContent><p>Expandera</p></TooltipContent></Tooltip></TooltipProvider>
                            <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" size="icon" onClick={collapseAll} className="bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"><Minimize2 size={18} /></Button></TooltipTrigger><TooltipContent><p>Kollapsa</p></TooltipContent></Tooltip></TooltipProvider>
                        </div>
                        )}
                        {visibleTree.length === 0 && !loading && (
                        <div className="text-center py-20 text-zinc-600">
                            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
                            <p>{data.length > 0 ? 'Inga trÃ¤ffar pÃ¥ sÃ¶kningen.' : 'Ingen data. VÃ¤ntar pÃ¥ API...'}</p>
                        </div>
                        )}
                        <div className="space-y-1">
                        {visibleTree.map((node, index) => (
                            <TreeNode key={node.id || node.fmGuid || index} node={node} globalExpandState={globalExpandState} onShowMatrix={setMatrixNode} />
                        ))}
                        </div>
                    </div>
                </ScrollArea>
            </>
        )}

        {/* Modaler */}
        {matrixNode && (
            <PropertyMatrixModal 
                node={matrixNode} 
                onClose={() => setMatrixNode(null)} 
                onSave={handleSaveProperties}
            />
        )}
        
        {/* Viewer Modal - Triggas nu av manuell vy */}
        {viewerData && (
            <ViewerModal 
                fmGuid={viewerData.fmGuid} 
                modelIds={viewerData.modelIds}
                token={token} 
                onClose={() => setViewerData(null)} 
            />
        )}

      </div>
    </div>
  );
}
