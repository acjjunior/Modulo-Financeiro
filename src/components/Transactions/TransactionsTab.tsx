import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Transaction, TransactionType } from '../../types';
import { formatCurrency, formatDateBR, getMonthLabel } from '../../utils/formatters';
import {
  Search,
  Filter,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  Plus,
  Download,
  CreditCard,
  Building2,
  Repeat,
  ArrowUpDown
} from 'lucide-react';

export const TransactionsTab: React.FC = () => {
  const {
    transactions,
    accounts,
    cards,
    categories,
    selectedMonth,
    toggleTransactionStatus,
    deleteTransaction,
    setEditingTx,
    setIsNewTxModalOpen,
    exportTransactionsCSV,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'card'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showOnlyCurrentMonth, setShowOnlyCurrentMonth] = useState<boolean>(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Month filter
      if (showOnlyCurrentMonth && !t.date.startsWith(selectedMonth)) {
        return false;
      }

      // Search filter
      if (search && !t.description.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }

      // Type filter
      if (typeFilter === 'income' && t.type !== 'income') return false;
      if (typeFilter === 'expense' && (t.type !== 'expense' || t.creditCardId)) return false;
      if (typeFilter === 'card' && !t.creditCardId) return false;

      // Status filter
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;

      // Category filter
      if (categoryFilter !== 'all' && t.categoryId !== categoryFilter) return false;

      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, selectedMonth, showOnlyCurrentMonth, search, typeFilter, statusFilter, categoryFilter]);

  // Totals for filtered view
  const { totalIncomes, totalExpenses } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    filteredTransactions.forEach(t => {
      if (t.type === 'income') inc += t.amount;
      else exp += t.amount;
    });
    return { totalIncomes: inc, totalExpenses: exp };
  }, [filteredTransactions]);

  const handleEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setIsNewTxModalOpen(true);
  };

  const handleDelete = (id: string, isInstallment: boolean) => {
    if (confirmDeleteId === id) {
      deleteTransaction(id, isInstallment);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Top Controls Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Lançamentos & Extrato
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {showOnlyCurrentMonth ? `Exibindo movimentações de ${getMonthLabel(selectedMonth)}` : 'Exibindo todas as movimentações'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowOnlyCurrentMonth(!showOnlyCurrentMonth)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showOnlyCurrentMonth
                  ? 'bg-slate-800 text-white border-slate-700'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {showOnlyCurrentMonth ? 'Apenas este mês' : 'Todos os meses'}
            </button>

            <button
              onClick={exportTransactionsCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar CSV</span>
            </button>

            <button
              onClick={() => {
                setEditingTx(null);
                setIsNewTxModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Novo Lançamento</span>
            </button>
          </div>
        </div>

        {/* Filter Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-800/80">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por descrição..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Todos os Tipos</option>
              <option value="income">Apenas Receitas</option>
              <option value="expense">Despesas em Conta/Dinheiro</option>
              <option value="card">Compras no Cartão de Crédito</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Todos os Status</option>
              <option value="paid">Efetivados / Pagos</option>
              <option value="pending">Pendentes</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Todas as Categorias</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* Filtered Summary Header Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-2 font-mono tabular-nums">
        <div>
          <span>{filteredTransactions.length} lançamentos encontrados</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Receitas: <strong className="text-emerald-400">{formatCurrency(totalIncomes)}</strong></span>
          <span>Despesas: <strong className="text-rose-400">{formatCurrency(totalExpenses)}</strong></span>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-slate-400 mb-3">Nenhum lançamento encontrado para os filtros selecionados.</p>
            <button
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className="text-xs text-emerald-400 hover:underline cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3 px-4 w-10">Status</th>
                  <th className="py-3 px-4 w-28">Data</th>
                  <th className="py-3 px-4">Descrição</th>
                  <th className="py-3 px-4 w-40">Categoria</th>
                  <th className="py-3 px-4 w-44">Conta / Cartão</th>
                  <th className="py-3 px-4 w-32 text-right">Valor</th>
                  <th className="py-3 px-4 w-20 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredTransactions.map(tx => {
                  const isPaid = tx.status === 'paid';
                  const isIncome = tx.type === 'income';
                  const cat = categories.find(c => c.id === tx.categoryId);
                  
                  let sourceName = '—';
                  let isCard = false;
                  if (tx.accountId) {
                    const acc = accounts.find(a => a.id === tx.accountId);
                    sourceName = acc ? acc.name : 'Conta';
                  } else if (tx.creditCardId) {
                    const crd = cards.find(c => c.id === tx.creditCardId);
                    sourceName = crd ? `${crd.name} (•••• ${crd.lastDigits})` : 'Cartão';
                    isCard = true;
                  }

                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Checkbox Status */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => toggleTransactionStatus(tx.id)}
                          className="cursor-pointer transition-colors"
                          title={isPaid ? 'Marcado como Pago/Recebido' : 'Pendente (clique para marcar como pago)'}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-600 hover:text-emerald-400" />
                          )}
                        </button>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 text-slate-400 tabular-nums font-mono whitespace-nowrap">
                        {formatDateBR(tx.date)}
                      </td>

                      {/* Description */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-100">{tx.description}</span>
                          {tx.installmentCurrent && tx.installmentTotal && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              ({tx.installmentCurrent}/{tx.installmentTotal})
                            </span>
                          )}
                          {tx.isRecurring && (
                            <span title="Recorrente mensal" className="text-slate-500">
                              <Repeat className="w-3 h-3 inline" />
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 text-slate-300">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: cat?.color || '#94a3b8' }}
                          />
                          <span className="truncate max-w-[120px]">{cat?.name || 'Geral'}</span>
                        </div>
                      </td>

                      {/* Source Account or Card */}
                      <td className="py-3 px-4 text-slate-400">
                        <div className="flex items-center gap-1.5 truncate max-w-[150px]">
                          {isCard ? (
                            <CreditCard className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                          ) : (
                            <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span className="truncate">{sourceName}</span>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4 text-right tabular-nums font-mono">
                        <span
                          className={`font-bold ${
                            isIncome ? 'text-emerald-400' : 'text-slate-100'
                          }`}
                        >
                          {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1 opacity-80 group-hover:opacity-100">
                          <button
                            onClick={() => handleEdit(tx)}
                            title="Editar lançamento"
                            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDelete(tx.id, !!tx.installmentGroupId)}
                            title={confirmDeleteId === tx.id ? 'Confirmar exclusão?' : 'Excluir lançamento'}
                            className={`p-1 rounded transition-colors ${
                              confirmDeleteId === tx.id
                                ? 'bg-rose-500 text-white'
                                : 'text-slate-400 hover:text-rose-400 hover:bg-slate-800'
                            }`}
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
        )}
      </div>

    </div>
  );
};
