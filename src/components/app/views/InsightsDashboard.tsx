'use client';
import React from 'react';
import { ScrollArea } from '../common/ScrollArea';
import { AppButton as Button } from '../common/AppButton';
import { Activity, TrendingUp, TrendingDown, Zap, Users, Maximize2 as Maximize2Icon, BarChart2, PieChart, Table as TableIcon } from 'lucide-react';

const InsightsDashboard = () => {
    return (
        <ScrollArea className="h-full bg-zinc-50 dark:bg-black p-4 sm:p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
                            <Activity className="text-green-500" /> Fastighetsinsikter
                        </h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm md:text-base">Översikt över beståndets prestanda, areor och nyttjandegrad.</p>
                    </div>
                    <div className="flex gap-2 bg-white dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
                        <Button variant="ghost" className="text-xs font-bold text-zinc-600 dark:text-zinc-400">Månad</Button>
                        <Button variant="default" className="text-xs font-bold bg-zinc-900 dark:bg-zinc-700">Kvartal</Button>
                        <Button variant="ghost" className="text-xs font-bold text-zinc-600 dark:text-zinc-400">År</Button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

export default InsightsDashboard;
