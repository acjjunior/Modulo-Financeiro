import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Account, AccountType } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { Building2, Plus, Edit2, Trash2, ArrowRightLeft, Wallet, TrendingUp } from 'lucide-react';

export const AccountsTab: React.FC = () => {
  const {
    accounts,
    consolidatedBalance,
    addAccount,
    updateAccount,
    deleteAccount,
    addTransaction,
  } = useFinance();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [bank, setBank] = useState('');
  const [type, setType] = useState<AccountType>('checking');
  const [balance, setBalance] = useState<number>(0);
  const [color, setColor] = useState('#820AD1');

  // Transfer states
  const [sourceAccountId, setSourceAccountId] = useState('');
  const [destAccountId, setDestAccountId] = useState('');
  const [transferAmount, setTransferAmount] = useState<number>(0);
  const [transferDesc, setTransferDesc] = useState('Transferência entre contas');

  const openAddModal = () => {
    setEditingAccount(null);
    setName('');
    setBank('');
    setType('checking');
    setBalance(0);
    setColor('#10B981');
    setIsAddModalOpen(true);
  };

  const openEditModal = (acc: Account) => {
    setEditingAccount(acc);
    setName(acc.name);
    setBank(acc.bank);
    setType(acc.type);
    setBalance(acc.balance);
    setColor(acc.color);
    setIsAddModalOpen(true);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingAccount) {
      updateAccount({
        ...editingAccount,
        name,
        bank,
        type,
        balance,
        color,
      });
    } else {
      addAccount({
        name,
        bank,
        type,
        balance,
        color,
        icon: 'Building2',
      });
    }

    setIsAddModalOpen(false);
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceAccountId || !destAccountId || sourceAccountId === destAccountId || transferAmount <= 0) return;

    const sourceAcc = accounts.find(a => a.id === sourceAccountId);
    const destAcc = accounts.find(a => a.id === destAccountId);
    if (!sourceAcc || !destAcc) return;

    updateAccount({ ...sourceAcc, balance: Number((sourceAcc.balance - transferAmount).toFixed(2)) });
    updateAccount({ ...destAcc, balance: Number((destAcc.balance + transferAmount).toFixed(2)) });

    const today = new Date().toISOString().split('T')[0];
    addTransaction({
      description: `${transferDesc} (${sourceAcc.name} ➔ ${destAcc.name})`,
      amount: transferAmount,
      type: 'transfer',
      categoryId: 'cat-outras-despesas',
      accountId: sourceAccountId,
      destinationAccountId: destAccountId,
      date: today,
      status: 'paid',
    });

    setIsTransferModalOpen(false);
    setTransferAmount(0);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <Building2 className="w-4 h-4" />
            <span>Gestão Bancária</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Contas Bancárias & Carteiras
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Saldo total líquido disponível para despesas imediatas e quitação de contas.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Saldo Consolidado
            </div>
            <div className="text-2xl font-extrabold text-emerald-400 tabular-nums font-mono">
              {formatCurrency(consolidatedBalance)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSourceAccountId(accounts[0]?.id || '');
                setDestAccountId(accounts[1]?.id || '');
                setIsTransferModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Transferir</span>
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Nova Conta</span>
            </button>
          </div>
        </div>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map(acc => (
          <div
            key={acc.id}
            className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-inner"
                    style={{ backgroundColor: acc.color }}
                  >
                    {acc.type === 'investment' ? (
                      <TrendingUp className="w-5 h-5 text-white" />
                    ) : acc.type === 'wallet' ? (
                      <Wallet className="w-5 h-5 text-white" />
                    ) : (
                      <Building2 className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {acc.name}
                    </h3>
                    <span className="text-[11px] text-slate-400 capitalize">
                      {acc.bank} · {acc.type === 'checking' ? 'Corrente' : acc.type === 'investment' ? 'Investimento' : 'Carteira'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(acc)}
                    className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                    title="Editar conta"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {accounts.length > 1 && (
                    <button
                      onClick={() => deleteAccount(acc.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800"
                      title="Excluir conta"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <div className="text-[11px] text-slate-400 mb-0.5">Saldo Disponível</div>
                <div className="text-xl font-extrabold text-white font-mono tabular-nums">
                  {formatCurrency(acc.balance)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Account Add/Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}
            </h3>

            <form onSubmit={handleSaveAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nome da Conta</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ex: Nubank NuConta, Itaú Salário..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Instituição / Banco</label>
                <input
                  type="text"
                  required
                  value={bank}
                  onChange={e => setBank(e.target.value)}
                  placeholder="Ex: Nubank, Itaú, Bradesco, Inter..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Tipo de Conta</label>
                  <select
                    value={type}
                    onChange={e => setType(e.target.value as AccountType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="checking">Conta Corrente</option>
                    <option value="savings">Poupança</option>
                    <option value="investment">Investimento / CDB</option>
                    <option value="wallet">Carteira / Espécie</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Saldo Atual (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={balance}
                    onChange={e => setBalance(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Cor de Destaque</label>
                <div className="flex items-center gap-2">
                  {['#820AD1', '#EC7000', '#FF7A00', '#10B981', '#3B82F6', '#06B6D4', '#E11D48'].map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        color === c ? 'scale-110 border-white' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
              Transferência entre Contas
            </h3>

            <form onSubmit={handleTransfer} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Conta de Origem</label>
                <select
                  value={sourceAccountId}
                  onChange={e => setSourceAccountId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} — Saldo: {formatCurrency(a.balance)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Conta de Destino</label>
                <select
                  value={destAccountId}
                  onChange={e => setDestAccountId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {accounts.filter(a => a.id !== sourceAccountId).map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} — Saldo: {formatCurrency(a.balance)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Valor da Transferência (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={transferAmount || ''}
                  onChange={e => setTransferAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0,00"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  Confirmar Transferência
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
