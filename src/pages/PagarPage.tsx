import React, { useState, useMemo } from 'react';
import { useNort, Payable } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  ArrowUpRight,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  Plus,
  Trash2,
  Building2,
  Calendar
} from 'lucide-react';

export const PagarPage: React.FC = () => {
  const {
    filteredPayables,
    lojas,
    bankAccounts,
    planosContas,
    addPayable,
    baixarPayable,
    deletePayable,
  } = useNort();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'overdue' | 'paid'>('all');
  const [categoriaFilter, setCategoriaFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Payable Form
  const [newLojaId, setNewLojaId] = useState(lojas[0]?.id || '');
  const [newDescricao, setNewDescricao] = useState('');
  const [newFornecedor, setNewFornecedor] = useState('');
  const [newPlanoContaId, setNewPlanoContaId] = useState(planosContas[0]?.id || '');
  const [newValor, setNewValor] = useState<number>(0);
  const [newVencimento, setNewVencimento] = useState(new Date().toISOString().split('T')[0]);
  const [newBankAccountId, setNewBankAccountId] = useState(bankAccounts[0]?.id || '');

  const today = new Date().toISOString().split('T')[0];

  // Filtered rows
  const rows = useMemo(() => {
    return filteredPayables.filter(p => {
      if (search && !p.descricao.toLowerCase().includes(search.toLowerCase()) && !(p.fornecedor || '').toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      if (statusFilter === 'paid' && !p.pago) return false;
      if (statusFilter === 'pending' && (p.pago || p.data_vencimento < today)) return false;
      if (statusFilter === 'overdue' && (p.pago || p.data_vencimento >= today)) return false;
      if (categoriaFilter !== 'all' && p.plano_conta_id !== categoriaFilter) return false;
      return true;
    }).sort((a, b) => b.data_vencimento.localeCompare(a.data_vencimento));
  }, [filteredPayables, search, statusFilter, categoriaFilter, today]);

  const totalGeral = rows.reduce((s, p) => s + (p.valor || 0), 0);
  const totalPago = rows.filter(p => p.pago).reduce((s, p) => s + (p.valor || 0), 0);
  const totalPendente = rows.filter(p => !p.pago).reduce((s, p) => s + (p.valor || 0), 0);
  const totalVencido = rows.filter(p => !p.pago && p.data_vencimento < today).reduce((s, p) => s + (p.valor || 0), 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDescricao.trim() || newValor <= 0) return;

    const catName = planosContas.find(pc => pc.id === newPlanoContaId)?.nome || 'Geral';

    addPayable({
      loja_id: newLojaId,
      descricao: newDescricao,
      fornecedor: newFornecedor || null,
      categoria: catName,
      plano_conta_id: newPlanoContaId,
      data_vencimento: newVencimento,
      valor: newValor,
      pago: false,
      bank_account_id: newBankAccountId,
    });

    setIsModalOpen(false);
    setNewDescricao('');
    setNewValor(0);
    setNewFornecedor('');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Contas a Pagar"
        subtitle="Gestão de fornecedores, impostos, aluguéis e despesas da Rede Sal"
        actions={
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nova Conta</span>
          </button>
        }
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">A Pagar (Pendente)</span>
            <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalPendente)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Vencidas</span>
            <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalVencido)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Pago</span>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalPago)}
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Geral</span>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
              {formatCurrency(totalGeral)}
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
              placeholder="Pesquisar descrição, fornecedor..."
              className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="all">Todos os Status</option>
              <option value="pending">Apenas Pendentes</option>
              <option value="overdue">Apenas Vencidas</option>
              <option value="paid">Apenas Pagas</option>
            </select>

            <select
              value={categoriaFilter}
              onChange={e => setCategoriaFilter(e.target.value)}
              className="bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer max-w-[200px] truncate"
            >
              <option value="all">Todas as Categorias</option>
              {planosContas.map(pc => (
                <option key={pc.id} value={pc.id}>{pc.nome}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Payables Table */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Loja</th>
                  <th className="py-3 px-4">Descrição / Fornecedor</th>
                  <th className="py-3 px-4">Categoria DRE</th>
                  <th className="py-3 px-4">Conta Débito</th>
                  <th className="py-3 px-4 text-right">Valor</th>
                  <th className="py-3 px-4 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {rows.slice(0, 100).map(p => {
                  const loja = lojas.find(l => l.id === p.loja_id);
                  const bankAcc = bankAccounts.find(b => b.id === p.bank_account_id);
                  const isOverdue = !p.pago && p.data_vencimento < today;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 px-4">
                        {p.pago ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Pago
                          </span>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Vencida
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            <Clock className="w-3.5 h-3.5" />
                            Pendente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {formatDateBR(p.data_vencimento)}
                      </td>
                      <td className="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">
                        {loja?.nome || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white max-w-[240px] truncate">
                          {p.descricao}
                        </div>
                        {p.fornecedor && (
                          <div className="text-[11px] text-slate-400">{p.fornecedor}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-[160px] truncate">
                        {p.categoria || 'Geral'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-[140px] truncate font-mono text-[11px]">
                        {bankAcc?.nome || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {formatCurrency(p.valor)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {!p.pago && (
                            <button
                              onClick={() => baixarPayable(p.id)}
                              className="px-2 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded border border-emerald-300 dark:border-emerald-800 cursor-pointer"
                            >
                              Baixar
                            </button>
                          )}
                          <button
                            onClick={() => deletePayable(p.id)}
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

      {/* Modal: Nova Conta a Pagar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Nova Conta a Pagar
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

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={newDescricao}
                  onChange={e => setNewDescricao(e.target.value)}
                  placeholder="Ex: Compra Insumos Pão e Carne..."
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Fornecedor (Opcional)</label>
                <input
                  type="text"
                  value={newFornecedor}
                  onChange={e => setNewFornecedor(e.target.value)}
                  placeholder="Ex: Seara, Ambev, Coca-Cola..."
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newValor || ''}
                    onChange={e => setNewValor(parseFloat(e.target.value) || 0)}
                    placeholder="0,00"
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 font-mono text-slate-800 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Vencimento</label>
                  <input
                    type="date"
                    required
                    value={newVencimento}
                    onChange={e => setNewVencimento(e.target.value)}
                    className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Categoria (Plano de Contas)</label>
                <select
                  value={newPlanoContaId}
                  onChange={e => setNewPlanoContaId(e.target.value)}
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                >
                  {planosContas.map(pc => (
                    <option key={pc.id} value={pc.id}>{pc.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Conta Bancária Débito</label>
                <select
                  value={newBankAccountId}
                  onChange={e => setNewBankAccountId(e.target.value)}
                  className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-2 text-slate-800 dark:text-white"
                >
                  {bankAccounts.map(b => (
                    <option key={b.id} value={b.id}>{b.nome}</option>
                  ))}
                </select>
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
