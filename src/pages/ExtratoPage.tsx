import React, { useState, useMemo } from 'react';
import { useNort, ExtratoItem } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  FileText,
  Search,
  CheckCircle,
  AlertCircle,
  Upload,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Trash2,
  Calendar,
  Layers
} from 'lucide-react';

export const ExtratoPage: React.FC = () => {
  const {
    filteredExtratos,
    bankAccounts,
    addExtratoItem,
  } = useNort();

  const [search, setSearch] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'conciliado' | 'pendente'>('all');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Import form states
  const [importAccount, setImportAccount] = useState(bankAccounts[0]?.id || '');
  const [fileText, setFileText] = useState('');
  const [sampleRows, setSampleRows] = useState<any[]>([]);

  const rows = useMemo(() => {
    return filteredExtratos.filter(e => {
      if (search && !e.descricao.toLowerCase().includes(search.toLowerCase())) return false;
      if (selectedBankId !== 'all' && e.bank_account_id !== selectedBankId) return false;
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      return true;
    }).sort((a, b) => b.data.localeCompare(a.data));
  }, [filteredExtratos, search, selectedBankId, statusFilter]);

  // Compute metrics
  const totalCreditos = rows.filter(e => e.tipo === 'credito').reduce((s, e) => s + (e.valor || 0), 0);
  const totalDebitos = rows.filter(e => e.tipo === 'debito').reduce((s, e) => s + (e.valor || 0), 0);
  const saldoPeriodo = totalCreditos - totalDebitos;

  const handleSimulateFile = () => {
    // Generate realistic simulated statement items from text or sample
    const newItems = [
      { data: '2026-05-18', descricao: 'PIX RECEBIDO CLIENTE 4910', valor: 450.00, tipo: 'credito' as const, status: 'pendente' as const },
      { data: '2026-05-18', descricao: 'TARIFA BANCARIA PACOTE MENSAL', valor: 89.90, tipo: 'debito' as const, status: 'pendente' as const },
      { data: '2026-05-19', descricao: 'PAGTO ELETRONICO TRIB SIMPLES', valor: 2450.00, tipo: 'debito' as const, status: 'pendente' as const },
      { data: '2026-05-19', descricao: 'DEP DINHEIRO LOTÉRICA', valor: 820.00, tipo: 'credito' as const, status: 'pendente' as const },
    ];
    setSampleRows(newItems);
  };

  const handleConfirmImport = () => {
    sampleRows.forEach(item => {
      addExtratoItem({
        ...item,
        bank_account_id: importAccount,
      });
    });
    setIsImportModalOpen(false);
    setSampleRows([]);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Extrato Bancário"
        subtitle="Lançamentos importados das contas bancárias da Rede Sal"
        actions={
          <button
            onClick={() => {
              handleSimulateFile();
              setIsImportModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Importar Extrato (.OFX / .XLSX)</span>
          </button>
        }
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Créditos (Entradas)</span>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-1">
              +{formatCurrency(totalCreditos)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Débitos (Saídas)</span>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 font-mono tabular-nums mt-1">
              -{formatCurrency(totalDebitos)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Saldo do Período</span>
            <div className={`text-xl font-extrabold font-mono tabular-nums mt-1 ${saldoPeriodo >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600'}`}>
              {formatCurrency(saldoPeriodo)}
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pesquisar descrição no extrato..."
              className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <select
              value={selectedBankId}
              onChange={e => setSelectedBankId(e.target.value)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer max-w-[220px] truncate"
            >
              <option value="all">Todas as Contas Bancárias (8)</option>
              {bankAccounts.map(b => (
                <option key={b.id} value={b.id}>{b.nome}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="all">Todos os Status</option>
              <option value="conciliado">Apenas Conciliados</option>
              <option value="pendente">Apenas Pendentes</option>
            </select>
          </div>
        </div>

        {/* Extrato Table */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Conta Bancária</th>
                  <th className="py-3 px-4">Descrição Bancária</th>
                  <th className="py-3 px-4 text-center">Tipo</th>
                  <th className="py-3 px-4 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {rows.slice(0, 100).map(e => {
                  const bankAcc = bankAccounts.find(b => b.id === e.bank_account_id);
                  const isCredito = e.tipo === 'credito';

                  return (
                    <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4">
                        {e.status === 'conciliado' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Conciliado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">
                        {formatDateBR(e.data)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium max-w-[180px] truncate">
                        {bankAcc?.nome || 'Santander / Sicoob'}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white max-w-[320px] truncate">
                        {e.descricao}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          isCredito ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}>
                          {e.tipo}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                        <span className={isCredito ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}>
                          {isCredito ? '+' : '-'} {formatCurrency(e.valor)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal Importar Extrato */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Importar Extrato Bancário
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Conta Bancária de Destino
                </label>
                <select
                  value={importAccount}
                  onChange={e => setImportAccount(e.target.value)}
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                >
                  {bankAccounts.map(b => (
                    <option key={b.id} value={b.id}>{b.nome}</option>
                  ))}
                </select>
              </div>

              <div className="border border-dashed border-[#e2ebe7] dark:border-slate-800 rounded-xl p-4 text-center bg-slate-50 dark:bg-slate-900/40">
                <Upload className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-semibold text-slate-800 dark:text-white">
                  Arquivo de extrato lido com sucesso
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Formatos aceitos: OFX, CSV, XLSX
                </p>
              </div>

              {sampleRows.length > 0 && (
                <div className="space-y-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">
                    Prévia dos Lançamentos Reconhecidos ({sampleRows.length}):
                  </span>
                  <div className="max-h-40 overflow-y-auto divide-y divide-[#e2ebe7] dark:divide-slate-800 border border-[#e2ebe7] dark:border-slate-800 rounded-lg">
                    {sampleRows.map((sr, idx) => (
                      <div key={idx} className="p-2 flex items-center justify-between text-[11px]">
                        <div>
                          <span className="font-medium text-slate-800 dark:text-slate-200 block">{sr.descricao}</span>
                          <span className="text-slate-400 font-mono">{sr.data}</span>
                        </div>
                        <span className={`font-mono font-bold ${sr.tipo === 'credito' ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}`}>
                          {sr.tipo === 'credito' ? '+' : '-'} {formatCurrency(sr.valor)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#e2ebe7] dark:border-[#1c3329]">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-4 py-2 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
              >
                Confirmar Importação
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
