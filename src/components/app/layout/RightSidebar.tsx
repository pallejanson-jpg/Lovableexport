'use client';
import React, { useContext } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LifeBuoy, BookOpen, MessageSquare } from 'lucide-react';
import ApiDocViewer from '../views/ApiDocViewer';
import { THEMES } from '@/lib/constants';
import { AppContext } from '@/context/AppContext';

interface RightSidebarProps {
    isRightSidebarExpanded: boolean;
}

const RightSidebar: React.FC<RightSidebarProps> = ({ isRightSidebarExpanded }) => {
    const { theme } = useContext(AppContext);
    const t = THEMES[theme];

    return (
        <aside className={`absolute top-16 bottom-0 right-0 z-20 transition-all duration-300 ${isRightSidebarExpanded ? 'translate-x-0 w-80' : 'translate-x-full w-80'} border-l ${t.border} ${t.bgSec} flex flex-col overflow-hidden`}>
            <Accordion type="single" collapsible className="w-full" defaultValue="">
                <AccordionItem value="item-1">
                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><LifeBuoy className="text-blue-500" size={18}/> Support</div></AccordionTrigger>
                    <AccordionContent className={`p-4 text-center ${t.textSec} text-xs`}>
                        Support functionality coming soon.
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><BookOpen className="text-cyan-500" size={18}/> Dokumentation</div></AccordionTrigger>
                    <AccordionContent className="p-0 h-[60vh]">
                        <ApiDocViewer />
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                    <AccordionTrigger className={`p-4 ${t.bg} font-bold text-sm`}><div className="flex items-center gap-3"><MessageSquare className="text-purple-500" size={18}/> Chat</div></AccordionTrigger>
                    <AccordionContent className={`p-4 text-center ${t.textSec} text-xs`}>
                        Chat functionality coming soon.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </aside>
    );
}

export default RightSidebar;
