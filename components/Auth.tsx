import React, { useState } from 'react';
import { User } from '../types';
import { Mail, Lock, User as UserIcon, Loader2, AlertCircle } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
  onSwitchMode: () => void;
  mode: 'LOGIN' | 'REGISTER';
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onSwitchMode, mode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      const storedUsers = JSON.parse(localStorage.getItem('ec_users') || '[]');

      if (mode === 'REGISTER') {
        const userExists = storedUsers.find((u: any) => u.email === email);
        
        if (userExists) {
          throw new Error("Este email já está cadastrado.");
        }

        const newUser = { id: crypto.randomUUID(), email, password, name };
        localStorage.setItem('ec_users', JSON.stringify([...storedUsers, newUser]));
        
        // Login automático
        localStorage.setItem('ec_current_user', JSON.stringify({ email, name, id: newUser.id }));
        onLogin({ email, name });
      } else {
        // LOGIN logic
        const user = storedUsers.find((u: any) => u.email === email && u.password === password);

        if (!user) {
          throw new Error("Email ou senha incorretos.");
        }

        localStorage.setItem('ec_current_user', JSON.stringify({ email: user.email, name: user.name, id: user.id }));
        onLogin({ email: user.email, name: user.name });
      }
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-900 mb-2">Eu Coleciono</h1>
          <p className="text-slate-500">
            {mode === 'LOGIN' ? 'Bem-vindo de volta, colecionador.' : 'Comece sua jornada de coleção.'}
          </p>
          <p className="text-xs text-brand-600 mt-2 bg-brand-50 inline-block px-2 py-1 rounded">
            Modo Local (Offline)
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span className="flex-1 break-words">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'REGISTER' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none transition"
                  placeholder="Seu nome"
                />
              </div>
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none transition"
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 text-slate-400" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:outline-none transition"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-lg shadow-md transition-all duration-200 transform hover:scale-[1.02] mt-4 flex justify-center items-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (mode === 'LOGIN' ? 'Entrar' : 'Cadastrar')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setError(null);
              onSwitchMode();
            }}
            className="text-brand-600 hover:text-brand-800 text-sm font-medium"
          >
            {mode === 'LOGIN' 
              ? 'Não tem conta? Crie uma agora.' 
              : 'Já tem conta? Faça login.'}
          </button>
        </div>
      </div>
    </div>
  );
};