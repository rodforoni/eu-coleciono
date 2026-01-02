import React, { useState, useRef } from 'react';
import { CollectionItem } from '../types';
import { Camera, Upload, Sparkles, Loader2 } from 'lucide-react';
import { analyzeCollectibleImage } from '../services/geminiService';

interface ItemFormProps {
  collectionId: string;
  onSave: (item: CollectionItem) => void;
  onCancel: () => void;
}

export const ItemForm: React.FC<ItemFormProps> = ({ collectionId, onSave, onCancel }) => {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [value, setValue] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIAnalysis = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    try {
      const result = await analyzeCollectibleImage(image);
      setName(result.name);
      setBrand(result.brand);
      setCategory(result.category);
      if (result.estimatedValue > 0) {
        setValue(result.estimatedValue.toString());
      }
    } catch (error) {
      alert("Não foi possível analisar a imagem. Verifique sua conexão ou tente outra foto.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      alert("Por favor, adicione uma foto do item.");
      return;
    }

    const newItem: CollectionItem = {
      id: crypto.randomUUID(),
      collectionId,
      name,
      brand,
      category,
      value: parseFloat(value) || 0,
      image,
      createdAt: Date.now(),
    };
    onSave(newItem);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col md:flex-row">
        
        {/* Image Section */}
        <div className="w-full md:w-1/3 bg-slate-50 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200 relative">
          <div 
            className="w-full aspect-square bg-slate-200 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer border-2 border-dashed border-slate-300 hover:border-brand-500 transition relative group"
            onClick={() => fileInputRef.current?.click()}
          >
            {image ? (
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-slate-500 p-4">
                <Camera className="mx-auto mb-2 opacity-50" size={32} />
                <span className="text-sm">Clique para adicionar foto</span>
              </div>
            )}
            
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <span className="text-white font-medium flex items-center gap-2"><Upload size={16}/> Alterar</span>
            </div>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleImageChange}
          />

          {image && (
            <button
              type="button"
              onClick={handleAIAnalysis}
              disabled={isAnalyzing}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Analisando...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Preencher com IA
                </>
              )}
            </button>
          )}
          {image && !isAnalyzing && (
            <p className="text-xs text-center mt-2 text-slate-400">
              A IA analisará a foto para sugerir dados.
            </p>
          )}
        </div>

        {/* Form Section */}
        <div className="w-full md:w-2/3 p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Novo Item</h2>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Item</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Selo Imperial 1920"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Marca / Modelo</label>
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Ex: Correios / Raro"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ex: Filatelia"
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Valor Estimado (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-slate-400">R$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6 mt-auto">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-3 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 shadow-md transition"
              >
                Salvar Item
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};