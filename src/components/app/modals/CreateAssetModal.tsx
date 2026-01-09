'use client';
import React, { useState, useEffect } from 'react';
import { AppButton as Button } from '../common/AppButton';
import { ScrollArea } from '../common/ScrollArea';
import { Plus, Save, X as XIcon, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { randomUUID } from 'crypto';

const ASSET_CATEGORIES = [
    "Sensor",
    "Door",
    "Wall",
];


const CreateAssetModal = ({ isOpen, onClose, facility, onSave }: {
    isOpen: boolean, 
    onClose: ()=>void, 
    facility: any, 
    onSave: (data:any)=>void
}) => {
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        designation: '',
        commonName: '',
        category: '',
        type: '',
        existsInModel: false,
        objectType: '4', // Asset
        buildingFmGuid: '',
        levelFmGuid: '',
        inRoomFmGuid: '',
    });

    useEffect(() => {
        if (facility) {
             setFormData(prev => ({
                ...prev,
                designation: '',
                commonName: '',
                category: '',
                type: '',
                existsInModel: false,
                objectType: '4',
                buildingFmGuid: facility.buildingFmGuid || (facility.category === 'Building' ? facility.fmGuid : ''),
                levelFmGuid: facility.levelFmGuid || (facility.category === 'Building Storey' ? facility.fmGuid : ''),
                inRoomFmGuid: facility.category === 'Space' ? facility.fmGuid : '',
            }));
        }
    }, [facility, isOpen]);


    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const handleInputChange = (key: string, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                // In a real app, you'd handle the file object for upload
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveClick = () => {
        if (!formData.designation || !formData.commonName || !formData.category || !formData.type) {
            toast({
                variant: "destructive",
                title: "Obligatoriska fält saknas",
                description: "Vänligen fyll i Designation, Common Name, Category och Type."
            });
            return;
        }

        const parentFmGuids = [formData.buildingFmGuid, formData.levelFmGuid, formData.inRoomFmGuid].filter(Boolean);

        const payload = {
            bimObject: {
                fmGuid: randomUUID(), // This is a placeholder, server will generate one
                designation: formData.designation,
                commonName: formData.commonName,
                category: formData.category,
                type: formData.type,
                externalType: `${formData.category}.${formData.type}`,
                objectType: formData.objectType,
                existsInModel: formData.existsInModel,
            },
            parentFmGuids: parentFmGuids
        };
        
        const confirmationMessage = `Giltig JSON på väg att skickas till Asset+:\n\n${JSON.stringify(payload, null, 2)}\n\nVill du fortsätta?`;

        if (window.confirm(confirmationMessage)) {
            onSave(formData);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-2xl flex flex-col max-h-[85vh] shadow-2xl text-white">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold flex items-center gap-3"><Plus size={18} className="text-blue-500"/>Skapa Ny Asset</h2>
                    <Button onClick={onClose} variant="ghost" className="h-8 w-8 p-0"><XIcon size={20} /></Button>
                </div>
                <ScrollArea className="flex-1 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left side: Image and basic properties */}
                        <div className="space-y-4">
                             <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Designation (Unik ID)</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" 
                                    value={formData.designation}
                                    onChange={e => handleInputChange('designation', e.target.value)}
                                    placeholder="e.g., A-01-01-R101-F01"
                                />
                            </div>
                            <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Common Name</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" 
                                    value={formData.commonName}
                                    onChange={e => handleInputChange('commonName', e.target.value)}
                                    placeholder="e.g., Brandsläckare"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Hero Bild</label>
                                <div className="aspect-video bg-zinc-950 border-2 border-dashed border-zinc-800 rounded-lg flex flex-col items-center justify-center text-zinc-600 relative overflow-hidden">
                                    {imagePreview ? (
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <p className="text-xs">Ingen bild vald</p>
                                    )}
                                </div>
                                 <label htmlFor="image-upload" className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-all p-2 bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer gap-2">
                                    <UploadCloud size={14} /> Ladda upp bild...
                                </label>
                                <input id="image-upload" type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </div>
                        </div>

                        {/* Right side for other properties */}
                        <div className="space-y-4">
                           <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Category</label>
                                <Select onValueChange={(value) => handleInputChange('category', value)}>
                                    <SelectTrigger className="w-full bg-zinc-950 border-zinc-800 focus:border-blue-500">
                                        <SelectValue placeholder="Välj en kategori..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ASSET_CATEGORIES.map(cat => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Type</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-sm focus:border-blue-500 outline-none transition-colors" 
                                    value={formData.type}
                                    onChange={e => handleInputChange('type', e.target.value)}
                                    placeholder="e.g., Pulversläckare 6kg"
                                />
                            </div>
                            <div className="flex items-center space-x-2 pt-2">
                                <Switch 
                                    id="existsInModel" 
                                    checked={formData.existsInModel}
                                    onCheckedChange={(checked) => handleInputChange('existsInModel', checked)}
                                />
                                <Label htmlFor="existsInModel">Finns i modell</Label>
                            </div>
                             <div className="pt-4">
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Building FmGuid (Från Byggnad)</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-sm font-mono text-zinc-500 outline-none transition-colors" 
                                    value={formData.buildingFmGuid}
                                    readOnly
                                />
                            </div>
                             {formData.levelFmGuid && <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">Level FmGuid (Från Våning)</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-sm font-mono text-zinc-500 outline-none transition-colors" 
                                    value={formData.levelFmGuid}
                                    readOnly
                                />
                            </div>}
                             {formData.inRoomFmGuid && <div>
                                <label className="text-xs uppercase font-bold text-zinc-400 mb-1 block">In Room FmGuid (Från Rum)</label>
                                <input 
                                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 text-sm font-mono text-zinc-500 outline-none transition-colors" 
                                    value={formData.inRoomFmGuid}
                                    readOnly
                                />
                            </div>}
                        </div>
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-zinc-800">
                        <h3 className="text-sm font-bold text-zinc-400 mb-4">Fler Egenskaper (Hämtas från API)</h3>
                         <div className="text-center p-8 bg-zinc-950/50 rounded-lg border-2 border-dashed border-zinc-800">
                            <p className="text-zinc-600 text-sm">Här skulle dynamiska egenskapsfält från Asset+ API:et listas, baserat på den valda objekttypen.</p>
                        </div>
                    </div>

                </ScrollArea>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 shrink-0">
                    <Button onClick={onClose} variant="ghost">Avbryt</Button>
                    <Button onClick={handleSaveClick} variant="primary" className="gap-2"><Save size={16}/>Spara Ny Asset</Button>
                </div>
            </div>
        </div>
    );
};

export default CreateAssetModal;
