'use client';
import React, { useState, useMemo } from 'react';
import { ScrollArea } from '../common/ScrollArea';
import { Search, Code, ChevronRight } from 'lucide-react';
import openApiSpec from '@/lib/openapi.json';

const ApiDocViewer = () => {
    const [searchTerm, setSearchTerm] = useState('');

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
            case 'GET': return 'bg-green-600/20 text-green-400 border-green-500/30';
            case 'POST': return 'bg-blue-600/20 text-blue-400 border-blue-500/30';
            case 'PUT': return 'bg-yellow-600/20 text-yellow-400 border-yellow-500/30';
            case 'DELETE': return 'bg-red-600/20 text-red-400 border-red-500/30';
            default: return 'bg-zinc-600/20 text-zinc-400 border-zinc-500/30';
        }
    };
    
    const JsonViewer = ({ data }: { data: any }) => {
        if (!data) return null;
        return <pre className="bg-zinc-950 p-4 rounded-lg text-xs font-mono overflow-auto max-h-96 text-cyan-300 border border-zinc-800">{JSON.stringify(data, null, 2)}</pre>;
    };

    const ParameterViewer = ({ parameters }: { parameters: any[] }) => {
        if (!parameters || parameters.length === 0) return <p className="text-xs text-zinc-500 italic">No parameters.</p>;
        return (
            <div className="space-y-2 text-xs">
                {parameters.map((param, i) => (
                    <div key={i} className="flex flex-col sm:flex-row items-start gap-2 sm:gap-4 p-2 bg-zinc-800/50 rounded-md">
                        <div className="font-mono text-amber-400 sm:w-40 shrink-0">{param.name}</div>
                        <div className="text-purple-400 sm:w-20 shrink-0">({param.in})</div>
                        <div className="text-zinc-400 flex-1">
                            {param.description && <p className="mb-1">{param.description}</p>}
                            <p className="font-mono text-cyan-400 text-[10px]">Type: {param.schema?.type}</p>
                            {param.required && <span className="text-red-400 font-bold text-[10px]">Required</span>}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="h-full bg-black flex flex-col">
            <div className="p-4 md:p-6 border-b border-zinc-800 flex-shrink-0">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg md:text-xl font-black tracking-tight flex items-center gap-3">
                        <Code className="text-cyan-500" /> API Dokumentation
                    </h2>
                </div>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18}/>
                    <input 
                        type="text"
                        placeholder="Sök endpoint, t.ex. /GetObject..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-12 pr-4 py-2 sm:py-3 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                    />
                </div>
            </div>
            
            <ScrollArea className="flex-1 p-4 md:p-6">
                <div className="space-y-4">
                    {paths.map((endpoint, i) => (
                        <details key={i} className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                            <summary className="flex items-center gap-4 p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors">
                                <span className={`w-20 text-center font-bold text-xs py-1 rounded-full border ${getMethodBgColor(endpoint.method)}`}>
                                    {endpoint.method}
                                </span>
                                <span className="font-mono text-xs sm:text-sm text-zinc-300 group-hover:text-white flex-1 truncate">
                                    {endpoint.path}
                                </span>
                                <span className="text-xs text-zinc-500 truncate hidden md:block flex-1">
                                    {endpoint.summary || endpoint.operationId || ''}
                                </span>
                                <ChevronRight className="w-5 h-5 text-zinc-500 group-open:rotate-90 transition-transform shrink-0" />
                            </summary>
                            <div className="p-4 sm:p-6 bg-black border-t border-zinc-800 space-y-6">
                                {endpoint.summary && <p className="text-sm text-zinc-300">{endpoint.summary}</p>}
                                {endpoint.description && <p className="text-xs text-zinc-400 whitespace-pre-wrap">{endpoint.description}</p>}
                                {endpoint.operationId && <p className="text-xs font-mono text-zinc-500">Operation ID: {endpoint.operationId}</p>}
                                
                                <div className="space-y-3">
                                    <h4 className="text-sm font-bold text-zinc-300">Parameters</h4>
                                    <ParameterViewer parameters={endpoint.parameters} />
                                </div>

                                {endpoint.requestBody && (
                                     <div className="space-y-3">
                                        <h4 className="text-sm font-bold text-zinc-300">Request Body</h4>
                                        <JsonViewer data={endpoint.requestBody.content?.['application/json']?.schema} />
                                    </div>
                                )}

                                <div className="space-y-3">
                                    <h4 className="text-sm font-bold text-zinc-300">Responses</h4>
                                    <div className="space-y-2">
                                    {Object.entries(endpoint.responses).map(([code, resp]: [string, any]) => (
                                        <div key={code} className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
                                            <p className="text-xs font-bold mb-2">
                                                <span className={`px-2 py-0.5 rounded-full mr-2 ${parseInt(code) >= 400 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>{code}</span>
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
                </div>
            </ScrollArea>
        </div>
    );
};

export default ApiDocViewer;
