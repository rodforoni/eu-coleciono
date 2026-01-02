export interface User {
  email: string;
  name: string;
}

export interface CollectionType {
  id: string;
  name: string;
  description: string;
  coverImage?: string; // Base64
  createdAt: number;
}

export interface CollectionItem {
  id: string;
  collectionId: string;
  name: string;
  brand: string; // Marca ou Modelo
  category: string;
  value: number;
  image: string; // Base64
  createdAt: number;
}

export type ViewState = 
  | 'LOGIN' 
  | 'REGISTER' 
  | 'DASHBOARD' 
  | 'ADD_COLLECTION' 
  | 'EDIT_COLLECTION'
  | 'ADD_ITEM' 
  | 'ITEM_DETAILS';

export interface AppState {
  user: User | null;
  collections: CollectionType[];
  items: CollectionItem[];
  currentView: ViewState;
  selectedCollectionId: string | null;
  selectedItemId: string | null;
}