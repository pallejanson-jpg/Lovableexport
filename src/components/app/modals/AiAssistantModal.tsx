'use client';
import React, { useState } from 'react';
import { Sparkles, FileQuestion, Database, ArrowLeft, Send, X as XIcon } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';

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

export default AiAssistantModal;
