import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { X, Download, Upload, RotateCcw, ShieldCheck, Check, AlertTriangle } from 'lucide-react';

interface DataManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataManagementModal: React.FC<DataManagementModalProps> = ({ isOpen, onClose }) => {
  const { exportDataJSON, importDataJSON, resetToDemoData } = useFinance();
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const handleDownloadBackup = () => {
    const jsonStr = exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nort_financeiro_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMsg({ text: 'Backup exportado com sucesso!', type: 'success' });
  };

  const handleImport = () => {
    if (!importText.trim()) return;
    const ok = importDataJSON(importText);
    if (ok) {
      setStatusMsg({ text: 'Dados restaurados com sucesso!', type: 'success' });
      setImportText('');
      setTimeout(() => {
        onClose();
      }, 1000);
    } else {
      setStatusMsg({ text: 'Formato JSON inválido. Verifique o arquivo.', type: 'error' });
    }
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja restaurar os dados de demonstração? Seus lançamentos atuais serão substituídos pelo cenário padrão.')) {
      resetToDemoData();
      setStatusMsg({ text: 'Dados de demonstração restaurados!', type: 'success' });
      setTimeout(() => {
        onClose();
      }, 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Backup & Gestão de Dados
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs">
          
          {statusMsg && (
            <div
              className={`p-3 rounded-lg flex items-center gap-2 font-medium ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/40 border border-rose-500/30 text-rose-300'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Export section */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-white text-sm">Exportar Backup</h4>
              <p className="text-slate-400 text-xs mt-0.5">
                Baixe todas as suas contas, cartões e lançamentos em arquivo JSON seguro.
              </p>
            </div>
            <button
              onClick={handleDownloadBackup}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Baixar Backup</span>
            </button>
          </div>

          {/* Import section */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 space-y-3">
            <h4 className="font-bold text-white text-sm">Restaurar de Backup</h4>
            <p className="text-slate-400 text-xs">
              Cole o conteúdo JSON do seu backup para restaurar seus dados:
            </p>
            <textarea
              rows={3}
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder='Cole o texto do JSON aqui...'
              className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono placeholder-slate-600 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleImport}
              disabled={!importText.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importar e Restaurar</span>
            </button>
          </div>

          {/* Reset Demo section */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="font-bold text-white text-sm">Cenário Demonstrativo</h4>
              <p className="text-slate-400 text-xs mt-0.5">
                Recarregue os dados padrão com contas bancárias, cartões e projeções de exemplo.
              </p>
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-amber-400 hover:text-amber-300 hover:bg-slate-900 border border-amber-500/30 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Padrão</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
