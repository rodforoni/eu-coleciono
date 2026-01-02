import React, { useState } from 'react';
import { CollectionType } from '../types';

interface CollectionFormProps {
  onSave: (collection: CollectionType) => void;
  onCancel: () => void;
  initialData?: CollectionType;
}

export const CollectionForm: React.FC<CollectionFormProps> = ({ onSave, onCancel, initialData }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const collectionData: CollectionType = {
      id: initialData?.id || crypto.randomUUID(),
      name,
      description,
      createdAt: initialData?.createdAt || Date.now(),
      coverImage: initialData?.coverImage,
    };
    onSave(collectionData);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">
          {initialData ? 'Editar Coleção' : 'Nova Coleção'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Nome da Coleção
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Minhas Moedas Antigas"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Descrição
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="O que você está colecionando e por quê?"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 shadow-md transition"
            >
              {initialData ? 'Salvar Alterações' : 'Criar Coleção'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};