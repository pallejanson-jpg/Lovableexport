'use client';
import React, { useState, useEffect } from 'react';
import { ScrollArea } from '../common/ScrollArea';
import { AppButton as Button } from '../common/AppButton';
import { Activity, TrendingUp, TrendingDown, Zap, Users, Maximize2 as Maximize2Icon, BarChart2, PieChart, Table as TableIcon, Loader2 } from 'lucide-react';
import { fetchAssetPlusData } from '@/services/asset-plus-service';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/app/page';
import { THEMES } from '@/lib/constants';

type TimePeriod = 'month' | 'quarter' | 'year';

const MOCK_DATA = {
    month: {
        kpis: {
            totalArea: '142,500',
            occupancy: '68.4',
            energy: '84',
            areaTrend: '+1.1%',
            occupancyTrend: '-0.5%',
            energyTrend: '2% bättre än mål',
        },
        energyTop5: (facilities: any[]) => facilities.slice(0, 5).map((f, i) => ({ 
            label: f.name || `Byggnad ${i+1}`, 
            totalEnergy: [350, 220, 410, 310, 180][i],
            energyPerSqm: [65, 40, 80, 55, 25][i] 
        })),
        areaDistribution: { office: 45, public: 30, tech: 15, other: 10 },
        status: (facilities: any[]) => facilities.slice(0,5).map((f, i) => ({ name: f.name, area: [12500, 24000, 5200, 8900, 15000][i], occ: [92,45,78,88,20][i], energy: ['A','C','B','A','D'][i], status: ['Optimal', 'Varning', 'Bra', 'Optimal', 'Kritisk'][i] })),
    },
    quarter: {
        kpis: {
            totalArea: '142,500',
            occupancy: '69.1',
            energy: '82',
            areaTrend: '+2.4%',
            occupancyTrend: '-1.2%',
            energyTrend: '5% bättre än mål',
        },
        energyTop5: (facilities: any[]) => facilities.slice(0, 5).map((f, i) => ({ 
            label: f.name || `Byggnad ${i+1}`, 
            totalEnergy: [380, 240, 450, 330, 200][i],
            energyPerSqm: [75, 45, 90, 60, 30][i] 
        })),
        areaDistribution: { office: 48, public: 28, tech: 14, other: 10 },
        status: (facilities: any[]) => facilities.slice(0,5).map((f, i) => ({ name: f.name, area: [12500, 24000, 5200, 8900, 15000][i], occ: [95,48,81,89,22][i], energy: ['A','C','B','A','D'][i], status: ['Optimal', 'Varning', 'Bra', 'Optimal', 'Kritisk'][i] })),
    },
    year: {
        kpis: {
            totalArea: '142,500',
            occupancy: '71.0',
            energy: '79',
            areaTrend: '+5.8%',
            occupancyTrend: '+2.1%',
            energyTrend: '8% bättre än mål',
        },
        energyTop5: (facilities: any[]) => facilities.slice(0, 5).map((f, i) => ({ 
            label: f.name || `Byggnad ${i+1}`, 
            totalEnergy: [420, 260, 500, 360, 220][i],
            energyPerSqm: [85, 50, 95, 65, 35][i] 
        })),
        areaDistribution: { office: 42, public: 32, tech: 18, other: 8 },
        status: (facilities: any[]) => facilities.slice(0,5).map((f, i) => ({ name: f.name, area: [12500, 24000, 5200, 8900, 15000][i], occ: [98,60,85,91,30][i], energy: ['A','B','B','A','C'][i], status: ['Optimal', 'Bra', 'Bra', 'Optimal', 'Varning'][i] })),
    }
};

const InsightsDashboard = ({ apiConfig }: { apiConfig: any }) => {
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('quarter');
    const [facilities, setFacilities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const { theme } = React.useContext(AppContext);
    const t = THEMES[theme];
    const isLight = theme === 'light';

    useEffect(() => {
        const loadData = async () => {
            if (!apiConfig) {
                setLoading(false);
                toast({
                    variant: "destructive",
                    title: "API Configuration Missing",
                    description: "Cannot fetch insights data without API config.",
                });
                return;
            }
            setLoading(true);
            try {
                const facilityData = await fetchAssetPlusData([["category", "=", "Building"]], apiConfig);
                const facilitiesWithNames = facilityData.map((f: any) => ({
                    ...f,
                    name: f.commonName || f.buildingCommonName || f.name || 'Unnamed Building'
                }));
                facilitiesWithNames.sort((a,b) => (a.name || "").localeCompare(b.name || ""));
                setFacilities(facilitiesWithNames);
            } catch (error: any) {
                toast({
                    variant: "destructive",
                    title: "Could not load building data",
                    description: error.message || "An unknown error occurred.",
                });
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [toast, apiConfig]);
    
    const currentData = MOCK_DATA[timePeriod];
    const { kpis } = currentData;
    const energyData = currentData.energyTop5(facilities);
    const tableData = currentData.status(facilities);
    const {office, public: publicArea, tech, other} = currentData.areaDistribution;


    return (
        <ScrollArea className={`h-full ${t.bg} p-4 sm:p-6 md:p-8`}>
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className={`text-2xl md:text-3xl font-black ${t.text} tracking-tight flex items-center gap-3`}>
                            <Activity className="text-green-500" /> Fastighetsinsikter
                        </h2>
                        <p className={`${t.textSec} mt-1 text-sm md:text-base`}>Översikt över beståndets prestanda, areor och nyttjandegrad.</p>
                    </div>
                    <div className={`flex gap-2 ${isLight ? 'bg-zinc-200' : t.card} p-1 rounded-lg border ${t.border}`}>
                        <Button onClick={() => setTimePeriod('month')} variant={timePeriod === 'month' ? 'default' : 'ghost'} className={`text-xs font-bold ${timePeriod === 'month' ? `${isLight ? 'bg-white text-zinc-900 shadow' : 'bg-zinc-700 text-white'}` : `${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}`}>Månad</Button>
                        <Button onClick={() => setTimePeriod('quarter')} variant={timePeriod === 'quarter' ? 'default' : 'ghost'} className={`text-xs font-bold ${timePeriod === 'quarter' ? `${isLight ? 'bg-white text-zinc-900 shadow' : 'bg-zinc-700 text-white'}` : `${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}`}>Kvartal</Button>
                        <Button onClick={() => setTimePeriod('year')} variant={timePeriod === 'year' ? 'default' : 'ghost'} className={`text-xs font-bold ${timePeriod === 'year' ? `${isLight ? 'bg-white text-zinc-900 shadow' : 'bg-zinc-700 text-white'}` : `${isLight ? 'text-zinc-600' : 'text-zinc-400'}`}`}>År</Button>
                    </div>
                </div>

                 {loading ? (
                    <div className={`flex items-center justify-center h-96 ${t.textSec} gap-3`}>
                         <Loader2 className="animate-spin text-blue-500" /> Laddar insikter...
                    </div>
                ) : (
                    <>
                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                           <div className={`${t.card} border ${t.border} p-6 rounded-2xl shadow-sm flex flex-col justify-between`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Area (LOA)</p>
                                        <h3 className={`text-3xl font-black ${t.text} mt-1`}>{kpis.totalArea} <span className="text-lg text-zinc-400 font-medium">m²</span></h3>
                                    </div>
                                    <div className={`${isLight ? 'bg-blue-100 text-blue-600' : 'bg-blue-900/20 text-blue-400'} p-3 rounded-xl`}><Maximize2Icon size={24}/></div>
                                </div>
                                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full w-fit ${kpis.areaTrend.startsWith('+') ? (isLight ? 'bg-green-100 text-green-600' : 'bg-green-900/20 text-green-600') : (isLight ? 'bg-red-100 text-red-600' : 'bg-red-900/20 text-red-500')}`}>
                                    {kpis.areaTrend.startsWith('+') ? <TrendingUp size={14}/> : <TrendingDown size={14} />} {kpis.areaTrend} vs fg. period
                                </div>
                            </div>

                            <div className={`${t.card} border ${t.border} p-6 rounded-2xl shadow-sm flex flex-col justify-between`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Genomsnittlig Nyttjandegrad</p>
                                        <h3 className={`text-3xl font-black ${t.text} mt-1`}>{kpis.occupancy} <span className="text-lg text-zinc-400 font-medium">%</span></h3>
                                    </div>
                                    <div className={`${isLight ? 'bg-purple-100 text-purple-600' : 'bg-purple-900/20 text-purple-400'} p-3 rounded-xl`}><Users size={24}/></div>
                                </div>
                                <div className={`flex items-center gap-2 text-xs font-bold px-3 py-1 rounded-full w-fit ${kpis.occupancyTrend.startsWith('+') ? (isLight ? 'bg-green-100 text-green-600' : 'bg-green-900/20 text-green-600') : (isLight ? 'bg-red-100 text-red-600' : 'bg-red-900/20 text-red-500')}`}>
                                    {kpis.occupancyTrend.startsWith('+') ? <TrendingUp size={14}/> : <TrendingDown size={14} />} {kpis.occupancyTrend}
                                </div>
                            </div>

                            <div className={`${t.card} border ${t.border} p-6 rounded-2xl shadow-sm flex flex-col justify-between`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Energieffektivitet (Snitt)</p>
                                        <h3 className={`text-3xl font-black ${t.text} mt-1`}>{kpis.energy} <span className="text-lg text-zinc-400 font-medium">kWh/m²</span></h3>
                                    </div>
                                    <div className={`${isLight ? 'bg-yellow-100 text-yellow-600' : 'bg-yellow-900/20 text-yellow-400'} p-3 rounded-xl`}><Zap size={24}/></div>
                                </div>
                                <div className={`flex items-center gap-2 text-xs text-green-600 font-bold ${isLight ? 'bg-green-100' : 'bg-green-900/20'} px-3 py-1 rounded-full w-fit`}>
                                    <TrendingUp size={14}/> {kpis.energyTrend}
                                </div>
                            </div>
                        </div>

                        {/* Charts Area */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className={`${t.card} border ${t.border} p-6 rounded-2xl shadow-sm`}>
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className={`text-lg font-bold ${t.text} flex items-center gap-2`}><BarChart2 size={18} className="text-blue-500"/> Energiförbrukning per byggnad (Top 5)</h3>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-zinc-500 mb-6">
                                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-blue-500"/> Total (MWh)</div>
                                    <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-purple-500"/> kWh / m²</div>
                                </div>
                                <div className="h-64 flex flex-col justify-end gap-2">
                                     {energyData.map((bar, i) => (
                                        <div key={i} className="flex items-center gap-3 group cursor-pointer">
                                            <p className={`text-[10px] font-bold ${t.textSec} uppercase text-right truncate w-24`}>{bar.label}</p>
                                            <div className={`flex-1 h-8 rounded-md ${isLight ? 'bg-zinc-100' : 'bg-zinc-800'} flex items-center gap-px p-px`}>
                                                 <div className="relative h-full bg-blue-500 rounded-l-md transition-all duration-500 group-hover:opacity-80" style={{ width: `${(bar.totalEnergy / 500) * 100}%` }}>
                                                     <div className={`opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 ${isLight ? 'bg-white' : 'bg-black'} text-white text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap transition-opacity`}>
                                                        {bar.totalEnergy} MWh
                                                    </div>
                                                 </div>
                                                 <div className="relative h-full bg-purple-500 rounded-r-md transition-all duration-500 group-hover:opacity-80" style={{ width: `${(bar.energyPerSqm / 100) * 100}%` }}>
                                                     <div className={`opacity-0 group-hover:opacity-100 absolute -top-7 left-1/2 -translate-x-1/2 ${isLight ? 'bg-white' : 'bg-black'} text-white text-[10px] px-2 py-1 rounded font-bold whitespace-nowrap transition-opacity`}>
                                                        {bar.energyPerSqm} kWh/m²
                                                    </div>
                                                 </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className={`${t.card} border ${t.border} p-6 rounded-2xl shadow-sm`}>
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className={`text-lg font-bold ${t.text} flex items-center gap-2`}><PieChart size={18} className="text-purple-500"/> Areafördelning (Typ)</h3>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
                                    <div className="relative w-48 h-48 rounded-full" 
                                        style={{ 
                                            background: `conic-gradient(#3b82f6 0% ${office}%, #8b5cf6 ${office}% ${office+publicArea}%, #10b981 ${office+publicArea}% ${office+publicArea+tech}%, #f59e0b ${office+publicArea+tech}% 100%)` 
                                        }}>
                                        <div className={`absolute inset-4 ${t.card} rounded-full flex flex-col items-center justify-center`}>
                                            <span className={`text-3xl font-black ${t.text}`}>100%</span>
                                            <span className="text-[10px] text-zinc-500 uppercase font-bold">Total Area</span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                            <div><p className={`text-xs font-bold ${t.text}`}>Kontor</p><p className="text-[10px] text-zinc-500">{office}%</p></div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                            <div><p className={`text-xs font-bold ${t.text}`}>Allmänna ytor</p><p className="text-[10px] text-zinc-500">{publicArea}%</p></div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                                            <div><p className={`text-xs font-bold ${t.text}`}>Teknik & Lager</p><p className="text-[10px] text-zinc-500">{tech}%</p></div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                                            <div><p className={`text-xs font-bold ${t.text}`}>Övrigt</p><p className="text-[10px] text-zinc-500">{other}%</p></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Data Table */}
                        <div className={`${t.card} border ${t.border} rounded-2xl shadow-sm overflow-hidden`}>
                            <div className={`p-6 border-b ${t.border}`}>
                                <h3 className={`text-lg font-bold ${t.text} flex items-center gap-2`}><TableIcon size={18} className="text-zinc-500"/> Detaljerad Fastighetsstatus</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs md:text-sm">
                                    <thead className={`${isLight ? 'bg-zinc-50' : 'bg-zinc-950'} text-zinc-500 uppercase font-bold text-[10px]`}>
                                        <tr>
                                            <th className="p-4">Fastighet</th>
                                            <th className="p-4 text-right">Area (m²)</th>
                                            <th className="p-4 text-center">Beläggning</th>
                                            <th className="p-4 text-center">Energiklass</th>
                                            <th className="p-4 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${isLight ? 'divide-zinc-200' : 'divide-zinc-800'} ${t.textSec} font-medium`}>
                                        {tableData.map((row, i) => (
                                            <tr key={i} className={`${isLight ? 'hover:bg-zinc-100' : 'hover:bg-zinc-800/50'} transition-colors`}>
                                                <td className={`p-4 font-bold ${t.text} truncate`}>{row.name}</td>
                                                <td className="p-4 text-right font-mono">{row.area.toLocaleString()}</td>
                                                <td className="p-4 text-center">
                                                    <span className={`px-2 py-1 rounded font-bold text-[10px] ${row.occ > 80 ? (isLight ? 'bg-green-100 text-green-700' : 'bg-green-100 text-green-700') : row.occ < 50 ? (isLight ? 'bg-red-100 text-red-700' : 'bg-red-100 text-red-700') : (isLight ? 'bg-yellow-100 text-yellow-700' : 'bg-yellow-100 text-yellow-700')}`}>
                                                        {row.occ}%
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
                    </>
                )}
            </div>
        </ScrollArea>
    );
};

export default InsightsDashboard;
