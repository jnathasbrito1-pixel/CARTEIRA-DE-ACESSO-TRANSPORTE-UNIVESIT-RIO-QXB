import React, { useState } from 'react';
import { Search, Info, CreditCard } from 'lucide-react';
import { Student } from '../types';
import { STATUS_CONFIG } from '../constants';

interface StudentSearchProps {
  students: Student[];
}

export const StudentSearch: React.FC<StudentSearchProps> = ({ students }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const results = searchTerm.length > 2 
    ? students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 inline-block mb-4">
           <CreditCard className="w-12 h-12 text-brand-600 mx-auto" />
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Consulta de Carteirinha</h1>
        <p className="text-slate-600">
          Digite seu nome abaixo para verificar se sua carteirinha já está pronta para retirada.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl shadow-brand-900/5 border border-gray-100 overflow-hidden mb-8">
        <div className="p-2">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-4 bg-transparent text-lg text-gray-900 placeholder-gray-400 focus:outline-none"
              placeholder="Digite seu nome completo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {searchTerm.length > 0 && searchTerm.length < 3 && (
          <div className="px-6 py-4 bg-gray-50 text-gray-500 text-sm border-t border-gray-100">
            Digite pelo menos 3 letras para pesquisar...
          </div>
        )}

        {results.length > 0 && (
          <div className="border-t border-gray-100 divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {results.map((student) => {
              const statusConfig = STATUS_CONFIG[student.status];
              return (
                <div key={student.id} className="p-6 hover:bg-slate-50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">{student.name}</h3>
                    </div>
                    
                    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${statusConfig.bg} ${statusConfig.border}`}>
                      <div className={`p-1 rounded-full bg-white/50 ${statusConfig.color}`}>
                        {statusConfig.icon}
                      </div>
                      <div className="text-left">
                        <p className={`font-bold text-sm ${statusConfig.color}`}>
                          {statusConfig.label}
                        </p>
                        <p className="text-xs text-gray-600 hidden sm:block">
                          {statusConfig.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {searchTerm.length > 2 && results.length === 0 && (
          <div className="p-8 text-center border-t border-gray-100">
            <div className="bg-gray-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <Info className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-gray-900 font-medium">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 text-sm mt-1">
              Verifique a ortografia ou entre em contato com a administração.
            </p>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-400">
        Atualizado diariamente • Sistema de Consulta Acadêmica
      </div>
    </div>
  );
};