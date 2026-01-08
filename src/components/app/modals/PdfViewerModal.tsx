'use client';
import React from 'react';
import { X as XIcon, Loader2 } from 'lucide-react';
import { AppButton } from '../common/AppButton';

const PdfViewerModal = ({ url, onClose }: { url: string; onClose: () => void }) => {
    const [loading, setLoading] = React.useState(true);

    // Use Google's PDF viewer for broader compatibility and to avoid browser inconsistencies
    const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;

    return (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-700 w-full h-full max-w-5xl max-h-[90vh] rounded-xl flex flex-col shadow-2xl text-white">
                <div className="p-3 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-base font-bold truncate px-2">Dokumentvisare</h2>
                    <AppButton onClick={onClose} variant="ghost" className="h-8 w-8 p-0">
                        <XIcon size={20} />
                    </AppButton>
                </div>
                <div className="flex-1 relative bg-zinc-800">
                    {loading && (
                        <div className="absolute inset-0 flex items-center justify-center text-zinc-400 gap-2">
                            <Loader2 className="animate-spin" />
                            <span>Laddar PDF...</span>
                        </div>
                    )}
                    <iframe
                        src={viewerUrl}
                        className={`w-full h-full border-0 transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
                        title="PDF Viewer"
                        onLoad={() => setLoading(false)}
                    />
                </div>
            </div>
        </div>
    );
};

export default PdfViewerModal;
