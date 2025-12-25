'use client';

import React, { useState, useEffect, useRef, useCallback, useContext, useMemo } from 'react';
import { 
    MessageSquare, Mic, Send, Search, Sparkles, LayoutDashboard, Box, Shield, Settings, 
    User, LogIn, LogOut, Bell, Database, Share2, FileJson, CheckCircle2, GitBranch, 
    Sun, Moon, MoreVertical, Menu as MenuIcon, Activity, Archive, X, Link, ExternalLink, 
    ChevronRight, Minimize2, Maximize2, FileText, ArrowLeft, ArrowRight, MapPin, Clock, MoreHorizontal, 
    Building2, LayoutGrid, Globe, Map as MapIcon, AlertTriangle, Info, Eye, EyeOff, Lock, 
    User as UserIcon, Key, RefreshCw, Check, XCircle, HelpCircle, Settings2, Scan, 
    Navigation, Plus, Trash2, Edit3, Image as ImageIcon, Hash, Layers, FileText as DocIcon, 
    Cuboid, File, Download, Filter, BarChart2, TrendingUp, Zap, ClipboardList, AlertCircle, 
    Sliders, ListPlus, Monitor, Camera, ChevronDown, Droplets, Wind, Gauge, Thermometer,
    Bug, Home, ChevronLeft, Loader2, Folder, FolderOpen, FileImage, MousePointer2, Ruler,
    Menu, LifeBuoy, MessageCircle, HelpCircle as HelpIcon, CheckCircle, Image as ImgIcon,
    Network, ChevronDown as ChevronDownIcon, Server, KeyRound, Bot, Table as TableIcon, DoorOpen,
    Maximize2 as Maximize2Icon, Minimize2 as Minimize2Icon, Play, FileQuestion, Users,
    Video, BoxSelect, ArrowUpRight, BarChart, View, Pencil, Save, X as XIcon, ArrowUpDown, ChevronUp,
    MoreVertical as MoreVerticalIcon, Radar, Globe2, PieChart, TrendingDown, Package, ShieldCheck,
    Smartphone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

/**
 * Global Error Boundary
 * Fångar fel i renderingen för att undvika vit skärm.
 */
class ErrorBoundary extends React.Component<{children: React.ReactNode}, { hasError: boolean, error: Error | null }> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Applikationen kraschade:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen bg-red-50 text-red-800 p-4 font-sans">
          <div className="border border-red-200 bg-white p-6 rounded shadow-lg max-w-md">
            <h2 className="text-lg font-bold mb-2">Ett fel uppstod</h2>
            <p className="text-sm font-mono bg-red-100 p-2 rounded mb-4 overflow-auto max-h-40">
              {this.state.error && this.state.error.toString()}
            </p>
            <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
            >
                Ladda om sidan
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- 0. KONSTANTER & CONFIG ---

const AppContext = React.createContext<any>(null);
const CESIUM_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MzYxODRjMi0xMjRhLTQxYWQtYWE1Zi1mMjc3ZjNkOWExYjMiLCJpZCI6MjgyMTIyLCJpYXQiOjE3NDEzMzMwMzB9.Dg4SiqhsUDZNi0qRXDPRziso3xpEkyZYKom_iUGjSLM";

const NORDIC_CITIES = [
    { name: "Stockholm", lat: 59.3293, lng: 18.0686 },
    { name: "Oslo", lat: 59.9139, lng: 10.7522 },
    { name: "Köpenhamn", lat: 55.6761, lng: 12.5683 },
    { name: "Helsingfors", lat: 60.1699, lng: 24.9384 },
    { name: "Göteborg", lat: 57.7089, lng: 11.9746 },
    { name: "Malmö", lat: 55.6049, lng: 13.0038 },
    { name: "Bergen", lat: 60.3913, lng: 5.3221 },
    { name: "Århus", lat: 56.1629, lng: 10.2039 },
    { name: "Tammerfors", lat: 61.4978, lng: 23.7610 }
];

const THEMES: Record<string, Record<string, string>> = {
    dark: {
        bg: 'bg-[#0a0a0a]', bgSec: 'bg-[#111111]', border: 'border-zinc-800',
        text: 'text-zinc-100', textSec: 'text-zinc-400', accent: 'blue-600',
        card: 'bg-zinc-900', input: 'bg-zinc-950', hover: 'hover:bg-zinc-800'
    },
    light: {
        bg: 'bg-zinc-100', bgSec: 'bg-white', border: 'border-zinc-400',
        text: 'text-zinc-950', textSec: 'text-zinc-700', accent: 'blue-700',
        card: 'bg-white', input: 'bg-zinc-200', hover: 'hover:bg-zinc-300'
    }
};

const BUILDING_IMAGES = [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516156008625-3a9d60fa1d78?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1554435493-93422e8220c8?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464938050520-ef2270bb8ce8?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600&auto=format&fit=crop"
];

const getRandomImage = (id: string | number) => {
    if (!id) return BUILDING_IMAGES[0];
    const index = String(id).charCodeAt(0) % BUILDING_IMAGES.length;
    return BUILDING_IMAGES[index];
};

const getRandomizedCoordinates = () => {
    const city = NORDIC_CITIES[Math.floor(Math.random() * NORDIC_CITIES.length)];
    // Add a small random variation (approx 0.5 degrees, ~55km)
    const latOffset = (Math.random() - 0.5) * 1.0; 
    const lngOffset = (Math.random() - 0.5) * 1.0;
    return {
        lat: city.lat + latOffset,
        lng: city.lng + lngOffset
    };
};

const DEFAULT_APP_CONFIGS: Record<string, any> = {
    insights: { label: 'Insights', url: '', icon: BarChart2, username: '', password: '', openMode: 'internal' },
    fma_plus: { label: 'FMA+', url: 'https://swg-demo.bim.cloud/', icon: Building2, username: '', password: '', openMode: 'external' },
    asset_plus: { 
        label: 'Asset+', 
        url: 'https://stage-demo-asset-plus.serviceworksglobal.cloud/api/v1/AssetDB', 
        icon: Box, 
        authUrl: 'https://sso-test.serviceworksglobal.cloud/realms/AssetPlusStaging/protocol/openid-connect/token', 
        clientId: 'asset-api', 
        subscriptionKey: 'e132b81e-45ba-43a3-8513-83d77ab2dbb7', 
        username: 'paljanson@swg.com', 
        password: 'Huggej2050!',
        openMode: 'internal'
    },
    iot: { label: 'IOT+', url: '', icon: Zap, apiKey: '', secret: '', username: '', password: '', openMode: 'internal' },
    original_archive: { label: 'Archive', url: '', icon: Archive, username: '', password: '', openMode: 'internal' },
    radar: { label: 'Radar', url: '', icon: Radar, username: '', password: '', openMode: 'internal' },
};

// --- 1. UTILITY FUNCTIONS ---

function buildTree(flatData: any[]) {
    const groupsByName: Record<string, any> = {}; 
    const levelsByName: Record<string, any> = {}; 
    const orphans: any[] = [];
    const processedIds = new Set();
  
    const getLevelKey = (buildingDesig: string, levelName: string) => {
        const b = buildingDesig || "UnknownBldg";
        const l = levelName ? levelName.trim().toLowerCase() : "unknownlevel";
        return `${b}::${l}`;
    };
  
    flatData.forEach(item => {
      if (item.objectType === 2) {
        if (item.fmGuid && processedIds.has(item.fmGuid)) return;
        if (item.fmGuid) processedIds.add(item.fmGuid);
  
        const groupName = item.buildingCommonName || item.buildingDesignation || "Övriga byggnader";
        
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
      group.children.sort((a: any, b: any) => {
         const nameA = a.commonName || a.designation || '';
         const nameB = b.commonName || b.designation || '';
         return nameA.localeCompare(nameB, undefined, { numeric: true });
      });
  
      group.children.forEach((level: any) => {
        level.children.sort((a: any, b: any) => (a.designation || '').localeCompare(b.designation || '', undefined, { numeric: true }));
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

function filterTree(nodes: any[], term: string): any[] {
    if (!nodes) return [];
    const lowerTerm = String(term).toLowerCase();
    return nodes.map(node => {
        const filteredChildren = filterTree(node.children || [], term);
        const matchesSelf = String(node.name || '').toLowerCase().includes(lowerTerm);
        if (matchesSelf || filteredChildren.length > 0) return { ...node, children: filteredChildren, forceOpen: filteredChildren.length > 0 || matchesSelf };
        return null;
    }).filter(Boolean);
}

// --- 2. COMPONENTS ---

const ScrollArea = ({ children, className = '' }: {children: React.ReactNode, className?: string}) => (
    <div className={`overflow-auto scrollbar-thin scrollbar-thumb-zinc-500 scrollbar-track-transparent ${className}`}>{children}</div>
);

const Tooltip = ({ children, text }: {children: React.ReactNode, text: string}) => (
    <div className="group relative inline-block">
        {children}
        <div className="invisible group-hover:visible absolute z-50 px-2 py-1 text-[10px] font-bold text-white bg-zinc-800 rounded shadow-xl -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none transition-all">
            {String(text)}
        </div>
    </div>
);

const Button = ({ children, onClick, className = '', variant = 'default', disabled = false, title = '' }: {children: React.ReactNode, onClick?: (e: React.MouseEvent) => void, className?: string, variant?: string, disabled?: boolean, title?: string}) => {
    const variants: Record<string, string> = {
        default: 'bg-zinc-800 hover:bg-zinc-700 text-white',
        ghost: 'hover:bg-white/10 hover:text-current opacity-80 hover:opacity-100',
        primary: 'bg-blue-600 hover:bg-blue-500 text-white',
        sparkle: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 text-white shadow-lg'
    };
    const handleClick = (e: React.MouseEvent) => { 
        if(e) e.stopPropagation(); // Stoppa propagerande klick som default
        if (onClick) onClick(e); 
    };
    const btn = <button disabled={disabled} onClick={handleClick} className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-all p-2 ${variants[variant] || variants.default} ${className}`}>{children}</button>;
    return title ? <Tooltip text={String(title)}>{btn}</Tooltip> : btn;
};

// --- INSIGHTS DASHBOARD MOCKUP ---
const InsightsDashboard = () => {
    return (
        <ScrollArea className="h-full bg-zinc-50 dark:bg-black p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
                            <Activity className="text-green-500" /> Fastighetsinsikter
                        </h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-1">Översikt över beståndets prestanda, areor och nyttjandegrad.</p>
                    </div>
                    <div className="flex gap-2 bg-white dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
                        <Button variant="ghost" className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Denna Månad</Button>
                        <Button variant="default" className="text-xs font-bold bg-zinc-900 dark:bg-zinc-700">Detta Kvartal</Button>
                        <Button variant="ghost" className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Detta År</Button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Area (LOA)</p>
                                <h3 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">142,500 <span className="text-lg text-zinc-400 font-medium">m²</span></h3>
                            </div>
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-blue-600 dark:text-blue-400"><Maximize2Icon size={24}/></div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-green-600 font-bold bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full w-fit">
                            <TrendingUp size={14}/> +2.4% vs fg. år
                        </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Genomsnittlig Nyttjandegrad</p>
                                <h3 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">68.4 <span className="text-lg text-zinc-400 font-medium">%</span></h3>
                            </div>
                            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl text-purple-600 dark:text-purple-400"><Users size={24}/></div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-red-500 font-bold bg-red-50 dark:bg-red-900/20 px-3 py-1 rounded-full w-fit">
                            <TrendingDown size={14}/> -1.2% vakansökning
                        </div>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Energieffektivitet (Snitt)</p>
                                <h3 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">84 <span className="text-lg text-zinc-400 font-medium">kWh/m²</span></h3>
                            </div>
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl text-yellow-600 dark:text-yellow-400"><Zap size={24}/></div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-green-600 font-bold bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full w-fit">
                            <TrendingUp size={14}/> 5% bättre än mål
                        </div>
                    </div>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Bar Chart Mockup */}
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2"><BarChart2 size={18} className="text-blue-500"/> Energiförbrukning per byggnad (Top 5)</h3>
                            <button className="text-xs text-zinc-500 hover:text-zinc-900 font-medium">Exportera CSV</button>
                        </div>
                        <div className="h-64 flex items-end justify-between gap-4 px-2">
                            {[
                                { label: 'Hus A', val: 75, color: 'bg-blue-500' },
                                { label: 'Hus B', val: 45, color: 'bg-blue-400' },
                                { label: 'Hus C', val: 90, color: 'bg-indigo-500' },
                                { label: 'Hus D', val: 60, color: 'bg-blue-300' },
                                { label: 'Hus E', val: 30, color: 'bg-blue-200' },
                            ].map((bar, i) => (
                                <div key={i} className="flex flex-col items-center flex-1 group cursor-pointer">
                                    <div className="relative w-full rounded-t-lg bg-zinc-100 dark:bg-zinc-800 h-full flex items-end overflow-hidden">
                                        <div 
                                            className={`w-full ${bar.color} transition-all duration-500 group-hover:opacity-80`} 
                                            style={{ height: `${bar.val}%` }}
                                        >
                                            <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap transition-opacity">
                                                {bar.val} kWh/m²
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-zinc-500 mt-2 uppercase">{bar.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Donut Chart Mockup (CSS Conic Gradient) */}
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2"><PieChart size={18} className="text-purple-500"/> Areafördelning (Typ)</h3>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
                            <div className="relative w-48 h-48 rounded-full" 
                                style={{ 
                                    background: 'conic-gradient(#3b82f6 0% 45%, #8b5cf6 45% 75%, #10b981 75% 90%, #f59e0b 90% 100%)' 
                                }}>
                                <div className="absolute inset-4 bg-white dark:bg-zinc-900 rounded-full flex flex-col items-center justify-center">
                                    <span className="text-3xl font-black text-zinc-900 dark:text-white">100%</span>
                                    <span className="text-[10px] text-zinc-500 uppercase font-bold">Beläggning</span>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                    <div><p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Kontorsyta</p><p className="text-[10px] text-zinc-500">45% (64,125 m²)</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                    <div><p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Allmänna ytor</p><p className="text-[10px] text-zinc-500">30% (42,750 m²)</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                    <div><p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Teknik & Lager</p><p className="text-[10px] text-zinc-500">15% (21,375 m²)</p></div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                    <div><p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Övrigt</p><p className="text-[10px] text-zinc-500">10% (14,250 m²)</p></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2"><TableIcon size={18} className="text-zinc-500"/> Detaljerad Fastighetsstatus</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs md:text-sm">
                            <thead className="bg-zinc-50 dark:bg-zinc-950 text-zinc-500 uppercase font-bold text-[10px]">
                                <tr>
                                    <th className="p-4">Fastighet</th>
                                    <th className="p-4 text-right">Area (m²)</th>
                                    <th className="p-4 text-center">Beläggning</th>
                                    <th className="p-4 text-center">Energiklass</th>
                                    <th className="p-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
                                {[
                                    { name: 'Huvudkontoret Stockholm', area: '12,500', occ: '92%', energy: 'A', status: 'Optimal' },
                                    { name: 'Logistikcenter Gbg', area: '24,000', occ: '45%', energy: 'C', status: 'Varning' },
                                    { name: 'Regionkontor Malmö', area: '5,200', occ: '78%', energy: 'B', status: 'Bra' },
                                    { name: 'Lab Tech Hub', area: '8,900', occ: '88%', energy: 'A', status: 'Optimal' },
                                    { name: 'Lager Norr', area: '15,000', occ: '20%', energy: 'D', status: 'Kritisk' },
                                ].map((row, i) => (
                                    <tr key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                                        <td className="p-4 font-bold text-zinc-900 dark:text-white">{row.name}</td>
                                        <td className="p-4 text-right font-mono">{row.area}</td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded font-bold text-[10px] ${parseInt(row.occ) > 80 ? 'bg-green-100 text-green-700' : parseInt(row.occ) < 50 ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {row.occ}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center font-bold">{row.energy}</td>
                                        <td className="p-4 text-right">
                                            <span className="flex items-center justify-end gap-2 text-[10px] font-bold uppercase tracking-wider">
                                                <div className={`w-2 h-2 rounded-full ${row.status === 'Optimal' ? 'bg-green-500' : row.status === 'Kritisk' ? 'bg-red-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                                                {row.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </ScrollArea>
    );
};

const TreeNode = ({ node, level = 0, theme, onShowProperties, onShowMap }: {node: any, level?: number, theme: Record<string,string>, onShowProperties: (node:any)=>void, onShowMap: (node:any)=>void}) => {
    const [isOpen, setIsOpen] = useState(false);
    useEffect(() => { if(node.forceOpen) setIsOpen(true); }, [node.forceOpen]);
    
    if (!node) return null;
    const getIcon = () => {
        if (node.type === 'building' || node.type === 'group') return <Building2 size={14} className="text-blue-500"/>;
        if (node.type === 'storey' || node.type === 'level') return <Layers size={14} className="text-green-600"/>;
        if (node.type === 'space') return <DoorOpen size={14} className="text-orange-500"/>;
        return <Cuboid size={14} className="text-gray-500"/>;
    };

    return (
        <div className="select-none">
            <div 
                className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-zinc-800/50 transition-colors text-xs group border-b border-transparent hover:border-zinc-800`} 
                style={{ paddingLeft: `${level * 1.25}rem` }} 
                onClick={(e) => { 
                    e.stopPropagation(); 
                    if(node.children && node.children.length > 0) setIsOpen(!isOpen); 
                }}
            >
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                    {node.children && node.children.length > 0 ? (
                        <ChevronRight size={14} className={`text-zinc-500 transition-transform shrink-0 ${isOpen ? 'rotate-90' : ''}`} />
                    ) : <span className="w-3.5 shrink-0" />}
                    {getIcon()}
                    <span className={`truncate font-medium ${level === 0 ? 'text-white' : 'text-zinc-300'}`}>{String(node.name || 'Unnamed')}</span>
                </div>
                
                {/* Funktionsknappar: Alltid synliga för bättre UX på touch */}
                <div className="flex items-center gap-1 pl-2" onClick={(e) => e.stopPropagation()}>
                    {node.type === 'building' && onShowMap && (
                         <Button variant="ghost" className="h-6 w-6 p-0 text-zinc-400 hover:text-blue-400 hover:bg-blue-500/10" onClick={(e) => { e.stopPropagation(); onShowMap(node); }} title="Visa på karta">
                            <Globe size={14} />
                        </Button>
                    )}
                    <Button variant="ghost" className="h-6 w-6 p-0 text-zinc-400 hover:text-white hover:bg-zinc-700" onClick={(e) => { e.stopPropagation(); onShowProperties(node); }} title="Visa egenskaper">
                        <FileText size={14} />
                    </Button>
                </div>
            </div>
            {isOpen && node.children && (
                <div className="border-l border-zinc-800 ml-3">
                    {node.children.map((child: any) => <TreeNode key={child.id || Math.random()} node={child} level={level + 1} theme={theme} onShowProperties={onShowProperties} onShowMap={onShowMap} />)}
                </div>
            )}
        </div>
    );
};

const CesiumViewer = ({ facilities, onLocationPick, enablePicker = false, initialCoordinates, onSearchAndZoom, viewMode = 'map', activeFacility, onSelectFacility }: { facilities: any[], onLocationPick?: any, enablePicker?: boolean, initialCoordinates?: any, onSearchAndZoom?: any, viewMode?: string, activeFacility?: any, onSelectFacility?: any }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<any>(null);
    const safeFacilities = useMemo(() => Array.isArray(facilities) ? facilities : [], [facilities]);

    useEffect(() => {
        if (viewerRef.current && onSearchAndZoom && onSearchAndZoom.lat) {
             try {
                viewerRef.current.camera.flyTo({
                    destination: (window as any).Cesium.Cartesian3.fromDegrees(onSearchAndZoom.lng, onSearchAndZoom.lat, 500),
                    duration: 1.5
                });
             } catch (e) { console.error("FlyTo error", e); }
        }
    }, [onSearchAndZoom]);

    useEffect(() => {
        if (!(window as any).Cesium) {
            const script = document.createElement('script');
            script.src = 'https://cesium.com/downloads/cesiumjs/releases/1.108/Build/Cesium/Cesium.js';
            script.onload = () => initCesium();
            document.head.appendChild(script);
            const link = document.createElement('link');
            link.rel = 'stylesheet'; 
            link.href = 'https://cesium.com/downloads/cesiumjs/releases/1.108/Build/Cesium/Widgets/widgets.css';
            document.head.appendChild(link);
        } else { initCesium(); }

        async function initCesium() {
            if (viewerRef.current || !containerRef.current || !(window as any).Cesium) return;
            (window as any).Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;
            try {
                const viewer = new (window as any).Cesium.Viewer(containerRef.current, {
                    terrain: (window as any).Cesium.Terrain.fromWorldTerrain(),
                    animation: false, timeline: false, baseLayerPicker: false,
                    geocoder: false, homeButton: false, navigationHelpButton: false, sceneModePicker: false,
                    infoBox: false, selectionIndicator: false
                });
                
                try {
                    const googleTileset = await (window as any).Cesium.Cesium3DTileset.fromIonAssetId(2275207);
                    viewer.scene.primitives.add(googleTileset);
                } catch (err) { console.warn("Tileset load error", err); }
                
                viewer.camera.flyTo({
                    destination: (window as any).Cesium.Cartesian3.fromDegrees(16.5, 62.0, 3000000), 
                    duration: 3
                });

                viewerRef.current = viewer;

                // Click Handler
                const handler = new (window as any).Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
                handler.setInputAction((click: any) => {
                    const pickedObject = viewer.scene.pick(click.position);
                    if ((window as any).Cesium.defined(pickedObject) && pickedObject.id && pickedObject.id.facilityId) {
                         const facilityId = pickedObject.id.facilityId;
                         const facility = safeFacilities.find(f => f.buildingBimObjectId === facilityId);
                         if (facility && onSelectFacility) {
                             onSelectFacility(facility);
                         }
                    } else if (enablePicker) {
                        const cartesian = viewer.camera.pickEllipsoid(click.position, viewer.scene.globe.ellipsoid);
                        if (cartesian) {
                            const cartographic = (window as any).Cesium.Cartographic.fromCartesian(cartesian);
                            const newCoords = { 
                                lat: (window as any).Cesium.Math.toDegrees(cartographic.latitude), 
                                lng: (window as any).Cesium.Math.toDegrees(cartographic.longitude) 
                            };
                            viewer.entities.removeAll();
                            viewer.entities.add({
                                position: cartesian,
                                point: { pixelSize: 15, color: (window as any).Cesium.Color.RED, outlineColor: (window as any).Cesium.Color.WHITE, outlineWidth: 2 }
                            });
                            onLocationPick(newCoords);
                        }
                    }
                }, (window as any).Cesium.ScreenSpaceEventType.LEFT_CLICK);


                safeFacilities.forEach(f => {
                    if (f.coordinates?.lat && f.coordinates?.lng) {
                        const scale = window.innerWidth < 768 ? 0.3 : 0.5;
                        const labelOffset = -1 * (64 * scale + 10);

                        viewer.entities.add({
                            facilityId: f.buildingBimObjectId, 
                            position: (window as any).Cesium.Cartesian3.fromDegrees(f.coordinates.lng, f.coordinates.lat),
                            billboard: {
                                image: `data:image/svg+xml;charset=utf-8,
                                    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect x="12" y="20" width="40" height="40" rx="4" fill="%232563EB" stroke="white" stroke-width="3"/>
                                        <rect x="20" y="30" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                        <rect x="36" y="30" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                        <rect x="20" y="44" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                        <rect x="36" y="44" width="8" height="8" fill="white" fill-opacity="0.8"/>
                                        <path d="M12 20L32 4L52 20H12Z" fill="%231E40AF" stroke="white" stroke-width="3"/>
                                    </svg>`,
                                verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM,
                                heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
                                scale: scale,
                                disableDepthTestDistance: Number.POSITIVE_INFINITY 
                            },
                            label: { 
                                text: String(f.name || f.buildingMetaDataName || 'Building'), 
                                font: '14px sans-serif',
                                style: (window as any).Cesium.LabelStyle.FILL_AND_OUTLINE, 
                                outlineWidth: 2, 
                                verticalOrigin: (window as any).Cesium.VerticalOrigin.BOTTOM, 
                                pixelOffset: new (window as any).Cesium.Cartesian2(0, labelOffset),
                                fillColor: (window as any).Cesium.Color.WHITE,
                                outlineColor: (window as any).Cesium.Color.BLACK,
                                heightReference: (window as any).Cesium.HeightReference.CLAMP_TO_GROUND, 
                                disableDepthTestDistance: Number.POSITIVE_INFINITY
                            }
                        });
                    }
                });

                if (initialCoordinates && initialCoordinates.lat && initialCoordinates.lng) {
                    viewer.camera.flyTo({
                        destination: (window as any).Cesium.Cartesian3.fromDegrees(initialCoordinates.lng, initialCoordinates.lat, 1500),
                        duration: 2
                    });
                }

            } catch (error) { console.error("Cesium error", error); }
        }
        return () => { if (viewerRef.current) { viewerRef.current.destroy(); viewerRef.current = null; } };
    }, [safeFacilities, enablePicker, initialCoordinates, onLocationPick, onSelectFacility]);

    if (viewMode === '2d' || viewMode === '3d') return <div className="w-full h-full rounded-xl overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-zinc-500"><BoxSelect size={48} className="mb-4 opacity-50" /><h3 className="text-xl font-bold mb-2">View Under Development</h3></div>;
    if (viewMode === '360') return <div className="w-full h-full rounded-xl overflow-hidden bg-zinc-950 flex flex-col items-center justify-center text-zinc-500 relative"><div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center" /><div className="z-10 text-center p-8 bg-black/50 backdrop-blur-md rounded-2xl max-w-lg"><Video size={48} className="mb-4 mx-auto text-blue-500" /><h3 className="text-xl font-bold mb-2 text-white">PC+ 360 Viewer: {activeFacility?.buildingMetaDataName || activeFacility?.name || 'Unknown'}</h3><p className="text-sm text-zinc-300 mb-6">Displaying panoramic data for facility.</p><div className="bg-zinc-900/80 p-4 rounded-lg border border-zinc-700 mb-6"><label className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Active Ivion Site ID</label><div className="font-mono text-lg text-green-400 font-bold tracking-wider">{activeFacility?.ivionSiteId || 'NOT_CONFIGURED'}</div></div></div></div>;

    return <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden shadow-2xl bg-zinc-900" />;
};

const UrlConfigModal = ({ isOpen, onClose, configs, onSave, onTestToken }: { isOpen: boolean, onClose: ()=>void, configs: Record<string, any>, onSave: (configs: Record<string,any>)=>void, onTestToken: (config:any)=>Promise<boolean> }) => {
    const [localConfigs, setLocalConfigs] = useState(configs);
    const [tab, setTab] = useState('apps');
    const [selectedApp, setSelectedApp] = useState(Object.keys(configs)[0]);
    const [testStatus, setTestStatus] = useState<string | null>(null);

    useEffect(() => { if (configs) setLocalConfigs(configs); }, [configs]);

    const handleTest = async () => {
        setTestStatus('testing');
        const success = await onTestToken(localConfigs.asset_plus);
        setTestStatus(success ? 'success' : 'fail');
        setTimeout(() => setTestStatus(null), 3000);
    };

    const handleChange = (appId: string, field: string, value: string) => {
        setLocalConfigs(prev => ({ ...prev, [appId]: { ...prev[appId], [field]: value } }));
    };

    if (!isOpen || !localConfigs) return null;

    const currentAppConfig = localConfigs[selectedApp];

    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
             <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col max-h-[90vh] text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center"><h2 className="text-xl font-bold">Applikationsinställningar</h2><Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button></div>
                <div className="flex border-b border-zinc-800">
                    <button onClick={() => setTab('apps')} className={`px-6 py-3 text-sm font-medium ${tab === 'apps' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Appar</button>
                    <button onClick={() => setTab('map')} className={`px-6 py-3 text-sm font-medium ${tab === 'map' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>Kartor</button>
                    <button onClick={() => setTab('api')} className={`px-6 py-3 text-sm font-medium ${tab === 'api' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-zinc-500'}`}>API</button>
                </div>
                
                {/* Changed to flex-col on mobile, flex-row on md to allow scrolling down on mobile */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                    {tab === 'apps' ? (
                        <>
                            {/* Left Sidebar for App Selection (Becomes Top List on Mobile) */}
                            <div className="w-full md:w-64 max-h-48 md:max-h-full border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950/50 p-2 overflow-y-auto flex-shrink-0">
                                {Object.entries(localConfigs).map(([key, config]) => {
                                    const Icon = config.icon || Box;
                                    return (
                                        <button
                                            key={key}
                                            onClick={() => setSelectedApp(key)}
                                            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors mb-1 ${selectedApp === key ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'}`}
                                        >
                                            <Icon size={16} />
                                            {config.label || key}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Right Content Area for Form */}
                            <ScrollArea className="flex-1 p-4 md:p-8 bg-zinc-900">
                                <div className="max-w-xl mx-auto space-y-8">
                                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-800">
                                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                            {currentAppConfig.icon ? <currentAppConfig.icon size={24} /> : <Box size={24}/>}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">{currentAppConfig.label || 'Unknown App'}</h3>
                                            <p className="text-xs text-zinc-500 uppercase tracking-wider">Konfiguration</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Visningsnamn (Label)</label>
                                            <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.label || ''} onChange={e => handleChange(selectedApp, 'label', e.target.value)} />
                                        </div>

                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">URL / Endpoint</label>
                                            <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.url || ''} onChange={e => handleChange(selectedApp, 'url', e.target.value)} placeholder="https://..." />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Användarnamn</label>
                                                <input className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.username || ''} onChange={e => handleChange(selectedApp, 'username', e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Lösenord</label>
                                                <input type="password" className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" value={currentAppConfig.password || ''} onChange={e => handleChange(selectedApp, 'password', e.target.value)} />
                                            </div>
                                        </div>

                                        {/* Öppningsläge */}
                                        <div className="pt-4 border-t border-zinc-800">
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-2 block">Öppningsläge</label>
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'internal')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'internal' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <LayoutDashboard size={16} /> Internt
                                                </button>
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'external')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'external' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <ExternalLink size={16} /> Extern Flik
                                                </button>
                                                <button 
                                                    onClick={() => handleChange(selectedApp, 'openMode', 'mobile')}
                                                    className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 ${currentAppConfig.openMode === 'mobile' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                                                >
                                                    <Smartphone size={16} /> Mobilapp
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </ScrollArea>
                        </>
                    ) : tab === 'api' ? (
                        <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-zinc-900">
                            {/* Asset+ Config Section */}
                            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-blue-400 flex items-center gap-2"><Box size={16} /> Asset+ API Configuration</h3>
                                    <Button onClick={handleTest} variant={testStatus === 'success' ? 'primary' : 'default'} className="h-8 text-[10px] gap-2" disabled={testStatus === 'testing'}>
                                        {testStatus === 'testing' ? <Loader2 size={12} className="animate-spin" /> : <KeyRound size={12} />}
                                        {testStatus === 'success' ? 'Anslutning OK' : testStatus === 'fail' ? 'Misslyckades' : 'Testa Token'}
                                    </Button>
                                </div>
                                <div className="space-y-4">
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Auth URL</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.authUrl || ''} onChange={e => handleChange('asset_plus', 'authUrl', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Client ID</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.clientId || ''} onChange={e => handleChange('asset_plus', 'clientId', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Subscription Key</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.subscriptionKey || ''} onChange={e => handleChange('asset_plus', 'subscriptionKey', e.target.value)} /></div>
                                    
                                    {/* Added Username/Password fields here */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Username</label>
                                            <input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.username || ''} onChange={e => handleChange('asset_plus', 'username', e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500">Password</label>
                                            <input type="password" className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none" value={localConfigs.asset_plus?.password || ''} onChange={e => handleChange('asset_plus', 'password', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* IoT Config Section */}
                            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <h3 className="text-sm font-bold text-yellow-400 flex items-center gap-2"><Zap size={16} /> IoT API Configuration</h3>
                                <div className="space-y-4">
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">API Key</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-yellow-500 outline-none" value={localConfigs.iot?.apiKey || ''} onChange={e => handleChange('iot', 'apiKey', e.target.value)} /></div>
                                    <div><label className="text-[10px] uppercase font-bold text-zinc-500">Secret</label><input type="password" className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm focus:border-yellow-500 outline-none" value={localConfigs.iot?.secret || ''} onChange={e => handleChange('iot', 'secret', e.target.value)} /></div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                             <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-4">
                                <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2"><Globe size={16} /> Cesium Configuration</h3>
                                <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ion Access Token</label><input className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-sm" value={CESIUM_TOKEN} readOnly /></div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3"><Button onClick={onClose} variant="ghost">Avbryt</Button><Button onClick={() => { onSave(localConfigs); onClose(); }} variant="primary">Spara Ändringar</Button></div>
             </div>
        </div>
    );
};

const FacilityEditModal = ({ isOpen, onClose, facility, onSave }: {isOpen:boolean, onClose:()=>void, facility:any, onSave:(facility:any)=>void}) => {
    const [localData, setLocalData] = useState<any>({});
    
    useEffect(() => {
        if (facility) {
            // Keep only non-complex values for editing
            const editableData = Object.entries(facility).reduce((acc, [key, value]) => {
                if (typeof value !== 'object' || value === null) {
                    acc[key] = value;
                }
                return acc;
            }, {} as any);
            setLocalData(editableData);
        }
    }, [facility]);

    const handleSave = () => {
        onSave({ ...facility, ...localData });
        onClose();
    };
    
    if (!isOpen || !facility) return null;

    return (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera Egenskaper</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(localData).map(([key, value]) => (
                            <div key={key}>
                                <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate">{key}</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" 
                                    value={value || ''}
                                    onChange={e => setLocalData(prev => ({ ...prev, [key]: e.target.value }))}
                                />
                            </div>
                        ))}
                    </div>
                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSave} variant="primary" className="gap-2"><Save size={16}/>Spara</Button>
                </div>
            </div>
        </div>
    );
};


const AssetListModal = ({ isOpen, onClose, facility, appConfigs }: {isOpen:boolean, onClose:()=>void, facility:any, appConfigs: any}) => {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editingAsset, setEditingAsset] = useState<any>(null);

    const fetchAssets = useCallback(async () => {
        if (!facility?.fmGuid) return;
        setLoading(true);
        setError(null);
        try {
            const config = appConfigs.asset_plus;
            const tokenParams = new URLSearchParams();
            tokenParams.append('grant_type', 'password');
            tokenParams.append('client_id', config.clientId);
            tokenParams.append('username', config.username);
            tokenParams.append('password', config.password);

            const tokenResponse = await fetch(config.authUrl, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: tokenParams });
            if (!tokenResponse.ok) throw new Error("Authentication failed.");
            const tokenData = await tokenResponse.json();

            const payload = { outputType: "raw", apiKey: config.subscriptionKey, filter: [["buildingFmGuid", "=", facility.fmGuid]] };
            const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${tokenData.access_token}`, 'Content-Type': 'application/json', 'Ocp-Apim-Subscription-Key': config.subscriptionKey },
                body: JSON.stringify(payload)
            });
            if (!dataResponse.ok) throw new Error("Failed to fetch assets.");
            const result = await dataResponse.json();
            setAssets(result.data || []);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [facility, appConfigs]);

    useEffect(() => {
        if (isOpen) {
            fetchAssets();
        }
    }, [isOpen, fetchAssets]);

    const handleSaveAsset = (updatedAsset: any) => {
        // Mock save for now
        setAssets(prev => prev.map(a => a.fmGuid === updatedAsset.fmGuid ? updatedAsset : a));
        setEditingAsset(null);
        // Here you would add the API call to actually save the data back to Asset+
    };

    return (
        <>
            <div className={`fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                        <h2 className="text-xl font-bold flex items-center gap-3"><Package size={18} className="text-blue-500"/>Assets för {facility?.name}</h2>
                        <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-zinc-500 gap-2"><Loader2 className="animate-spin" /> Laddar assets...</div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full text-red-500">{error}</div>
                    ) : (
                        <ScrollArea className="h-full">
                            <table className="w-full text-left text-sm">
                                <thead className="sticky top-0 bg-zinc-950/80 backdrop-blur-sm">
                                    <tr className="border-b border-zinc-800">
                                        <th className="p-3 font-semibold text-zinc-400">Designation</th>
                                        <th className="p-3 font-semibold text-zinc-400">Common Name</th>
                                        <th className="p-3 font-semibold text-zinc-400">Type</th>
                                        <th className="p-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {assets.map(asset => (
                                        <tr key={asset.fmGuid} className="hover:bg-zinc-800/50">
                                            <td className="p-3 font-mono text-xs">{asset.designation}</td>
                                            <td className="p-3">{asset.commonName}</td>
                                            <td className="p-3 text-zinc-500">{asset.ObjectTypeValue}</td>
                                            <td className="p-3 text-right">
                                                <Button variant="ghost" size="sm" onClick={() => setEditingAsset(asset)}>Redigera</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </ScrollArea>
                    )}
                    </div>
                </div>
            </div>
            {editingAsset && (
                 <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                         <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                            <h2 className="text-xl font-bold flex items-center gap-3"><Pencil size={18} className="text-blue-500"/>Redigera Asset</h2>
                            <Button onClick={() => setEditingAsset(null)} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                        </div>
                        <ScrollArea className="flex-1 p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(editingAsset).map(([key, value]) => {
                                    // Mock read-only check. In a real app, this would come from API metadata.
                                    const isReadOnly = key === 'fmGuid' || key === 'objectType';
                                    return (
                                        <div key={key}>
                                            <label className="text-[10px] uppercase font-bold text-zinc-500 mb-1 block truncate flex items-center gap-2">{key} {isReadOnly && <Lock size={10}/>}</label>
                                            <input 
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
                                                value={value as string || ''}
                                                readOnly={isReadOnly}
                                                onChange={e => !isReadOnly && setEditingAsset((prev: any) => ({ ...prev, [key]: e.target.value }))}
                                            />
                                        </div>
                                    );
                                })}
                             </div>
                        </ScrollArea>
                        <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                            <Button onClick={() => setEditingAsset(null)} variant="ghost">Avbryt</Button>
                            <Button onClick={() => handleSaveAsset(editingAsset)} variant="primary" className="gap-2"><Save size={16}/>Spara Asset</Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};


const FacilityLandingPage = ({ facility, onClose, onEdit, onOpenMap, onOpenNavigator, onOpen2D, onOpen3D, onShowInsights, onOpen360, onShowAssets }: {facility:any, onClose:()=>void, onEdit:(facility:any)=>void, onOpenMap:()=>void, onOpenNavigator:(facility:any)=>void, onOpen2D:()=>void, onOpen3D:()=>void, onShowInsights:()=>void, onOpen360:()=>void, onShowAssets:(facility:any)=>void}) => {
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    
    return (
        <div className="absolute inset-0 z-40 bg-[#0a0a0a] flex flex-col md:flex-row overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Sidebar for Quick Actions */}
            <div className={`fixed md:static top-0 left-0 h-full z-50 md:z-auto bg-zinc-950 border-r border-zinc-800 transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 w-64 md:w-56 flex-shrink-0 flex flex-col`}>
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
                    <h3 className="text-sm font-bold uppercase text-zinc-400">Quick Actions</h3>
                    <Button variant="ghost" onClick={() => setSidebarOpen(false)} className="md:hidden h-8 w-8 p-0"><XIcon /></Button>
                </div>
                <div className="p-2 space-y-2 flex-1">
                    <Button className="w-full justify-start gap-3" variant="primary" onClick={() => onOpenNavigator(facility)}><Network size={16}/> Navigator</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpenMap}><Globe size={16}/> Karta</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={() => onShowAssets(facility)}><Package size={16}/> Visa Assets</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen2D}><LayoutGrid size={16}/> 2D</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen3D}><Cuboid size={16}/> 3D</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onOpen360}><View size={16}/> 360</Button>
                    <Button className="w-full justify-start gap-3" variant="ghost" onClick={onShowInsights}><BarChart size={16}/> Insights</Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <div className="h-40 md:h-48 relative w-full shrink-0">
                    <img src={facility.image || getRandomImage(facility.buildingBimObjectId)} className="w-full h-full object-cover" alt="Building hero" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                    <div className="absolute top-4 left-4 z-10">
                        <Button variant="ghost" className="bg-black/40 hover:bg-black/60 text-white backdrop-blur" onClick={onClose}><ArrowLeft size={20} /> Back</Button>
                    </div>
                     <div className="absolute top-4 right-4 z-10 md:hidden">
                        <Button variant="ghost" className="bg-black/40 hover:bg-black/60 text-white backdrop-blur" onClick={() => setSidebarOpen(true)}><MenuIcon size={20} /></Button>
                    </div>
                    <div className="absolute bottom-4 left-4 md:bottom-6 md:left-8">
                        <h1 className="text-2xl md:text-3xl font-black text-white mb-1">{facility.buildingMetaDataName || facility.name}</h1>
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                            <MapPin size={12} className="text-blue-500"/> 
                            <span>{facility.address || 'No Address'}</span>
                        </div>
                    </div>
                </div>
                <ScrollArea className="flex-1 p-4 md:p-8">
                     <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-white"><Info size={20} className="text-blue-500"/> Information</h3>
                            <Button variant="ghost" onClick={() => onEdit(facility)}><Edit3 size={16}/> Redigera</Button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Namn</label><p className="font-medium text-white">{facility.buildingMetaDataName || facility.name}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Adress</label><p className="font-medium text-white">{facility.address || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Area</label><p className="font-medium text-white">{facility.area || '-'}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">FmGUID</label><p className="font-mono text-xs text-zinc-400">{facility.fmGuid || facility.buildingBimObjectId}</p></div>
                            <div><label className="text-[10px] uppercase font-bold text-zinc-500">Ivion Site ID</label><p className="font-mono text-sm text-green-400">{facility.ivionSiteId || 'Not Configured'}</p></div>
                        </div>
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

const AiAssistantModal = ({ isOpen, onClose }: {isOpen: boolean, onClose: ()=>void}) => {
    const [assistantType, setAssistantType] = useState<string | null>(null);
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-2xl overflow-hidden flex flex-col p-6 text-white shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Sparkles className="text-purple-500" /> AI Assistant</h2>
                    <Button onClick={onClose} variant="ghost"><XIcon size={20} /></Button>
                </div>
                {!assistantType ? (
                    <div className="space-y-4">
                        <p className="text-zinc-400 text-sm mb-4">Choose your assistant:</p>
                        <button onClick={() => setAssistantType('ilean')} className="w-full bg-zinc-800 hover:bg-zinc-700 p-4 rounded-xl flex items-center gap-4 transition-all group">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white"><FileQuestion size={20} /></div>
                            <div className="text-left"><div className="font-bold">Ilean</div><div className="text-xs text-zinc-500">Document Assistant</div></div>
                        </button>
                        <button onClick={() => setAssistantType('gunnar')} className="w-full bg-zinc-800 hover:bg-zinc-700 p-4 rounded-xl flex items-center gap-4 transition-all group">
                            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white"><Database size={20} /></div>
                            <div className="text-left"><div className="font-bold">Gunnar</div><div className="text-xs text-zinc-500">Data Assistant</div></div>
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col h-80">
                        <div className="flex items-center gap-2 mb-4 text-sm text-zinc-400">
                            <button onClick={() => setAssistantType(null)} className="hover:text-white"><ArrowLeft size={14}/></button>
                            <span>Chatting with <b>{assistantType === 'ilean' ? 'Ilean' : 'Gunnar'}</b></span>
                        </div>
                        <div className="flex-1 bg-zinc-950 rounded-lg p-4 mb-4 border border-zinc-800"><p className="text-zinc-500 text-sm italic">Hello! I am {assistantType === 'ilean' ? 'Ilean' : 'Gunnar'}. How can I help you today?</p></div>
                        <div className="flex gap-2"><input className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" placeholder="Type a message..." /><Button variant="primary"><Send size={16}/></Button></div>
                    </div>
                )}
            </div>
        </div>
    );
};

function AppContent() {
    useEffect(() => { console.log("App mounted"); }, []);

    const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
    const [isRightSidebarOpen, setRightSidebarOpen] = useState(false);
    const [theme, setTheme] = useState('dark');
    const [activeApp, setActiveApp] = useState('home');
    const [viewMode, setViewMode] = useState('grid');
    const [isConfigOpen, setConfigOpen] = useState(false);
    const [isFacilityEditOpen, setFacilityEditOpen] = useState(false);
    const [editingFacility, setEditingFacility] = useState<any>(null);
    const [selectedFacility, setSelectedFacility] = useState<any>(null);
    const [viewing360Facility, setViewing360Facility] = useState<any>(null);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [syncStatus, setSyncStatus] = useState('idle'); // 'idle', 'loading', 'success', 'error'
    const [statusMessage, setStatusMessage] = useState<{type: string, text: string} | null>(null);
    const [isAiOpen, setIsAiOpen] = useState(false);
    const [isAssetsOpen, setIsAssetsOpen] = useState(false);
    const [assetsFacility, setAssetsFacility] = useState<any>(null);
    const [globalSearch, setGlobalSearch] = useState('');
    const [zoomTarget, setZoomTarget] = useState<any>(null);
    const [appConfigs, setAppConfigs] = useState(DEFAULT_APP_CONFIGS);
    const [facilities, setFacilities] = useState<any[]>([]); 
    const [fullTree, setFullTree] = useState<any[]>([]);
    const [treeSearch, setTreeSearch] = useState('');
    const [mockInsightsOpen, setMockInsightsOpen] = useState(false);

    const t = THEMES[theme];

    const updateData = useCallback(async (manual = false) => {
        setIsLoadingData(true);
        setSyncStatus('loading');
        if (manual) setStatusMessage({ type: 'loading', text: 'Connecting to Asset+...' });

        try {
            const config = appConfigs.asset_plus;
            if (!config.url || !config.authUrl || !config.clientId || !config.username || !config.password) {
                throw new Error("Asset+ configuration is incomplete.");
            }

            const tokenParams = new URLSearchParams();
            tokenParams.append('grant_type', 'password');
            tokenParams.append('client_id', config.clientId);
            tokenParams.append('username', config.username);
            tokenParams.append('password', config.password);

            const tokenResponse = await fetch(config.authUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: tokenParams
            });
            if (!tokenResponse.ok) throw new Error(`Authentication failed: ${tokenResponse.status}`);
            
            const tokenData = await tokenResponse.json();
            const accessToken = tokenData.access_token;

            const payload = {
                outputType: "raw",
                apiKey: config.subscriptionKey,
                filter: [["objectType", "=", 2], "or", ["objectType", "=", 3]]
            };

            const dataResponse = await fetch(`${config.url}/PublishDataServiceGetMerged`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                    'Ocp-Apim-Subscription-Key': config.subscriptionKey
                },
                body: JSON.stringify(payload)
            });
            if (!dataResponse.ok) throw new Error(`Data fetch failed: ${dataResponse.status}`);
            
            const result = await dataResponse.json();
            const dataArray = result.data || [];
            if (!Array.isArray(dataArray)) throw new Error("API did not return a valid data array.");

            const treeStructure = buildTree(dataArray);
            setFullTree(treeStructure);

            const usedCoords = new Set<string>();
            const portfolioItems = treeStructure.filter(node => node.type === 'group').map(node => {
                let coords = (node.coordinates && node.coordinates.lat && node.coordinates.lng) ? node.coordinates : null;
                if (!coords) {
                     // Try to prevent collisions
                    for (let i = 0; i < 10; i++) {
                        coords = getRandomizedCoordinates();
                        const coordKey = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
                        if (!usedCoords.has(coordKey)) {
                            usedCoords.add(coordKey);
                            break;
                        }
                        if (i === 9) console.warn("Could not find unique coordinates for", node.name);
                    }
                }
                
                return {
                    buildingBimObjectId: node.id,
                    buildingMetaDataName: node.name,
                    image: getRandomImage(node.id),
                    address: 'Multiple Addresses',
                    area: 'N/A',
                    ivionSiteId: node.ivionSiteId || '',
                    coordinates: coords,
                    stats: { energy: `${Math.floor(Math.random()*500)} kWh`, area: `${node.children.length} levels` }, 
                    ...node
                };
            });
            
            setFacilities(portfolioItems);
            
            if (manual) {
                setStatusMessage({ type: 'success', text: `Synced ${portfolioItems.length} buildings.` });
            }
            setSyncStatus('success');
    
        } catch (e: any) {
            console.error("Asset+ API Fetch failed:", e);
            setSyncStatus('error');
            setStatusMessage({ type: 'error', text: e.message || 'Failed to fetch data from Asset+.' });
            setFacilities([]);
            setFullTree([]);
        } finally {
            setIsLoadingData(false);
            if (manual) {
                setTimeout(() => setStatusMessage(null), 5000);
            }
             setTimeout(() => setSyncStatus('idle'), 5000);
        }
    }, [appConfigs.asset_plus]);


    useEffect(() => { updateData(false); }, [updateData]); 

    const handleSaveFacility = (data: any) => {
        setFacilities(prev => {
            const index = prev.findIndex(f => f.buildingBimObjectId === data.buildingBimObjectId);
            if (index !== -1) return prev.map((f, i) => i === index ? data : f);
            return [...prev, data];
        });
        setSelectedFacility(data); // update selected facility as well
        setFacilityEditOpen(false);
        setStatusMessage({ type: 'success', text: 'Changes saved (Local)' });
        setTimeout(() => setStatusMessage(null), 3000);
    };

    const toggleSidebar = () => setIsSidebarExpanded(prev => !prev);
    
    const handleSearch = (e: React.KeyboardEvent) => {
        if(e.key === 'Enter') {
            const term = globalSearch.toLowerCase();
            const match = facilities.find(f => (f.name || f.buildingMetaDataName || '').toLowerCase().includes(term));
            if (match && match.coordinates) {
                if (activeApp === 'portfolio' && viewMode === 'map') {
                     setZoomTarget(match.coordinates);
                } else {
                    setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(match.coordinates);
                }
                setStatusMessage({ type: 'success', text: `Found: ${match.buildingMetaDataName || match.name}` });
            } else { setStatusMessage({ type: 'warning', text: 'Building not found.' }); }
        }
    };
    const testTokenFetch = async (config: any) => { return true; }; 
    const visibleTree = useMemo(() => { if (!treeSearch) return fullTree; return filterTree(fullTree, treeSearch); }, [fullTree, treeSearch]);

    const handleShowAssets = (facility: any) => {
        setAssetsFacility(facility);
        setIsAssetsOpen(true);
    };

    const renderContent = () => {
        // --- INSIGHTS VIEW ---
        if (activeApp === 'insights') {
            return <InsightsDashboard />;
        }

        if (selectedFacility) {
            return (
                <FacilityLandingPage 
                    facility={selectedFacility} 
                    onClose={() => setSelectedFacility(null)} 
                    onEdit={(f) => { setEditingFacility(f); setFacilityEditOpen(true); }} 
                    onOpenMap={() => { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(selectedFacility.coordinates); setSelectedFacility(null); }}
                    onOpenNavigator={(f) => { setActiveApp('navigation'); setTreeSearch(f.name); setSelectedFacility(null); }}
                    onOpen2D={() => { setActiveApp('portfolio'); setViewMode('2d'); setSelectedFacility(null); }}
                    onOpen3D={() => { setActiveApp('portfolio'); setViewMode('3d'); setSelectedFacility(null); }}
                    onShowInsights={() => setActiveApp('insights')}
                    onOpen360={() => { setViewing360Facility(selectedFacility); setActiveApp('portfolio'); setViewMode('360'); setSelectedFacility(null); }}
                    onShowAssets={handleShowAssets}
                />
            );
        }

        if (activeApp === 'home') return <div className="h-full relative overflow-hidden"><div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1501979376754-2ff867a4f659?q=80&w=1600)', filter: 'brightness(0.3)' }} /><div className="relative h-full flex flex-col items-center justify-center text-center p-8 space-y-6"><h1 className="text-4xl md:text-7xl font-black tracking-tighter text-white uppercase italic animate-in fade-in slide-in-from-top-6 duration-1000">Welcome to<br/>My SWG</h1><p className="max-w-xl text-zinc-300 text-lg md:text-xl opacity-90">Your digital backbone for digital twin and property data</p></div></div>;
        if (activeApp === 'portfolio') {
            if (viewMode === 'map' || viewMode === '360') return <CesiumViewer facilities={facilities} onSearchAndZoom={zoomTarget} viewMode={viewMode} activeFacility={viewing360Facility} onSelectFacility={(f: any) => setSelectedFacility(f)} />;
            return (
                <ScrollArea className="h-full p-4 md:p-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                        <h2 className={`text-3xl font-bold tracking-tight ${t.text}`}>Portfolio Overview</h2>
                        <Button variant="primary" onClick={() => { setEditingFacility(null); setFacilityEditOpen(true); }} className="w-full sm:w-auto">
                            <Plus size={18} className="mr-2" /> Add Property
                        </Button>
                    </div>
                    {isLoadingData ? <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-blue-500" size={48} /></div> : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {facilities.length > 0 ? facilities.map(f => (
                                <div key={f.buildingBimObjectId || Math.random()} onClick={() => setSelectedFacility(f)} className={`${t.card} border ${t.border} rounded-2xl overflow-hidden group hover:border-blue-500/50 transition-all shadow-xl cursor-pointer`}>
                                    <div className="h-48 bg-zinc-800 relative"><img src={f.image || getRandomImage(f.buildingBimObjectId)} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" alt="" /><div className="absolute top-4 right-4 flex gap-2"><Button variant="ghost" className="bg-black/60 backdrop-blur text-white" onClick={(e) => { e.stopPropagation(); setEditingFacility(f); setFacilityEditOpen(true); }} title="Edit Details"><Edit3 size={16} /></Button></div><div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] font-bold text-white uppercase">{f.stats?.energy || 'N/A Energy'}</div></div>
                                    <div className="p-6"><h3 className={`text-xl font-bold mb-1 ${t.text}`}>{String(f.buildingMetaDataName || f.name)}</h3><p className={`text-[10px] font-mono mb-4 ${t.textSec}`}>{String(f.buildingBimObjectId)}</p><div className="flex justify-between items-end border-t border-zinc-800 pt-4"><div className="space-y-1"><p className="text-[10px] text-zinc-500 uppercase font-black">Address</p><p className="text-xs text-blue-500 font-bold">{f.address || 'N/A'}</p></div><Button variant="ghost" className="text-xs uppercase font-bold text-blue-600 flex items-center gap-1">View Details <ArrowUpRight size={12}/></Button></div></div>
                                </div>
                            )) : <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center text-zinc-500 p-10 font-mono">Inga byggnader hittades. Kontrollera din anslutning till Asset+.</div>}
                        </div>
                    )}
                </ScrollArea>
            );
        }
        if (activeApp === 'navigation') {
            return (
                <div className={`h-full flex flex-col ${t.bg}`}>
                    <div className="p-4 md:p-6 border-b border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex-shrink-0">
                            <h2 className={`text-xl md:text-2xl font-black italic uppercase whitespace-nowrap ${t.text}`}>Building Navigator</h2>
                            <p className="text-xs text-zinc-500">Building &gt; Level &gt; Space</p>
                        </div>
                        <div className="w-full sm:w-auto flex gap-2">
                            <div className="relative flex-1 sm:flex-initial">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                                <input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-1.5 text-xs w-full sm:w-64 outline-none ${t.text}`} placeholder="Filter units..." value={treeSearch} onChange={e => setTreeSearch(e.target.value)} />
                            </div>
                            <Button onClick={() => updateData(true)} variant="ghost" title="Refresh Hierarchy">{isLoadingData ? <Loader2 className="animate-spin" size={16}/> : <RefreshCw size={16}/>}</Button>
                        </div>
                    </div>
                    <ScrollArea className="flex-1 p-4 md:p-6">
                        {isLoadingData ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin text-blue-600" size={32} /></div> : visibleTree.length > 0 ? visibleTree.map(node => (
                            <TreeNode key={node.id} node={node} theme={t} 
                                onShowProperties={(n: any) => { setEditingFacility({ buildingMetaDataName: n.name, buildingBimObjectId: n.id, data: n.data, coordinates: n.coordinates, ...n }); setFacilityEditOpen(true); }}
                                onShowMap={(n: any) => { if(n.coordinates) { setActiveApp('portfolio'); setViewMode('map'); setZoomTarget(n.coordinates); } }}
                            />
                        )) : <div className="text-center text-zinc-500 mt-20 font-medium italic">Ingen hierarki hittades. Kontrollera Asset+ inställningar.</div>}
                    </ScrollArea>
                </div>
            );
        }
        
        // --- Generisk "Intern App" Rendering ---
        const currentAppConfig = appConfigs[activeApp];
        if (currentAppConfig && currentAppConfig.url) {
            return (
                <div className="h-full w-full bg-white flex flex-col">
                    <div className="h-10 bg-zinc-100 border-b border-zinc-200 flex items-center px-4 justify-between text-xs text-zinc-500">
                        <span className="flex items-center gap-2 truncate max-w-[70%]"><Globe2 size={12}/> {currentAppConfig.url}</span>
                        <span>Extern Modul (Iframe)</span>
                    </div>
                    <iframe 
                        src={currentAppConfig.url} 
                        className="flex-1 w-full h-full border-0" 
                        title={currentAppConfig.label}
                        sandbox="allow-same-origin allow-scripts allow-forms"
                    />
                </div>
            );
        }

        return <div className="h-full flex items-center justify-center text-zinc-500 font-medium italic">Applikation "{currentAppConfig?.label || activeApp}" har ingen URL konfigurerad.</div>;
    };

    return (
        <AppContext.Provider value={{ theme }}>
            <div className={`flex h-screen w-full ${t.bg} ${t.text} overflow-hidden font-sans relative`}>
                
                {isSidebarExpanded && (
                    <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setIsSidebarExpanded(false)} />
                )}

                {isRightSidebarOpen && (
                    <div className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm transition-opacity" onClick={() => setRightSidebarOpen(false)} />
                )}

                <aside className={`
                    fixed md:static inset-y-0 left-0 z-30 
                    transition-all duration-300 
                    ${isSidebarExpanded ? 'translate-x-0 w-56' : '-translate-x-full md:translate-x-0 md:w-20'} 
                    ${t.bgSec} border-r ${t.border} flex flex-col shadow-2xl md:shadow-none
                `}>
                    <div className="p-4 flex flex-col gap-6 items-start">
                        <button onClick={toggleSidebar} className="p-2 pl-3 rounded-lg hover:bg-zinc-800 text-white transition-colors">
                            <MenuIcon size={24}/>
                        </button>
                    </div>
                    <nav className="flex-1 px-2 space-y-2 mt-4 flex flex-col gap-2">
                        <Button onClick={() => { setActiveApp('home'); setIsSidebarExpanded(false); }} variant={activeApp === 'home' ? 'primary' : 'ghost'} className={`w-full !justify-start gap-3 pl-5 text-white ${activeApp === 'home' ? 'bg-zinc-800' : 'opacity-70 hover:opacity-100 hover:bg-zinc-800'}`} title={isSidebarExpanded ? "" : "Dashboard"}><Home size={20} className="shrink-0" /><span className={`font-bold text-xs whitespace-nowrap transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden'}`}>Hem</span></Button>
                        <div className={`h-px ${t.border} my-4 mx-2 opacity-50`} />
                        {Object.entries(appConfigs).map(([key, cfg]) => { 
                            const IconComp = cfg.icon; 
                            return (
                                <Button 
                                    key={key} 
                                    onClick={() => { 
                                        if (cfg.openMode === 'external' && cfg.url) {
                                            window.open(cfg.url, '_blank');
                                        } else {
                                            setActiveApp(key); 
                                            setIsSidebarExpanded(false); 
                                        }
                                    }} 
                                    variant={activeApp === key ? 'default' : 'ghost'} 
                                    className={`w-full !justify-start gap-3 pl-5 text-white ${activeApp === key ? 'bg-zinc-800' : 'opacity-70 hover:opacity-100 hover:bg-zinc-800'}`} 
                                    title={isSidebarExpanded ? "" : String(cfg.label)}
                                >
                                    <IconComp size={20} className="shrink-0" />
                                    <span className={`text-xs font-medium whitespace-nowrap transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden'}`}>{String(cfg.label)}</span>
                                    {!isSidebarExpanded && cfg.openMode === 'external' && <div className="absolute right-1 top-1 w-1.5 h-1.5 rounded-full bg-blue-500"/>}
                                </Button>
                            );
                        })}
                    </nav>
                </aside>
                <div className="flex-1 flex flex-col min-w-0 w-full relative">
                    <header className={`h-16 border-b ${t.border} flex items-center px-4 justify-between ${t.bgSec} z-10 shadow-md`}>
                        <div className="flex items-center gap-3">
                            <button onClick={toggleSidebar} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-blue-600 transition-colors"><MenuIcon size={24}/></button>
                            <div className={`hidden sm:flex ${t.card} border ${t.border} rounded-xl p-1 gap-1`}>
                                <Button title="Portfolio View" onClick={() => { setActiveApp('portfolio'); setViewMode('grid'); }} variant={activeApp === 'portfolio' && viewMode === 'grid' ? 'primary' : 'ghost'}><LayoutGrid size={18}/></Button>
                                <Button title="3D Digital Twin Map" onClick={() => { setActiveApp('portfolio'); setViewMode('map'); }} variant={activeApp === 'portfolio' && viewMode === 'map' ? 'primary' : 'ghost'}><Globe size={18}/></Button>
                                <Button title="Building Navigator" onClick={() => setActiveApp('navigation')} variant={activeApp === 'navigation' ? 'primary' : 'ghost'}><Network size={18}/></Button>
                            </div>
                            <Button title="Sync Data" onClick={() => updateData(true)} variant="ghost" className="h-10 w-10">
                                {syncStatus === 'loading' ? <Loader2 size={20} className="animate-spin text-blue-500" /> : 
                                 syncStatus === 'success' ? <CheckCircle size={20} className="text-green-500" /> :
                                 syncStatus === 'error' ? <XCircle size={20} className="text-red-500" /> :
                                 syncStatus === 'warning' ? <AlertCircle size={20} className="text-orange-500" /> :
                                 <RefreshCw size={20} className={t.text} />}
                            </Button>
                            {statusMessage && <div className={`hidden md:block px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-left-4 duration-300 ${statusMessage.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : statusMessage.type === 'warning' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>{statusMessage.text}</div>}
                        </div>
                        <div className="flex items-center gap-2 sm:gap-4">
                            <div className="relative group hidden sm:block"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/><input className={`${t.input} border ${t.border} rounded-full pl-9 pr-4 py-2 text-xs w-64 outline-none ${t.text} transition-all focus:ring-1 focus:ring-blue-600`} placeholder="Search buildings..." value={globalSearch} onChange={(e) => setGlobalSearch(e.target.value)} onKeyDown={handleSearch} /></div>
                            <div className="relative"><button onClick={() => setUserMenuOpen(!userMenuOpen)} className={`w-10 h-10 rounded-xl ${t.card} border ${t.border} flex items-center justify-center hover:bg-zinc-800 transition-colors`}><UserIcon size={20} className={t.text} /></button>{userMenuOpen && <div className="absolute right-0 top-12 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50 text-white"><div className="px-4 py-3 border-b border-zinc-800 mb-2"><p className="text-sm font-bold">Admin Session</p></div><button onClick={() => { setConfigOpen(true); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Settings size={14} /> Settings</button><button onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setUserMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800 flex items-center gap-3"><Moon size={14} /> Toggle Theme</button></div>}</div>
                            
                            {/* Mobile Right Menu Toggle */}
                            <button onClick={() => setRightSidebarOpen(true)} className="md:hidden p-2 rounded-lg hover:bg-zinc-800 text-white transition-colors">
                                <MoreVerticalIcon size={24}/>
                            </button>
                        </div>
                    </header>
                    <main className="flex-1 relative overflow-hidden bg-[#050505] flex flex-col md:flex-row">
                        <div className="flex-1 overflow-hidden h-full">{renderContent()}</div>
                        
                        {/* Right Sidebar (Desktop: Static, Mobile: Drawer) */}
                        <aside className={`
                            fixed inset-y-0 right-0 z-30 w-full sm:w-20 ${t.bgSec} border-l ${t.border} flex flex-col items-center py-6 gap-8 shadow-2xl transition-transform duration-300
                            md:static md:translate-x-0
                            ${isRightSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
                        `}>
                            <div className="absolute top-4 right-4 md:hidden w-full flex justify-end px-2 mb-4">
                                <Button variant="ghost" onClick={() => setRightSidebarOpen(false)}><XIcon size={24} /></Button>
                            </div>
                            <Button variant="ghost" title="AI Assistant" onClick={() => { setIsAiOpen(true); setRightSidebarOpen(false); }}><Bot size={24} className="text-purple-500"/></Button>
                            <Button variant="ghost" title="Support Center"><HelpCircle size={24} className="text-blue-500"/></Button>
                            <Button variant="ghost" title="Chat"><MessageSquare size={24} className="text-orange-500"/></Button>
                        </aside>
                    </main>
                </div>
                <UrlConfigModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} configs={appConfigs} onSave={(c: any) => setAppConfigs(c)} onTestToken={testTokenFetch} />
                <FacilityEditModal isOpen={isFacilityEditOpen} onClose={() => setFacilityEditOpen(false)} facility={editingFacility} onSave={handleSaveFacility} />
                <AiAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
                <AssetListModal isOpen={isAssetsOpen} onClose={() => setIsAssetsOpen(false)} facility={assetsFacility} appConfigs={appConfigs} />
                {mockInsightsOpen && (<div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"><div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-2xl p-6 text-white text-center"><BarChart size={48} className="mx-auto text-blue-500 mb-4"/><h2 className="text-2xl font-bold mb-2">Building Insights</h2><p className="text-zinc-400 mb-6">Energy efficiency is 12% above average this month.</p><Button onClick={() => setMockInsightsOpen(false)}>Close</Button></div></div>)}
            </div>
        </AppContext.Provider>
    );
}

export default function App() { return <ErrorBoundary><AppContent /></ErrorBoundary>; }
