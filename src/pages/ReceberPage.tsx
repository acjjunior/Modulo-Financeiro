import React, { useState, useMemo } from 'react';
import { useNort, Receivable } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  ArrowDownLeft,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Plus,
  Building2,
  Trash2,
  Download,
  CreditCard
} from 'lucide-react';

export const ReceberPage: React.FC = () => {
  const {
    filteredReceivables,
    lojas,
    bankAccounts,
    addReceivable,
    baixarReceivable,
    deleteReceivable,
  } = useNort();

  const [search, setSearch] = useState('');
  const [tipoFilter, setTipoFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'received'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Receivable Form State
  const [newLojaId, setNewLojaId] = useState(lojas[0]?.id || '');
  const [newTipo, setNewTipo] = useState('Crédito');
  const [newBandeira, setNewBandeira] = useState('Mastercard');
  const [newOperadora, setNewOperadora] = useState('GETNET');
  const [newValorBruto, setNewValorBruto] = useState<number>(0);
  const [newTaxaPerc, setNewTaxaPerc] = useState<number>(2.5);
  const [newDataVenda, setNewDataVenda] = useState(new Date().toISOString().split('T')[0]);
  const [newDataPrevista, setNewDataPrevista] = useState(new Date().toISOString().split('T')[0]);

  // Compute values
  const rows = useMemo(() => {
    return filteredReceivables.filter(r => {
      if (search && !r.tipo.toLowerCase().includes(search.toLowerCase()) && !(r.operadora || '').toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (tipoFilter !== 'all' && r.tipo.toUpperCase() !== tipoFilter.toUpperCase()) {
        return false;
      }
      if (statusFilter === 'pending' && r.recebido) return false;
      if (statusFilter === 'received' && !r.recebido) return false;
      return true;
    }).sort((a, b) => (b.data_recebimento_prevista || b.data_venda).localeCompare(a.data_recebimento_prevista || a.data_venda));
  }, [filteredReceivables, search, tipoFilter, statusFilter]);

  const totalBruto = rows.reduce((s, r) => s + (r.valor_bruto || 0), 0);
  const totalLiquido = rows.reduce((s, r) => s + (r.valor_liquido || 0), 0);
  const totalRecebido = rows.filter(r => r.recebido).reduce((s, r) => s + (r.valor_liquido || 0), 0);
  const totalPendente = rows.filter(r => !r.recebido).reduce((s, r) => s + (r.valor_liquido || 0), 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newValorBruto <= 0) return;

    const taxaValor = Number(((newValorBruto * newTaxaPerc) / 100).toFixed(2));
    const liquido = Number((newValorBruto - taxaValor).toFixed(2));

    addReceivable({
      loja_id: newLojaId,
      data_venda: newDataVenda,
      tipo: newTipo,
      bandeira: newBandeira,
      operadora: newOperadora,
      valor_bruto: newValorBruto,
      taxa_percentual: newTaxaPerc,
      taxa_valor: taxaValor,
      valor_liquido: liquido,
      data_recebimento_prevista: newDataPrevista,
      recebido: false,
    });

    setIsModalOpen(false);
    setNewValorBruto(0);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Contas a Receber"
        subtitle="Controle de recebimentos de cartões, delivery, pix e convênios"
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Recebível</span>
          </button>
        }
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">A Receber (Pendente)</span>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalPendente)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Já Recebido</span>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalRecebido)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Líquido</span>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
              {formatCurrency(totalLiquido)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Bruto</span>
            <div className="text-xl font-extrabold text-slate-700 dark:text-slate-300 font-mono tabular-nums mt-1">
              {formatCurrency(totalBruto)}
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Pesquisar operadora, tipo..."
              className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <select
              value={tipoFilter}
              onChange={e => setTipoFilter(e.target.value)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="all">Todos os Tipos</option>
              <option value="PIX">PIX</option>
              <option value="Crédito">Crédito</option>
              <option value="Débito">Débito</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="Voucher">Voucher</option>
              <option value="Delivery">Delivery</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="all">Todos os Status</option>
              <option value="pending">Apenas Pendentes</option>
              <option value="received">Apenas Recebidos</option>
            </select>
          </div>
        </div>

        {/* Receivables Table */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Data Venda</th>
                  <th className="py-3 px-4">Previsão</th>
                  <th className="py-3 px-4">Loja</th>
                  <th className="py-3 px-4">Tipo / Operadora</th>
                  <th className="py-3 px-4 text-right">Valor Bruto</th>
                  <th className="py-3 px-4 text-right">Taxa</th>
                  <th className="py-3 px-4 text-right">Valor Líquido</th>
                  <th className="py-3 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {rows.slice(0, 100).map(r => {
                  const loja = lojas.find(l => l.id === r.loja_id);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4">
                        {r.recebido ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Recebido
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <Clock className="w-3.5 h-3.5" />
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">
                        {formatDateBR(r.data_venda)}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300 font-semibold">
                        {formatDateBR(r.data_recebimento_prevista)}
                      </td>
                      <td className="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">
                        {loja?.nome || '—'}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">{r.tipo}</span>
                        {r.operadora && <span className="text-slate-400 ml-1">· {r.operadora}</span>}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                        {formatCurrency(r.valor_bruto)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-rose-500">
                        {r.taxa_valor ? `-${formatCurrency(r.taxa_valor)}` : '0,00'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {formatCurrency(r.valor_liquido)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {!r.recebido && (
                            <button
                              onClick={() => baixarReceivable(r.id)}
                              className="px-2 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded border border-emerald-300 dark:border-emerald-800 cursor-pointer"
                            >
                              Dar Baixa
                            </button>
                          )}
                          <button
                            onClick={() => deleteReceivable(r.id)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal: Novo Recebível */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Novo Contas a Receber
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Loja</label>
                <select
                  value={newLojaId}
                  onChange={e => setNewLojaId(e.target.value)}
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                >
                  {lojas.map(l => (
                    <option key={l.id} value={l.id}>{l.nome}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Tipo</label>
                  <select
                    value={newTipo}
                    onChange={e => setNewTipo(e.target.value)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                  >
                    <option value="Crédito">Crédito</option>
                    <option value="Débito">Débito</option>
                    <option value="PIX">PIX</option>
                    <option value="Voucher">Voucher</option>
                    <option value="Delivery">Delivery</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Operadora</label>
                  <input
                    type="text"
                    value={newOperadora}
                    onChange={e => setNewOperadora(e.target.value)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Valor Bruto (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newValorBruto || ''}
                    onChange={e => setNewValorBruto(parseFloat(e.target.value) || 0)}
                    placeholder="0,00"
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-800 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Taxa (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newTaxaPerc}
                    onChange={e => setNewTaxaPerc(parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Data da Venda</label>
                  <input
                    type="date"
                    required
                    value={newDataVenda}
                    onChange={e => setNewDataVenda(e.target.value)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Previsão Recebimento</label>
                  <input
                    type="date"
                    required
                    value={newDataPrevista}
                    onChange={e => setNewDataPrevista(e.target.value)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#e2ebe7] dark:border-[#1c3329]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
