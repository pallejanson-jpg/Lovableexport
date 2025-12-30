'use client';
import React, { useState, useRef, useEffect, useContext } from 'react';
import { Sparkles, FileQuestion, Database, ArrowLeft, Send, X as XIcon, Loader2, Bot, Server } from 'lucide-react';
import { AppButton as Button } from '../common/AppButton';
import { askGunnar } from '@/ai/flows/data-assistant-flow';
import { askDoris } from '@/ai/flows/doris-assistant-flow';
import type { AskGunnarInput } from '@/ai/schema/data-assistant-schema';
import type { AskDorisInput } from '@/ai/schema/doris-assistant-schema';

const AiAssistantModal = ({ isOpen, onClose, initialAssistant, allData }: {isOpen: boolean, onClose: ()=>void, initialAssistant: string | null, allData: any[]}) => {
    const [assistantType, setAssistantType] = useState<string | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (isOpen) {
            setAssistantType(initialAssistant);
            if (initialAssistant) {
                setMessages([{role: initialAssistant, content: `Hello! I am ${initialAssistant.charAt(0).toUpperCase() + initialAssistant.slice(1)}. How can I help you today?`}]);
            }
        }
    }, [isOpen, initialAssistant]);

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            if (assistantType === 'gunnar') {
                const aiResponse = await askGunnar({ question: input });
                setMessages(prev => [...prev, { role: 'gunnar', content: aiResponse.answer }]);
            } else if (assistantType === 'doris') {
                const aiResponse = await askDoris({ question: input });
                setMessages(prev => [...prev, { role: 'doris', content: aiResponse.answer }]);
            } else {
                 setMessages(prev => [...prev, { role: 'ilean', content: "I'm still under development." }]);
            }
        } catch (error) {
            console.error("AI Assistant Error:", error);
            setMessages(prev => [...prev, { role: 'system', content: "Sorry, I encountered an error." }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const resetChat = () => {
        setMessages([]);
        setAssistantType(null);
    }
    
    const selectAssistant = (type: string) => {
        setAssistantType(type);
        setMessages([{role: type, content: `Hello! I am ${type.charAt(0).toUpperCase() + type.slice(1)}. How can I help you today?`}]);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900/80 backdrop-blur-lg border border-zinc-700/80 w-full max-w-md max-h-[85vh] md:max-h-[80vh] rounded-2xl overflow-hidden flex flex-col p-6 text-white shadow-2xl">
                <div className="flex justify-between items-center mb-6 shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-2"><Sparkles className="text-purple-500" /> AI Assistant</h2>
                    <Button onClick={() => { onClose(); resetChat(); }} variant="ghost"><XIcon size={20} /></Button>
                </div>
                {!assistantType ? (
                    <div className="space-y-4">
                        <p className="text-zinc-400 text-sm mb-4">Choose your assistant:</p>
                        <button onClick={() => selectAssistant('gunnar')} className="w-full bg-zinc-800/80 hover:bg-zinc-700/90 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white"><Database size={20} /></div>
                            <div className="text-left"><div className="font-bold">Gunnar</div><div className="text-xs text-zinc-500">Asset+ Assistant</div></div>
                        </button>
                        <button onClick={() => selectAssistant('ilean')} className="w-full bg-zinc-800/80 hover:bg-zinc-700/90 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                            <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white"><FileQuestion size={20} /></div>
                            <div className="text-left"><div className="font-bold">Ilean</div><div className="text-xs text-zinc-500">Document Assistant</div></div>
                        </button>
                         <button onClick={() => selectAssistant('doris')} className="w-full bg-zinc-800/80 hover:bg-zinc-700/90 p-4 rounded-xl flex items-center gap-4 transition-all group border border-white/10">
                            <div className="w-10 h-10 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-white"><Server size={20} /></div>
                            <div className="text-left"><div className="font-bold">Doris</div><div className="text-xs text-zinc-500">FM Access Assistant</div></div>
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col h-full overflow-hidden">
                        <div className="flex items-center gap-2 mb-4 text-sm text-zinc-400 shrink-0">
                            <button onClick={resetChat} className="hover:text-white"><ArrowLeft size={14}/></button>
                            <span>Chatting with <b>{assistantType.charAt(0).toUpperCase() + assistantType.slice(1)}</b></span>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex gap-3 items-start ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    {msg.role !== 'user' && (
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                            msg.role === 'gunnar' ? 'bg-green-500/20 text-green-400' 
                                            : msg.role === 'ilean' ? 'bg-blue-500/20 text-blue-400' 
                                            : msg.role === 'doris' ? 'bg-amber-500/20 text-amber-400' 
                                            : 'bg-zinc-700'
                                        }`}>
                                            <Bot size={16} />
                                        </div>
                                    )}
                                    <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-zinc-800/90 text-zinc-200 rounded-bl-none'}`}>
                                        {typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content, null, 2)}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3 items-start justify-start">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-zinc-800/90`}>
                                        <Loader2 size={16} className="animate-spin text-zinc-400" />
                                    </div>
                                    <div className="max-w-[80%] rounded-2xl px-4 py-2 text-sm bg-zinc-800/90 text-zinc-400 italic rounded-bl-none">
                                        Thinking...
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        <div className="flex gap-2 pt-4 border-t border-zinc-700/80 shrink-0">
                            <input 
                                className="flex-1 bg-zinc-800/90 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500" 
                                placeholder="Type a message..." 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                disabled={isLoading}
                            />
                            <Button variant="primary" onClick={handleSendMessage} disabled={isLoading}>
                                <Send size={16}/>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AiAssistantModal;
