import React, { useState, useEffect } from 'react';
import { AdminView } from './components/AdminView';
import { StudentSearch } from './components/StudentSearch';
import { Student, Status } from './types';
import { Settings, ShieldCheck, Lock, LogOut, X, Database } from 'lucide-react';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Login States
  const [showLogin, setShowLogin] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(false);

  // Load Data Strategy:
  // 1. Check LocalStorage (Admin Draft) - Priority for the Administrator
  // 2. If empty, Check 'carteirinhas.json' (Public File) - Priority for Students/Public
  useEffect(() => {
    const loadData = async () => {
      // 1. Try Local Storage
      const saved = localStorage.getItem('carteirinha_data');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.length > 0) {
            setStudents(parsed);
            setIsLoaded(true);
            return;
          }
        } catch (e) {
          console.error("Failed to parse local storage", e);
        }
      }

      // 2. Try Fetching Public JSON (Simulating a database)
      try {
        const response = await fetch('./carteirinhas.json');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setStudents(data);
            // We don't save this to localStorage automatically to avoid conflicts
            // if the user later becomes an admin.
          }
        }
      } catch (e) {
        console.log("No public database found, starting empty.");
      } finally {
        setIsLoaded(true);
      }
    };

    loadData();
  }, []);

  // Save to local storage whenever students change (Only if we have data or are admin)
  useEffect(() => {
    if (isLoaded && students.length > 0) {
      localStorage.setItem('carteirinha_data', JSON.stringify(students));
    }
  }, [students, isLoaded]);

  const handleUpdateStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
  };

  const handleAdminToggle = () => {
    if (isAdmin) {
      setIsAdmin(false);
    } else {
      setShowLogin(true);
      setLoginError(false);
      setPassword('');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // SENHA DEFINIDA AQUI: '1021'
    if (password === '1021') {
      setIsAdmin(true);
      setShowLogin(false);
      setPassword('');
    } else {
      setLoginError(true);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-100 selection:text-brand-900 relative">
      
      {/* Top Navigation / Mode Toggle */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="flex items-center gap-2 text-brand-600 font-bold text-xl">
                <ShieldCheck className="w-8 h-8" />
                <span className="hidden sm:inline">CarteirinhaCheck</span>
                <span className="sm:hidden">Carteirinha</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
               {!isAdmin && (
                  <div className="hidden md:flex items-center text-xs text-gray-400 mr-4 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                    <Database className="w-3 h-3 mr-1" />
                    Modo Consulta Pública
                  </div>
               )}
              <button
                onClick={handleAdminToggle}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isAdmin 
                    ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100' 
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isAdmin ? <LogOut className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {isAdmin ? 'Sair do Admin' : 'Área Admin'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isAdmin ? (
          <div className="animate-fade-in-up">
            <div className="mb-6 p-4 bg-yellow-50 text-yellow-800 rounded-lg border border-yellow-200 text-sm">
              <strong>Nota para o Administrador:</strong> As alterações são salvas primeiro no seu navegador. 
              Para atualizar o site público, use o botão <strong>"Baixar Banco de Dados"</strong> e suba o arquivo gerado para o seu repositório.
            </div>
            <AdminView 
              students={students} 
              onUpdateStudents={handleUpdateStudents} 
              onClose={() => setIsAdmin(false)} 
            />
          </div>
        ) : (
          <div className="animate-fade-in-up">
            <StudentSearch students={students} />
          </div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Universidade Exemplo. Todos os direitos reservados.</p>
      </footer>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-fade-in-up">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-brand-600" />
                  Acesso Restrito
                </h3>
                <button 
                  onClick={() => setShowLogin(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleLoginSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Senha do Administrador</label>
                  <input 
                    type="password" 
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full px-4 py-2 rounded-lg border focus:ring-2 outline-none transition-all ${
                      loginError 
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-200 bg-red-50' 
                        : 'border-gray-300 focus:border-brand-500 focus:ring-brand-200'
                    }`}
                    placeholder="Digite a senha..."
                  />
                  {loginError && (
                    <p className="text-red-500 text-xs mt-1 font-medium">Senha incorreta. Tente novamente.</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowLogin(false)}
                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium transition-colors shadow-sm"
                  >
                    Entrar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;