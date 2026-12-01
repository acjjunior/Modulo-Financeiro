import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Transaction, TransactionType } from '../../types';
import { X, Check, Calendar, CreditCard, Building2, Tag, Repeat } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const TransactionModal: React.FC = () => {
  const {
    isNewTxModalOpen,
    setIsNewTxModalOpen,
    editingTx,
    setEditingTx,
    accounts,
    cards,
    categories,
    selectedMonth,
    addTransaction,
    updateTransaction,
  } = useFinance();

  const [type, setType] = useState<TransactionType>('expense');
  const [isCardExpense, setIsCardExpense] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [creditCardId, setCreditCardId] = useState('');
  const [status, setStatus] = useState<'paid' | 'pending'>('paid');
  const [installments, setInstallments] = useState(1);
  const [isRecurring, setIsRecurring] = useState(false);
  const [notes, setNotes] = useState('');

  // Pre-fill fields when modal opens or editingTx changes
  useEffect(() => {
    if (editingTx) {
      setType(editingTx.type);
      setIsCardExpense(!!editingTx.creditCardId);
      setDescription(editingTx.description);
      setAmount(editingTx.amount);
      setDate(editingTx.date);
      setCategoryId(editingTx.categoryId);
      setAccountId(editingTx.accountId || '');
      setCreditCardId(editingTx.creditCardId || '');
      setStatus(editingTx.status);
      setInstallments(1);
      setIsRecurring(!!editingTx.isRecurring);
      setNotes(editingTx.notes || '');
    } else {
      // Default new transaction values
      setType('expense');
      setIsCardExpense(false);
      setDescription('');
      setAmount(0);
      
      const today = new Date();
      const todayMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      if (selectedMonth === todayMonth) {
        setDate(today.toISOString().split('T')[0]);
      } else {
        setDate(`${selectedMonth}-10`);
      }

      const defaultCat = categories.find(c => c.type === 'expense');
      setCategoryId(defaultCat?.id || categories[0]?.id || '');
      setAccountId(accounts[0]?.id || '');
      setCreditCardId(cards[0]?.id || '');
      setStatus('paid');
      setInstallments(1);
      setIsRecurring(false);
      setNotes('');
    }
  }, [editingTx, isNewTxModalOpen, selectedMonth, categories, accounts, cards]);

  if (!isNewTxModalOpen) return null;

  const handleClose = () => {
    setIsNewTxModalOpen(false);
    setEditingTx(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0) return;

    if (editingTx) {
      updateTransaction({
        ...editingTx,
        description,
        amount,
        type,
        date,
        categoryId,
        accountId: isCardExpense ? undefined : (accountId || undefined),
        creditCardId: isCardExpense ? (creditCardId || undefined) : undefined,
        status,
        isRecurring,
        notes,
      });
    } else {
      addTransaction(
        {
          description,
          amount,
          type,
          date,
          categoryId,
          accountId: isCardExpense ? undefined : (accountId || undefined),
          creditCardId: isCardExpense ? (creditCardId || undefined) : undefined,
          status,
          isRecurring,
          notes,
        },
        installments
      );
    }

    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            {editingTx ? 'Editar Lançamento' : 'Novo Lançamento'}
          </h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Segmented Type Switcher */}
          {!editingTx && (
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setType('expense');
                  setIsCardExpense(false);
                }}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  type === 'expense' && !isCardExpense
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Despesa em Conta
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('expense');
                  setIsCardExpense(true);
                }}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  type === 'expense' && isCardExpense
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cartão de Crédito
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('income');
                  setIsCardExpense(false);
                }}
                className={`py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  type === 'income'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Receita / Entrada
              </button>
            </div>
          )}

          {/* Amount and Description */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount || ''}
                onChange={e => setAmount(parseFloat(e.target.value) || 0)}
                placeholder="0,00"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-base font-bold text-white font-mono tabular-nums focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="sm:col-span-7">
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Descrição
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ex: Aluguel, Supermercado, Salário..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Date and Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Data do Lançamento
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Categoria
              </label>
              <select
                value={categoryId}
                onChange={e => setCategoryId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {categories
                  .filter(c => (type === 'income' ? c.type === 'income' : c.type === 'expense'))
                  .map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Source Account or Credit Card */}
          {isCardExpense ? (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Cartão de Crédito
              </label>
              <select
                value={creditCardId}
                onChange={e => setCreditCardId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {cards.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} (•••• {c.lastDigits})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Conta Bancária
              </label>
              <select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} — Saldo: {formatCurrency(a.balance)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Installments and Recurring (for new transactions) */}
          {!editingTx && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              {isCardExpense ? (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Número de Parcelas
                  </label>
                  <select
                    value={installments}
                    onChange={e => setInstallments(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value={1}>1x (À vista)</option>
                    {[2, 3, 4, 5, 6, 8, 10, 12, 18, 24].map(n => (
                      <option key={n} value={n}>
                        {n}x de {amount > 0 ? formatCurrency(amount / n) : '...'}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="isRecurringCheck"
                    checked={isRecurring}
                    onChange={e => setIsRecurring(e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                  <label htmlFor="isRecurringCheck" className="text-xs text-slate-300 cursor-pointer select-none">
                    Repetir mensalmente
                  </label>
                </div>
              )}

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Status
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus('paid')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      status === 'paid'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {type === 'income' ? 'Recebido' : 'Pago'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus('pending')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      status === 'pending'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Pendente
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Observações (Opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Anotações adicionais..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-sm shadow-emerald-500/20 transition-all cursor-pointer active:scale-[0.98]"
            >
              {editingTx ? 'Salvar Alterações' : 'Confirmar Lançamento'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
