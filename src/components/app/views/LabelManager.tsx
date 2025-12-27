
'use client';
import React, { useState, useMemo } from 'react';
import { ScrollArea } from '../common/ScrollArea';
import { Search, ArrowUp, ArrowDown, Tag, Save, Pencil, Trash2 } from 'lucide-react';
import { AppButton } from '../common/AppButton';

// Dummy data for demonstration
const initialLabels = [
    { id: 1, property: 'commonName', label_sv: 'Namn', label_en: 'Name' },
    { id: 2, property: 'designation', label_sv: 'Beteckning', label_en: 'Designation' },
    { id: 3, property: 'area', label_sv: 'Area', label_en: 'Area' },
    { id: 4, property: 'fmGuid', label_sv: 'FM-GUID', label_en: 'FM-GUID' },
    { id: 5, property: 'objectType', label_sv: 'Objekttyp', label_en: 'Object Type' },
    { id: 6, property: 'categoryName', label_sv: 'Kategori', label_en: 'Category' },
];

const LabelManager = () => {
    const [labels, setLabels] = useState(initialLabels);
    const [filter, setFilter] = useState('');
    const [sort, setSort] = useState({ key: 'property', dir: 'asc' });

    const handleSort = (key: string) => {
        setSort(prev => ({
            key,
            dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc'
        }));
    };

    const sortedAndFilteredLabels = useMemo(() => {
        return labels
            .filter(label => {
                if (!filter) return true;
                const lowerFilter = filter.toLowerCase();
                return Object.values(label).some(val => 
                    String(val).toLowerCase().includes(lowerFilter)
                );
            })
            .sort((a, b) => {
                const valA = a[sort.key as keyof typeof a] || '';
                const valB = b[sort.key as keyof typeof b] || '';
                if (valA < valB) return sort.dir === 'asc' ? -1 : 1;
                if (valA > valB) return sort.dir === 'asc' ? 1 : -1;
                return 0;
            });
    }, [labels, filter, sort]);

    const SortableHeader = ({ tKey, label }: { tKey: string, label: string }) => (
        <th className="p-3 font-semibold text-zinc-400 cursor-pointer text-left" onClick={() => handleSort(tKey)}>
            <div className="flex items-center gap-2">
                {label}
                {sort.key === tKey && (sort.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
            </div>
        </th>
    );

    return (
        <div className="flex-1 flex flex-col bg-zinc-900 overflow-hidden">
            <div className="p-6 border-b border-zinc-800">
                <h3 className="text-xl font-bold flex items-center gap-3"><Tag className="text-amber-500" /> Label Manager</h3>
                <p className="text-sm text-zinc-400 mt-1">Hantera visningsnamn för Asset+ egenskaper i hela applikationen.</p>
                 <div className="relative mt-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14}/>
                    <input 
                        className="bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs w-full sm:w-72 outline-none focus:border-amber-500"
                        placeholder="Filtrera på egenskap eller label..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
            </div>
             <ScrollArea className="flex-1">
                <table className="w-full text-left text-sm table-auto">
                    <thead className="sticky top-0 bg-zinc-900/80 backdrop-blur-sm">
                        <tr className="border-b border-zinc-800">
                            <SortableHeader tKey="property" label="Asset+ Egenskap" />
                            <SortableHeader tKey="label_sv" label="Label (Svenska)" />
                            <SortableHeader tKey="label_en" label="Label (Engelska)" />
                            <th className="p-3 w-[100px]"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                        {sortedAndFilteredLabels.map(label => (
                            <tr key={label.id} className="hover:bg-zinc-800/50 group">
                                <td className="p-3 font-mono text-xs text-amber-400/80">{label.property}</td>
                                <td className="p-3"><input type="text" defaultValue={label.label_sv} className="bg-transparent w-full outline-none focus:bg-zinc-800 p-1 rounded-md" /></td>
                                <td className="p-3"><input type="text" defaultValue={label.label_en} className="bg-transparent w-full outline-none focus:bg-zinc-800 p-1 rounded-md" /></td>
                                <td className="p-3 text-right">
                                    <div className="flex justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <AppButton variant="ghost" className="text-xs h-7 w-7 p-0 text-red-500/80 hover:bg-red-500/10 hover:text-red-500"><Trash2 size={14}/></AppButton>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </ScrollArea>
             <div className="p-4 border-t border-zinc-800 flex justify-between items-center">
                <p className="text-xs text-zinc-500">Här hanteras etiketterna centralt. Ändringar sparas automatiskt (simulerat).</p>
                <AppButton variant="primary" className="gap-2"><Save size={14} /> Spara alla ändringar</AppButton>
            </div>
        </div>
    );
};

export default LabelManager;
