'use client';
import React, { useState, useMemo, useContext } from 'react';
import { ScrollArea } from '../common/ScrollArea';
import { Search, Code, ChevronRight } from 'lucide-react';
import openApiSpec from '@/lib/openapi.json';
import { AppContext } from '@/context/AppContext';
import { THEMES } from '@/lib/constants';

const ApiDocViewer = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];
    const isLight = theme === 'light';

    const paths = useMemo(() => {
        const allPaths = Object.entries(openApiSpec.paths).map(([path, methods]) => {
            return Object.entries(methods).map(([method, details]) => ({
                path,
                method: method.toUpperCase(),
                ...details,
            }));
        }).flat();
        
        if (!searchTerm) {
            return allPaths;
        }

        const lowerSearchTerm = searchTerm.toLowerCase();
        return allPaths.filter(p => 
            p.path.toLowerCase().includes(lowerSearchTerm) ||
            (p.summary || '').toLowerCase().includes(lowerSearchTerm) ||
            (p.operationId || '').toLowerCase().includes(lowerSearchTerm)
        );

    }, [searchTerm]);

    const getMethodBgColor = (method: string) => {
        switch (method) {
            case 'GET': return isLight ? 'bg-green-100 text-green-800 border-green-200' : 'bg-green-600/20 text-green-400 border-green-500/30';
            case 'POST': return isLight ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-blue-600/20 text-blue-400 border-blue-500/30';
            case 'PUT': return isLight ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 'bg-yellow-600/20 text-yellow-400 border-yellow-500/30';
            case 'DELETE': return isLight ? 'bg-red-100 text-red-800 border-red-200' : 'bg-red-600/20 text-red-400 border-red-500/30';
            default: return isLight ? 'bg-zinc-200 text-zinc-800 border-zinc-300' : 'bg-zinc-600/20 text-zinc-400 border-zinc-500/30';
        }
    };
    
    const JsonViewer = ({ data }: { data: any }) => {
        if (!data) return null;
        return <pre className={`${t.input} p-4 rounded-lg text-xs font-mono overflow-auto max-h-96 text-cyan-500 border ${t.border}`}>{JSON.stringify(data, null, 2)}</pre>;
    };

    const ParameterViewer = ({ parameters }: { parameters: any[] }) => {
        if (!parameters || parameters.length === 0) return <p className={`text-xs ${t.textSec} italic`}>No parameters.</p>;
        return (
            <div className="space-y-2 text-xs">
                {parameters.map((param, i) => (
                    <div key={i} className={`flex flex-col sm:flex-row items-start gap-2 sm:gap-4 p-2 ${isLight ? 'bg-zinc-100' : 'bg-zinc-800/50'} rounded-md`}>
                        <div className="font-mono text-amber-500 sm:w-40 shrink-0">{param.name}</div>
                        <div className="text-purple-400 sm:w-20 shrink-0">({param.in})</div>
                        <div className={`${t.textSec} flex-1`}>
                            {param.description && <p className="mb-1">{param.description}</p>}
                            <p className="font-mono text-cyan-400 text-[10px]">Type: {param.schema?.type}</p>
                            {param.required && <span className="text-red-500 font-bold text-[10px]">Required</span>}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className={`h-full ${t.bgSec} flex flex-col`}>
            <div className={`p-4 md:p-6 border-b ${t.border} flex-shrink-0`}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg md:text-xl font-black tracking-tight flex items-center gap-3">
                        <Code className="text-cyan-500" /> API Dokumentation
                    </h2>
                </div>
                <div className="relative">
                    <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${t.textSec}`} size={18}/>
                    <input 
                        type="text"
                        placeholder="Sök endpoint, t.ex. /GetObject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`w-full ${t.input} border ${t.border} rounded-lg pl-12 pr-4 py-2 sm:py-3 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500`}
                    />
                </div>
            </div>
            
            <ScrollArea className="flex-1">
                <div className="space-y-4 p-4 md:p-6">
                    {paths.map((endpoint, i) => (
                        <details key={i} className={`group ${t.card} border ${t.border} rounded-xl overflow-hidden`}>
                            <summary className={`flex items-center gap-4 p-4 cursor-pointer ${t.hover} transition-colors`}>
                                <span className={`w-20 text-center font-bold text-xs py-1 rounded-full border ${getMethodBgColor(endpoint.method)}`}>
                                    {endpoint.method}
                                </span>
                                <span className={`font-mono text-xs sm:text-sm ${t.textSec} group-hover:${t.text} flex-1 truncate`}>
                                    {endpoint.path}
                                </span>
                                <span className={`text-xs ${t.textSec} truncate hidden md:block flex-1`}>
                                    {endpoint.summary || endpoint.operationId || ''}
                                </span>
                                <ChevronRight className={`w-5 h-5 ${t.textSec} group-open:rotate-90 transition-transform shrink-0`} />
                            </summary>
                            <div className={`${t.bg} p-4 sm:p-6 border-t ${t.border} space-y-6`}>
                                {endpoint.summary && <p className={`text-sm ${t.text}`}>{endpoint.summary}</p>}
                                {endpoint.description && <p className={`text-xs ${t.textSec} whitespace-pre-wrap`}>{endpoint.description}</p>}
                                {endpoint.operationId && <p className={`text-xs font-mono ${t.textSec}`}>Operation ID: {endpoint.operationId}</p>}
                                
                                <div className="space-y-3">
                                    <h4 className={`text-sm font-bold ${t.text}`}>Parameters</h4>
                                    <ParameterViewer parameters={endpoint.parameters} />
                                </div>

                                {endpoint.requestBody && (
                                     <div className="space-y-3">
                                        <h4 className={`text-sm font-bold ${t.text}`}>Request Body</h4>
                                        <JsonViewer data={endpoint.requestBody.content?.['application/json']?.schema} />
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <h4 className={`text-sm font-bold ${t.text}`}>Responses</h4>
                                    <div className="space-y-2">
                                    {Object.entries(endpoint.responses).map(([code, resp]: [string, any]) => (
                                        <div key={code} className={`${t.card} p-3 border ${t.border} rounded-lg`}>
                                            <p className="text-xs font-bold mb-2">
                                                <span className={`px-2 py-0.5 rounded-full mr-2 ${parseInt(code) >= 400 ? (isLight ? 'bg-red-100 text-red-800' : 'bg-red-500/20 text-red-400') : (isLight ? 'bg-green-100 text-green-800' : 'bg-green-500/20 text-green-400')}`}>{code}</span>
                                                {resp.description || 'No description'}
                                            </p>
                                            <JsonViewer data={resp.content?.['application/json']?.schema} />
                                        </div>
                                    ))}
                                    </div>
                                </div>

                            </div>
                        </details>
                    ))}
                     { paths.length === 0 && (
                        <div className={`text-center p-10 ${t.textSec}`}>
                            <p>No endpoints found for "{searchTerm}"</p>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};

export default ApiDocViewer;
