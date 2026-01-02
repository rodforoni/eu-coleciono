import React, { useState, useEffect } from 'react';
import { User, CollectionType, CollectionItem, ViewState, AppState } from './types';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { CollectionForm } from './components/CollectionForm';
import { ItemForm } from './components/ItemForm';
import { LogOut, LayoutGrid, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    collections: [],
    items: [],
    currentView: 'LOGIN',
    selectedCollectionId: null,
    selectedItemId: null
  });

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // Carregar dados iniciais do LocalStorage
  useEffect(() => {
    const checkSession = async () => {
      setIsAuthChecking(true);
      // Simular um pequeno tempo de carregamento
      await new Promise(r => setTimeout(r, 500));

      const storedUser = localStorage.getItem('ec_current_user');
      
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setState(prev => ({ 
          ...prev, 
          user: { email: user.email, name: user.name }, 
          currentView: 'DASHBOARD' 
        }));
        
        loadLocalData();
      } else {
        setState(prev => ({ ...prev, currentView: 'LOGIN' }));
      }
      setIsAuthChecking(false);
    };

    checkSession();
  }, []);

  const loadLocalData = () => {
    setIsLoadingData(true);
    try {
      const storedCollections = JSON.parse(localStorage.getItem('ec_collections') || '[]');
      const storedItems = JSON.parse(localStorage.getItem('ec_items') || '[]');
      
      setState(prev => ({
        ...prev,
        collections: storedCollections,
        items: storedItems,
      }));
    } catch (error) {
      console.error("Erro ao carregar dados locais:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleLogin = (user: User) => {
    setState(prev => ({ ...prev, user, currentView: 'DASHBOARD' }));
    loadLocalData();
  };

  const handleLogout = async () => {
    localStorage.removeItem('ec_current_user');
    setState({
      user: null,
      collections: [],
      items: [],
      currentView: 'LOGIN',
      selectedCollectionId: null,
      selectedItemId: null
    });
  };

  const saveCollection = async (collection: CollectionType) => {
    try {
      const isEditing = state.collections.some(c => c.id === collection.id);
      let updatedCollections: CollectionType[];

      if (isEditing) {
        updatedCollections = state.collections.map(c => c.id === collection.id ? collection : c);
      } else {
        updatedCollections = [collection, ...state.collections];
      }
      
      // Persistir
      localStorage.setItem('ec_collections', JSON.stringify(updatedCollections));
      
      setState(prev => ({
        ...prev,
        collections: updatedCollections,
        currentView: 'DASHBOARD',
        selectedCollectionId: null
      }));

    } catch (e) {
      console.error("Erro ao salvar coleção:", e);
      alert("Erro ao salvar coleção.");
    }
  };

  const deleteCollection = async (collectionId: string) => {
    try {
      const updatedCollections = state.collections.filter(c => c.id !== collectionId);
      const updatedItems = state.items.filter(i => i.collectionId !== collectionId);

      // Persistir
      localStorage.setItem('ec_collections', JSON.stringify(updatedCollections));
      localStorage.setItem('ec_items', JSON.stringify(updatedItems));

      setState(prev => ({
        ...prev,
        collections: updatedCollections,
        items: updatedItems
      }));
    } catch (e) {
        console.error("Erro ao excluir:", e);
        alert("Erro ao excluir coleção.");
    }
  };

  const addItem = async (item: CollectionItem) => {
    try {
      const updatedItems = [item, ...state.items];

      // Tentar salvar no localStorage (pode falhar se a imagem for muito grande)
      try {
        localStorage.setItem('ec_items', JSON.stringify(updatedItems));
        
        setState(prev => ({
          ...prev,
          items: updatedItems,
          currentView: 'DASHBOARD',
          selectedCollectionId: null
        }));
      } catch (storageError) {
        alert("A imagem é muito grande para o armazenamento local. Tente uma imagem menor.");
      }

    } catch (e) {
        console.error("Erro ao salvar item:", e);
        alert("Erro ao salvar item.");
    }
  };

  const deleteItem = async (itemId: string) => {
    try {
      const updatedItems = state.items.filter(i => i.id !== itemId);
      
      localStorage.setItem('ec_items', JSON.stringify(updatedItems));

      setState(prev => ({
        ...prev,
        items: updatedItems
      }));
    } catch (e) {
        console.error("Erro ao excluir item:", e);
        alert("Erro ao excluir item.");
    }
  };

  const navigateTo = (view: ViewState, collectionId: string | null = null) => {
    setState(prev => ({
      ...prev,
      currentView: view,
      selectedCollectionId: collectionId
    }));
  };

  // Loading Screen
  if (isAuthChecking) {
      return (
          <div className="min-h-screen bg-slate-50 flex items-center justify-center">
              <Loader2 className="animate-spin text-brand-600" size={48} />
          </div>
      );
  }

  // Render view based on state
  const renderView = () => {
    switch (state.currentView) {
      case 'LOGIN':
        return <Auth mode="LOGIN" onLogin={handleLogin} onSwitchMode={() => navigateTo('REGISTER')} />;
      case 'REGISTER':
        return <Auth mode="REGISTER" onLogin={handleLogin} onSwitchMode={() => navigateTo('LOGIN')} />;
      case 'ADD_COLLECTION':
        return <CollectionForm onSave={saveCollection} onCancel={() => navigateTo('DASHBOARD')} />;
      case 'EDIT_COLLECTION':
        const collectionToEdit = state.collections.find(c => c.id === state.selectedCollectionId);
        return collectionToEdit ? (
          <CollectionForm 
            initialData={collectionToEdit} 
            onSave={saveCollection} 
            onCancel={() => navigateTo('DASHBOARD')} 
          />
        ) : null;
      case 'ADD_ITEM':
        return state.selectedCollectionId ? (
          <ItemForm 
            collectionId={state.selectedCollectionId} 
            onSave={addItem} 
            onCancel={() => navigateTo('DASHBOARD')} 
          />
        ) : null;
      case 'DASHBOARD':
      default:
        if (isLoadingData) {
            return (
                <div className="h-full flex items-center justify-center pt-20">
                    <Loader2 className="animate-spin text-brand-400" size={32} />
                </div>
            )
        }
        return (
          <Dashboard 
            user={state.user!}
            collections={state.collections} 
            items={state.items}
            onAddCollection={() => navigateTo('ADD_COLLECTION')}
            onEditCollection={(id) => navigateTo('EDIT_COLLECTION', id)}
            onAddItem={(id) => navigateTo('ADD_ITEM', id)}
            onDeleteCollection={deleteCollection}
            onDeleteItem={deleteItem}
            onLogout={handleLogout}
          />
        );
    }
  };

  if (!state.user && state.currentView !== 'REGISTER') {
    return <Auth mode="LOGIN" onLogin={handleLogin} onSwitchMode={() => navigateTo('REGISTER')} />;
  }

  const showGlobalHeader = state.currentView !== 'DASHBOARD' && state.user;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Global Navbar - Only show if logged in AND NOT in Dashboard (Dashboard has sidebar) */}
      {showGlobalHeader && (
        <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo('DASHBOARD')}>
                <div className="bg-brand-600 p-1.5 rounded-lg">
                  <LayoutGrid className="text-white" size={24} />
                </div>
                <span className="font-bold text-xl text-slate-800 tracking-tight">Eu Coleciono</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-500 hidden sm:block">Olá, <span className="font-medium text-slate-800">{state.user.name}</span></span>
                <button 
                  onClick={handleLogout}
                  className="text-slate-500 hover:text-red-600 transition p-2 rounded-full hover:bg-slate-100"
                  title="Sair"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <div className="flex-1">
        {renderView()}
      </div>
    </div>
  );
};

export default App;