import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { CreditCard } from '../../types';
import { formatCurrency, formatDateBR, getMonthLabel, shiftMonthKey, getMonthShortLabel } from '../../utils/formatters';
import { CreditCard as CardIcon, Plus, Edit2, Trash2, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';

export const CardsTab: React.FC = () => {
  const {
    cards,
    transactions,
    selectedMonth,
    addCard,
    updateCard,
    deleteCard,
  } = useFinance();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [lastDigits, setLastDigits] = useState('');
  const [limit, setLimit] = useState<number>(5000);
  const [closingDay, setClosingDay] = useState<number>(3);
  const [dueDay, setDueDay] = useState<number>(10);
  const [color, setColor] = useState('#820AD1');
  const [brand, setBrand] = useState<'mastercard' | 'visa' | 'elo' | 'amex' | 'other'>('mastercard');

  // Next two months keys for invoice preview
  const nextMonthKey = shiftMonthKey(selectedMonth, 1);
  const monthPlusTwoKey = shiftMonthKey(selectedMonth, 2);

  // Aggregated card metrics
  const totalLimit = cards.reduce((sum, c) => sum + c.limit, 0);

  // Invoices for selected month
  const totalUsedThisMonth = transactions
    .filter(t => t.creditCardId && t.date.startsWith(selectedMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  const totalAvailable = Math.max(0, totalLimit - totalUsedThisMonth);

  const openAddModal = () => {
    setEditingCard(null);
    setName('');
    setLastDigits('');
    setLimit(5000);
    setClosingDay(5);
    setDueDay(12);
    setColor('#820AD1');
    setBrand('mastercard');
    setIsAddModalOpen(true);
  };

  const openEditModal = (card: CreditCard) => {
    setEditingCard(card);
    setName(card.name);
    setLastDigits(card.lastDigits);
    setLimit(card.limit);
    setClosingDay(card.closingDay);
    setDueDay(card.dueDay);
    setColor(card.color);
    setBrand(card.brand);
    setIsAddModalOpen(true);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCard) {
      updateCard({
        ...editingCard,
        name,
        lastDigits: lastDigits || '0000',
        limit,
        closingDay,
        dueDay,
        color,
        brand,
      });
    } else {
      addCard({
        name,
        lastDigits: lastDigits || '0000',
        limit,
        closingDay,
        dueDay,
        color,
        brand,
      });
    }

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 mb-1">
            <CardIcon className="w-4 h-4" />
            <span>Gestão de Cartões</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Cartões de Crédito & Faturas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Controle de limites, datas de fechamento e previsão de faturas futuras com compras parceladas.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Faturas deste Mês
            </div>
            <div className="text-2xl font-extrabold text-rose-400 tabular-nums font-mono">
              {formatCurrency(totalUsedThisMonth)}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Limite disp: {formatCurrency(totalAvailable)}
            </div>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Cartão</span>
          </button>
        </div>
      </div>

      {/* Cards List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cards.map(card => {
          // Calculate invoices
          const curTxs = transactions.filter(t => t.creditCardId === card.id && t.date.startsWith(selectedMonth));
          const nextTxs = transactions.filter(t => t.creditCardId === card.id && t.date.startsWith(nextMonthKey));
          const plusTwoTxs = transactions.filter(t => t.creditCardId === card.id && t.date.startsWith(monthPlusTwoKey));

          const curInvoice = curTxs.reduce((sum, t) => sum + t.amount, 0);
          const nextInvoice = nextTxs.reduce((sum, t) => sum + t.amount, 0);
          const plusTwoInvoice = plusTwoTxs.reduce((sum, t) => sum + t.amount, 0);

          const available = Math.max(0, card.limit - curInvoice);
          const usagePercent = Math.min(100, (curInvoice / card.limit) * 100);

          return (
            <div
              key={card.id}
              className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4 hover:border-slate-700 transition-all group"
            >
              {/* Virtual Plastic Card Look */}
              <div
                className="p-5 rounded-xl text-white relative overflow-hidden shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${card.color} 0%, #0f172a 120%)`,
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <CardIcon className="w-5 h-5 text-white/90" />
                    <span className="font-bold text-sm tracking-wide">{card.name}</span>
                  </div>
                  <span className="text-xs uppercase font-extrabold tracking-wider bg-white/20 px-2 py-0.5 rounded">
                    {card.brand}
                  </span>
                </div>

                <div className="py-2">
                  <div className="text-xs text-white/70 font-mono tracking-widest">
                    •••• •••• •••• {card.lastDigits}
                  </div>
                </div>

                <div className="flex items-end justify-between mt-4 pt-3 border-t border-white/20 text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-white/70 block">FECHAMENTO</span>
                    <span>Dia {card.closingDay}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/70 block">VENCIMENTO</span>
                    <span>Dia {card.dueDay}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-white/70 block">LIMITE TOTAL</span>
                    <span className="font-bold">{formatCurrency(card.limit)}</span>
                  </div>
                </div>
              </div>

              {/* Limit Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Fatura Atual ({getMonthLabel(selectedMonth)}):{' '}
                    <strong className="text-rose-400 font-mono tabular-nums">{formatCurrency(curInvoice)}</strong>
                  </span>
                  <span className="text-slate-400 font-mono tabular-nums">
                    Disponível: <strong className="text-slate-200">{formatCurrency(available)}</strong>
                  </span>
                </div>

                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div
                    style={{ width: `${usagePercent}%` }}
                    className={`h-full rounded-full transition-all ${
                      usagePercent > 80 ? 'bg-rose-500' : 'bg-purple-500'
                    }`}
                  />
                </div>
              </div>

              {/* Future Invoices Preview */}
              <div className="pt-3 border-t border-slate-800/80">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Previsão das Próximas Faturas (Parcelamentos Já Agendados)
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-slate-400 text-[11px]">{getMonthShortLabel(nextMonthKey)}</div>
                    <div className="text-sm font-bold text-slate-200 font-mono tabular-nums mt-0.5">
                      {formatCurrency(nextInvoice)}
                    </div>
                    <div className="text-[10px] text-slate-500">{nextTxs.length} parcelas previstas</div>
                  </div>

                  <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
                    <div className="text-slate-400 text-[11px]">{getMonthShortLabel(monthPlusTwoKey)}</div>
                    <div className="text-sm font-bold text-slate-200 font-mono tabular-nums mt-0.5">
                      {formatCurrency(plusTwoInvoice)}
                    </div>
                    <div className="text-[10px] text-slate-500">{plusTwoTxs.length} parcelas previstas</div>
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/60">
                <button
                  onClick={() => openEditModal(card)}
                  className="px-3 py-1 text-xs text-slate-400 hover:text-white rounded hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Editar</span>
                </button>
                {cards.length > 1 && (
                  <button
                    onClick={() => deleteCard(card.id)}
                    className="px-3 py-1 text-xs text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Excluir</span>
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Add/Edit Card Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-4">
              {editingCard ? 'Editar Cartão de Crédito' : 'Novo Cartão de Crédito'}
            </h3>

            <form onSubmit={handleSaveCard} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nome do Cartão</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Ex: Nubank Ultravioleta, XP Infinite..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Últimos 4 Dígitos</label>
                  <input
                    type="text"
                    maxLength={4}
                    value={lastDigits}
                    onChange={e => setLastDigits(e.target.value)}
                    placeholder="Ex: 8492"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Bandeira</label>
                  <select
                    value={brand}
                    onChange={e => setBrand(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="mastercard">Mastercard</option>
                    <option value="visa">Visa</option>
                    <option value="elo">Elo</option>
                    <option value="amex">Amex</option>
                    <option value="other">Outra</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Limite Total (R$)</label>
                <input
                  type="number"
                  step="100"
                  required
                  value={limit}
                  onChange={e => setLimit(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Dia de Fechamento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={closingDay}
                    onChange={e => setClosingDay(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Dia de Vencimento</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    required
                    value={dueDay}
                    onChange={e => setDueDay(parseInt(e.target.value) || 1)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Cor do Cartão</label>
                <div className="flex items-center gap-2">
                  {['#820AD1', '#000000', '#1E293B', '#10B981', '#0284C7', '#D97706', '#E11D48'].map(c => (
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
                  Salvar Cartão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
