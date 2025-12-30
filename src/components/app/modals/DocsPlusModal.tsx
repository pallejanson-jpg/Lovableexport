'use client';
import React, { useState, useEffect } from 'react';
import { FileText, X as XIcon, Loader2, ServerCrash, Download, File, ExternalLink, Eye } from 'lucide-react';
import { AppButton } from '../common/AppButton';
import { useToast } from '@/hooks/use-toast';
import { fetchFmAccessDocuments } from '@/services/fm-access-service';
import PdfViewerModal from './PdfViewerModal';

const DocsPlusModal = ({ isOpen, onClose, facility }: { isOpen: boolean, onClose: () => void, facility: any }) => {
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [viewingPdfUrl, setViewingPdfUrl] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const loadDocuments = async () => {
            if (isOpen && facility?.fmGuid) {
                setLoading(true);
                setError(null);
                setDocuments([]);
                try {
                    const docs = await fetchFmAccessDocuments(facility.fmGuid);
                    setDocuments(docs);
                } catch (e: any) {
                    setError('Kunde inte hämta dokument från FM Access.');
                    toast({
                        variant: 'destructive',
                        title: 'Hämtning av dokument misslyckades',
                        description: e.message || 'Ett okänt fel inträffade.',
                    });
                } finally {
                    setLoading(false);
                }
            }
        };
        loadDocuments();
    }, [isOpen, facility, toast]);

    const getFileIcon = (category: string) => {
        const lowerCategory = category.toLowerCase();
        if (lowerCategory.includes('ritning')) return <FileText className="text-blue-400" />;
        if (lowerCategory.includes('besiktning')) return <FileText className="text-green-400" />;
        if (lowerCategory.includes('deklaration')) return <FileText className="text-yellow-400" />;
        return <File className="text-zinc-400" />;
    };
    
    const handleViewClick = (doc: any) => {
        if (doc.url && doc.name.toLowerCase().endsWith('.pdf')) {
            setViewingPdfUrl(doc.url);
        } else if (doc.url) {
            window.open(doc.url, '_blank');
        } else {
            toast({
                variant: 'destructive',
                title: 'No URL',
                description: 'This document does not have a valid URL to open.',
            });
        }
    };


    return (
        <>
            <div className={`fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="bg-zinc-900 border border-zinc-800 w-full max-w-3xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                        <h2 className="text-lg font-bold flex items-center gap-3">
                            <FileText size={18} className="text-cyan-500" />
                            Docs+ för {facility?.name}
                        </h2>
                        <AppButton onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></AppButton>
                    </div>
                    <div className="flex-1 overflow-auto">
                        {loading ? (
                            <div className="flex items-center justify-center h-full text-zinc-500 gap-2 p-10">
                                <Loader2 className="animate-spin" /> Laddar dokument...
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center h-full text-red-500 gap-3 p-10">
                                <ServerCrash size={40} />
                                <p className="font-bold">Ett fel inträffade</p>
                                <p className="text-sm text-center max-w-sm">{error}</p>
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-3 p-10">
                                <File size={40} className="opacity-50" />
                                <p className="font-bold text-base">Inga dokument hittades</p>
                                <p className="text-sm text-center max-w-sm">Det finns inga dokument kopplade till denna byggnad i FM Access.</p>
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm table-auto">
                                <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm">
                                    <tr className="border-b border-zinc-800">
                                        <th className="p-3 font-semibold text-zinc-400 w-12"></th>
                                        <th className="p-3 font-semibold text-zinc-400">Namn</th>
                                        <th className="p-3 font-semibold text-zinc-400">Kategori</th>
                                        <th className="p-3 font-semibold text-zinc-400">Datum</th>
                                        <th className="p-3 w-20"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {documents.map(doc => (
                                        <tr key={doc.id} className="hover:bg-zinc-800/50">
                                            <td className="p-3 text-center">{getFileIcon(doc.category)}</td>
                                            <td className="p-3 font-medium truncate">{doc.name}</td>
                                            <td className="p-3 text-zinc-400 truncate">{doc.category}</td>
                                            <td className="p-3 text-zinc-500 font-mono text-xs">{doc.date}</td>
                                            <td className="p-3 text-right">
                                                <AppButton onClick={() => handleViewClick(doc)} variant="ghost" className="h-7 w-7 p-0" title="Öppna dokument">
                                                    {doc.name.toLowerCase().endsWith('.pdf') ? <Eye size={14} /> : <ExternalLink size={14} />}
                                                </AppButton>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    <div className="p-2 border-t border-zinc-800 flex justify-end">
                        <AppButton onClick={onClose} variant="ghost">Stäng</AppButton>
                    </div>
                </div>
            </div>
            {viewingPdfUrl && <PdfViewerModal url={viewingPdfUrl} onClose={() => setViewingPdfUrl(null)} />}
        </>
    );
};

export default DocsPlusModal;
