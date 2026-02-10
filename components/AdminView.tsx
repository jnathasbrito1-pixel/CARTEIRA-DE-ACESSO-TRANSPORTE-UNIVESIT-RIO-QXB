import React, { useState, useRef } from 'react';
import { read, utils } from 'xlsx';
import { Upload, FileSpreadsheet, Search, Save, Trash2, Plus, UserPlus, Share2, Copy, MessageCircle, Download } from 'lucide-react';
import { Student, Status, ExcelRow } from '../types';
import { StatusBadge } from './StatusBadge';

interface AdminViewProps {
  students: Student[];
  onUpdateStudents: (students: Student[]) => void;
  onClose: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ students, onUpdateStudents, onClose }) => {
  const [localStudents, setLocalStudents] = useState<Student[]>(students);
  const [filter, setFilter] = useState('');
  
  // States for manual addition
  const [newName, setNewName] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Handle JSON Import (Database Restoration)
    if (file.name.endsWith('.json')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const jsonResult = JSON.parse(event.target?.result as string);
          if (Array.isArray(jsonResult)) {
            if (confirm(`Encontrados ${jsonResult.length} registros no arquivo JSON. Deseja substituir a lista atual?`)) {
               setLocalStudents(jsonResult);
               alert("Banco de dados restaurado com sucesso!");
            }
          } else {
            alert("O arquivo JSON não está no formato correto.");
          }
        } catch (error) {
           console.error("JSON Error", error);
           alert("Erro ao ler arquivo JSON.");
        }
      };
      reader.readAsText(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Handle Excel/CSV Import
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const wb = read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        // Read as raw objects to inspect keys dynamically
        const data = utils.sheet_to_json<any>(ws);

        if (data.length === 0) {
          alert("A planilha parece estar vazia.");
          return;
        }

        const newStudents: Student[] = data.map((row, index) => {
          const keys = Object.keys(row);
          
          // Intelligent column detection
          // 1. Name: Look for common headers or take the first column
          let nameKey = keys.find(k => /nome|aluno|estudante|name|universit[aá]rio/i.test(k));
          if (!nameKey && keys.length > 0) nameKey = keys[0]; // Fallback to first column

          // 2. Status: Look for common headers
          let statusKey = keys.find(k => /status|situa[cç][aã]o|estado/i.test(k));

          const nameVal = nameKey ? row[nameKey] : '';
          const statusVal = statusKey ? row[statusKey] : '';

          return {
            id: `imported-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
            name: String(nameVal || '').trim(),
            status: mapStatus(String(statusVal)),
            lastUpdated: new Date().toISOString()
          };
        }).filter(s => s.name.length > 0 && s.name.toLowerCase() !== 'undefined');

        if (newStudents.length === 0) {
            alert("Nenhum nome válido encontrado na planilha. Verifique se a primeira coluna contém os nomes.");
            return;
        }

        setLocalStudents(prev => [...prev, ...newStudents]);
        alert(`${newStudents.length} estudantes importados com sucesso!`);
        
        // Reset file input
        if (fileInputRef.current) fileInputRef.current.value = '';

      } catch (error) {
        console.error("Erro na importação:", error);
        alert("Erro ao ler o arquivo. Tente salvar como CSV ou Excel simples.");
      }
    };
    reader.readAsBinaryString(file);
  };

  const mapStatus = (rawStatus: string): Status => {
    if (!rawStatus) return Status.PENDING;
    const s = rawStatus.toLowerCase();
    if (s.includes('pronto') || s.includes('entregue') || s.includes('retirar')) return Status.READY;
    if (s.includes('produ') || s.includes('fazendo') || s.includes('andamento')) return Status.IN_PRODUCTION;
    return Status.PENDING;
  };

  const handleManualAdd = () => {
    if (!newName.trim()) return;
    
    const newStudent: Student = {
      id: `manual-${Date.now()}`,
      name: newName.trim(),
      status: Status.PENDING,
      lastUpdated: new Date().toISOString()
    };
    
    setLocalStudents(prev => [newStudent, ...prev]);
    setNewName('');
  };

  const handleStatusChange = (id: string, newStatus: Status) => {
    setLocalStudents(prev => prev.map(s => 
      s.id === id ? { ...s, status: newStatus, lastUpdated: new Date().toISOString() } : s
    ));
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja remover este estudante?')) {
      setLocalStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleClearAll = () => {
    if (confirm('ATENÇÃO: Isso apagará toda a lista atual. Deseja continuar?')) {
      setLocalStudents([]);
    }
  };

  const saveChanges = () => {
    onUpdateStudents(localStudents);
    alert('Lista salva localmente no navegador! Para publicar, use o botão "Baixar Banco de Dados" e suba o arquivo.');
  };

  const handleDownloadDB = () => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(localStudents)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "carteirinhas.json";
    link.click();
    alert("Arquivo 'carteirinhas.json' baixado! Coloque este arquivo na pasta do seu site antes de fazer o upload para o servidor.");
  };

  // --- Lógica de Geração do Relatório ---
  const generateShareText = () => {
    const ready = localStudents.filter(s => s.status === Status.READY);
    const inProduction = localStudents.filter(s => s.status === Status.IN_PRODUCTION);
    const pendingCount = localStudents.filter(s => s.status === Status.PENDING).length;

    let text = `🎓 *ATUALIZAÇÃO DE CARTEIRINHAS*\n`;
    text += `📅 Data: ${new Date().toLocaleDateString()}\n\n`;

    if (ready.length > 0) {
        text += `✅ *PRONTOS PARA RETIRADA:*\n`;
        // Limita a 50 nomes para não estourar limite de URL se for muito grande
        ready.slice(0, 100).forEach(s => text += `▪ ${s.name}\n`);
        if (ready.length > 100) text += `... e mais ${ready.length - 100}\n`;
        text += `\n`;
    }

    if (inProduction.length > 0) {
         text += `🔨 *EM PRODUÇÃO:*\n`;
         inProduction.slice(0, 50).forEach(s => text += `▪ ${s.name}\n`);
         if (inProduction.length > 50) text += `... e mais ${inProduction.length - 50}\n`;
         text += `\n`;
    }
    
    if (pendingCount > 0) {
         text += `⏳ *Pendentes/Aguardando:* ${pendingCount} estudantes\n\n`;
    }

    text += `🔍 Consulte no sistema: ${window.location.href}`;
    return text;
  };

  const handleWhatsAppShare = () => {
    if (localStudents.length === 0) {
      alert("A lista está vazia. Adicione nomes antes de compartilhar.");
      return;
    }
    const text = generateShareText();
    const encodedText = encodeURIComponent(text);
    // Usa uma janela nova para garantir compatibilidade
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
  };

  const handleCopyReport = () => {
     if (localStudents.length === 0) {
      alert("A lista está vazia.");
      return;
    }
     const text = generateShareText();
     navigator.clipboard.writeText(text).then(() => {
         alert("Relatório com a lista de nomes copiado! Cole no grupo do WhatsApp (Ctrl+V).");
     }).catch(() => {
         alert("Não foi possível copiar automaticamente. Use o botão do WhatsApp.");
     });
  };

  const filteredList = localStudents.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Admin Header */}
      <div className="p-6 border-b border-gray-100 bg-slate-50 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-brand-600" />
            Painel Administrativo
          </h2>
          <p className="text-sm text-slate-500 mt-1">Gerencie a lista de carteirinhas</p>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full xl:w-auto">
           <button 
            onClick={handleDownloadDB}
            className="flex-1 xl:flex-none flex justify-center items-center gap-2 px-3 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-bold shadow-sm"
            title="Baixe o arquivo para publicar no site"
          >
            <Download className="w-4 h-4" />
            Baixar Banco de Dados
          </button>
          
           <button 
            onClick={handleWhatsAppShare}
            className="flex-1 xl:flex-none flex justify-center items-center gap-2 px-3 py-2 text-sm bg-green-500 text-white border border-green-600 rounded-lg hover:bg-green-600 transition-colors font-bold shadow-sm"
            title="Gera um texto com a lista de nomes e abre o WhatsApp"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Relatório WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </button>
          <button 
            onClick={handleClearAll}
            className="flex-1 xl:flex-none flex justify-center items-center gap-2 px-3 py-2 text-sm bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Limpar</span>
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 xl:flex-none flex justify-center items-center gap-2 px-4 py-2 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
          >
            <Upload className="w-4 h-4" />
            Importar
          </button>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv, .json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            className="hidden"
          />
          <button 
            onClick={saveChanges}
            className="flex-1 xl:flex-none flex justify-center items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm font-semibold"
          >
            <Save className="w-4 h-4" />
            Salvar
          </button>
        </div>
      </div>

      {/* Manual Add Section */}
      <div className="p-4 bg-slate-50 border-b border-gray-100">
        <div className="flex flex-col md:flex-row gap-3 items-end">
          <div className="w-full md:flex-1">
            <label className="block text-xs font-medium text-gray-500 mb-1">Nome do Estudante</label>
            <input 
              type="text" 
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Digite o nome..."
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none"
            />
          </div>
          <button 
            onClick={handleManualAdd}
            disabled={!newName.trim()}
            className="w-full md:w-auto px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Adicionar
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <Search className="w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Filtrar lista por nome..." 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="flex-1 outline-none text-gray-700 placeholder-gray-400"
        />
        <span className="text-sm text-gray-400 whitespace-nowrap">
          Total: {filteredList.length}
        </span>
      </div>

      {/* Student List Table */}
      <div className="overflow-x-auto max-h-[50vh]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/2">Estudante</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-1/4">Status Atual</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right w-1/4">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <UserPlus className="w-8 h-8 text-gray-300" />
                    <p>A lista está vazia.</p>
                    <p className="text-sm">Importe uma planilha ou adicione manualmente acima.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredList.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{student.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      value={student.status}
                      onChange={(e) => handleStatusChange(student.id, e.target.value as Status)}
                      className={`block w-full max-w-[180px] rounded-md border-gray-300 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm p-1.5 border ${
                        student.status === Status.READY ? 'text-green-700 bg-green-50' : 
                        student.status === Status.IN_PRODUCTION ? 'text-blue-700 bg-blue-50' : 
                        'text-yellow-700 bg-yellow-50'
                      }`}
                    >
                      <option value={Status.PENDING}>Pendente</option>
                      <option value={Status.IN_PRODUCTION}>Em Produção</option>
                      <option value={Status.READY}>Pronto</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDelete(student.id)}
                      className="text-red-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                      title="Remover"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-center">
        <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 underline">
          Voltar para a pesquisa
        </button>
      </div>
    </div>
  );
};