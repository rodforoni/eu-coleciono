import React, { useMemo, useState } from 'react';
import { CollectionType, CollectionItem, User } from '../types';
import { Plus, Package, Search, SlidersHorizontal, Trash2, Share2, Menu, X, User as UserIcon, LogOut, Pencil } from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';
import { generateCollectionPDF, generateItemPDF } from '../services/pdfService';

interface DashboardProps {
  user: User; // Add User prop
  collections: CollectionType[];
  items: CollectionItem[];
  onAddCollection: () => void;
  onEditCollection: (collectionId: string) => void;
  onAddItem: (collectionId: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onLogout: () => void; // Logout triggered from sidebar
}

type SortOption = 'newest' | 'name' | 'item_count';

export const Dashboard: React.FC<DashboardProps> = ({ 
  user,
  collections, 
  items, 
  onAddCollection,
  onEditCollection,
  onAddItem,
  onDeleteCollection,
  onDeleteItem,
  onLogout
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile sidebar toggle
  
  // State for Confirmation Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'collection' | 'item', id: string, name?: string } | null>(null);

  const getCollectionItems = (collectionId: string) => 
    items.filter(item => item.collectionId === collectionId);

  const getTotalValue = (collectionId: string) => 
    items
      .filter(item => item.collectionId === collectionId)
      .reduce((acc, curr) => acc + curr.value, 0);

  const filteredAndSortedCollections = useMemo(() => {
    let result = [...collections];

    // Filter by name
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(lowerTerm));
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'item_count') {
        const countA = getCollectionItems(a.id).length;
        const countB = getCollectionItems(b.id).length;
        return countB - countA; // Descending
      } else {
        // Newest (Default)
        const dateA = a.createdAt || 0;
        const dateB = b.createdAt || 0;
        return dateB - dateA;
      }
    });

    return result;
  }, [collections, items, searchTerm, sortBy]);

  const handleDeleteRequest = (type: 'collection' | 'item', id: string, name: string) => {
    setDeleteTarget({ type, id, name });
    setModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      if (deleteTarget.type === 'collection') {
        onDeleteCollection(deleteTarget.id);
      } else {
        onDeleteItem(deleteTarget.id);
      }
    }
    setModalOpen(false);
    setDeleteTarget(null);
  };

  const handleShareCollection = (collection: CollectionType) => {
    const colItems = getCollectionItems(collection.id);
    generateCollectionPDF(collection, colItems, user);
  };

  const handleShareItem = (item: CollectionItem, collectionName: string) => {
    generateItemPDF(item, collectionName, user);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Package className="text-brand-600" />
              Eu Coleciono
            </h2>
          </div>

          {/* User Profile Summary */}
          <div className="p-6 bg-slate-50/50 border-b border-slate-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-brand-100 p-2 rounded-full">
                <UserIcon className="text-brand-600" size={20} />
              </div>
              <div>
                <p className="font-semibold text-slate-800 leading-tight">{user.name}</p>
              </div>
            </div>
            <div className="text-xs text-slate-400 space-y-1">
              <p>{user.email}</p>
            </div>
          </div>

          {/* Sidebar Filters & Navigation */}
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">
                Filtrar & Ordenar
              </label>
              
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Buscar..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="relative">
                  <SlidersHorizontal className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer text-slate-600"
                  >
                    <option value="newest">Mais Recentes</option>
                    <option value="name">Nome (A-Z)</option>
                    <option value="item_count">Qtd. Itens</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
               <div className="flex justify-between items-center text-sm text-slate-600 mb-2">
                 <span>Coleções:</span>
                 <span className="font-bold">{collections.length}</span>
               </div>
               <div className="flex justify-between items-center text-sm text-slate-600">
                 <span>Total Itens:</span>
                 <span className="font-bold">{items.length}</span>
               </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-200">
            <button 
              onClick={onLogout}
              className="flex items-center gap-2 text-slate-500 hover:text-red-600 transition w-full px-4 py-2 rounded-lg hover:bg-slate-50"
            >
              <LogOut size={18} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 overflow-y-auto h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-600">
            <Menu size={24} />
          </button>
          <span className="font-bold text-slate-800">Minhas Coleções</span>
          <div className="w-6" /> {/* Spacer */}
        </div>

        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Painel Principal</h1>
              <p className="text-slate-500">Gerencie seu acervo</p>
            </div>
            <button
              onClick={onAddCollection}
              className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-lg shadow-md transition hover:shadow-lg w-full sm:w-auto"
            >
              <Plus size={20} />
              Nova Coleção
            </button>
          </header>

          {/* Collections List */}
          {filteredAndSortedCollections.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-300">
              <Package size={48} className="mx-auto text-slate-300 mb-4" />
              <h3 className="text-lg font-medium text-slate-600">
                {searchTerm ? 'Nenhuma coleção encontrada' : 'Nenhuma coleção cadastrada'}
              </h3>
              <p className="text-slate-400 mb-4">
                {searchTerm ? `Não encontramos nada para "${searchTerm}"` : 'Comece criando sua primeira coleção!'}
              </p>
              {!searchTerm && (
                <button
                  onClick={onAddCollection}
                  className="text-brand-600 font-semibold hover:underline"
                >
                  Criar Coleção
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {filteredAndSortedCollections.map(collection => {
                const collectionItems = getCollectionItems(collection.id);
                const totalValue = getTotalValue(collection.id);

                return (
                  <div key={collection.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-bold text-slate-800">{collection.name}</h3>
                          <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] rounded-full uppercase font-bold tracking-wider">
                            {collectionItems.length} Itens
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">{collection.description}</p>
                        <p className="text-xs font-medium text-emerald-600 mt-2">
                           Valor Total Est.: R$ {totalValue.toFixed(2)}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 self-end sm:self-center">
                         <button
                          onClick={() => onEditCollection(collection.id)}
                          className="text-slate-400 hover:text-brand-600 hover:bg-brand-50 p-2 rounded-lg transition"
                          title="Editar Coleção"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleShareCollection(collection)}
                          className="text-slate-400 hover:text-brand-600 hover:bg-brand-50 p-2 rounded-lg transition"
                          title="Compartilhar PDF da Coleção"
                        >
                          <Share2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteRequest('collection', collection.id, collection.name)}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
                          title="Excluir Coleção"
                        >
                          <Trash2 size={18} />
                        </button>
                        <button
                          onClick={() => onAddItem(collection.id)}
                          className="flex items-center gap-1 text-sm bg-white border border-slate-300 hover:border-brand-500 hover:text-brand-600 text-slate-600 px-3 py-2 rounded-lg transition whitespace-nowrap ml-2 font-medium"
                        >
                          <Plus size={16} /> Adicionar Item
                        </button>
                      </div>
                    </div>

                    <div className="p-6">
                      {collectionItems.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-6">
                          {collectionItems.map(item => (
                            <div key={item.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default relative">
                              {/* Image */}
                              <div className="aspect-square relative overflow-hidden bg-slate-100">
                                <img 
                                  src={item.image} 
                                  alt={item.name} 
                                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-out"
                                />
                                <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                                  <span className="bg-white/90 backdrop-blur-sm text-slate-700 text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                                    {item.category}
                                  </span>
                                </div>
                                
                                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 z-20">
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleShareItem(item, collection.name);
                                    }}
                                    className="bg-white/90 hover:bg-brand-500 hover:text-white text-slate-500 p-1.5 rounded-full shadow-sm"
                                    title="Compartilhar PDF do Item"
                                  >
                                    <Share2 size={14} />
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteRequest('item', item.id, item.name);
                                    }}
                                    className="bg-white/90 hover:bg-red-500 hover:text-white text-slate-500 p-1.5 rounded-full shadow-sm"
                                    title="Excluir Item"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                              
                              {/* Content */}
                              <div className="p-4">
                                <h4 className="font-bold text-slate-800 text-lg leading-tight truncate mb-1" title={item.name}>
                                  {item.name}
                                </h4>
                                <p className="text-xs text-slate-500 mb-4 truncate">{item.brand}</p>
                                
                                <div className="flex justify-end items-center">
                                  <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                    R$ {item.value.toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-400 text-sm italic">
                          Esta coleção está vazia. Adicione o primeiro item!
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      
      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={modalOpen}
        title={deleteTarget?.type === 'collection' ? 'Excluir Coleção' : 'Excluir Item'}
        message={
          deleteTarget?.type === 'collection'
            ? `Tem certeza que deseja excluir a coleção "${deleteTarget.name}"? Todos os itens contidos nela também serão excluídos permanentemente.`
            : `Tem certeza que deseja excluir o item "${deleteTarget?.name}"? Esta ação não pode ser desfeita.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setModalOpen(false);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};