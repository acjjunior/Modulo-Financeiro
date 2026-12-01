import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { SobraWidget } from './SobraWidget';
import { CashflowProjectionChart } from './CashflowProjectionChart';
import { formatCurrency, formatDateBR, getMonthLabel } from '../../utils/formatters';
import {
  CreditCard,
  Building2,
  CheckCircle2,
  Circle,
  Plus,
  ArrowRight,
  Sparkles,
  PieChart,
  Calendar,
  AlertCircle
} from 'lucide-react';

export const OverviewTab: React.FC = () => {
  const {
    accounts,
    cards,
    categories,
    monthTransactions,
    selectedMonth,
    toggleTransactionStatus,
    setIsNewTxModalOpen,
    setSelectedView,
  } = useFinance();

  // Upcoming / Pending transactions for this month sorted by date
  const pendingTransactions = monthTransactions
    .filter(t => t.status === 'pending')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 6);

  // Recent transactions
  const recentTransactions = [...monthTransactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  // Calculate category spending for current month
  const categorySpending = categories
    .filter(c => c.type === 'expense')
    .map(cat => {
      const spent = monthTransactions
        .filter(t => t.categoryId === cat.id && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      const budget = cat.monthlyBudget || 0;
      const percentage = budget > 0 ? (spent / budget) * 100 : 0;
      return {
        ...cat,
        spent,
        budget,
        percentage,
        isOver: budget > 0 && spent > budget,
      };
    })
    .filter(c => c.spent > 0 || c.budget > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Golden Metric Widget: Saiba o que sobra */}
      <SobraWidget />

      {/* Cashflow Projection 6-Month Chart */}
      <CashflowProjectionChart />

      {/* Two Column Layout: Accounts & Cards on left, Upcoming & Categories on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col (1 of 3): Accounts & Credit Cards Summary */}
        <div className="space-y-6">
          
          {/* Bank Accounts Section */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                Contas Bancárias
              </h3>
              <button
                onClick={() => setSelectedView('accounts')}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Gerenciar
              </button>
            </div>

            <div className="space-y-2.5">
              {accounts.map(acc => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-3 bg-slate-950/60 border border-slate-800/80 rounded-lg hover:border-slate-700/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: acc.color }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">{acc.name}</div>
                      <div className="text-[11px] text-slate-500">{acc.bank}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-white tabular-nums">
                      {formatCurrency(acc.balance)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Credit Cards Section */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-rose-400" />
                Cartões de Crédito
              </h3>
              <button
                onClick={() => setSelectedView('cards')}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Detalhes
              </button>
            </div>

            <div className="space-y-2.5">
              {cards.map(card => {
                const cardTransactions = monthTransactions.filter(t => t.creditCardId === card.id);
                const invoiceTotal = cardTransactions.reduce((sum, t) => sum + t.amount, 0);
                const availableLimit = Math.max(0, card.limit - invoiceTotal);

                return (
                  <div
                    key={card.id}
                    className="p-3 bg-slate-950/60 border border-slate-800/80 rounded-lg hover:border-slate-700/80 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: card.color }}
                        />
                        <span className="text-xs font-semibold text-slate-200">
                          {card.name} <span className="text-slate-500 font-normal">•••• {card.lastDigits}</span>
                        </span>
                      </div>
                      <span className="text-xs font-bold text-rose-300 tabular-nums">
                        {formatCurrency(invoiceTotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Vencimento dia {card.dueDay}</span>
                      <span>Disponível: {formatCurrency(availableLimit)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Col (2 of 3): Upcoming Bills & Category Budgets */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Upcoming Bills & Obligations for Current Month */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  Próximos Compromissos Pendentes
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique no círculo para marcar como pago e conciliar com a conta
                </p>
              </div>

              <button
                onClick={() => setSelectedView('transactions')}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                Ver todos ({monthTransactions.length})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {pendingTransactions.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Nenhum compromisso pendente neste mês. Todas as contas estão quitadas!
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {pendingTransactions.map(tx => {
                  const cat = categories.find(c => c.id === tx.categoryId);
                  const isCard = !!tx.creditCardId;
                  const isIncome = tx.type === 'income';

                  return (
                    <div
                      key={tx.id}
                      className="py-3 flex items-center justify-between gap-4 group"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => toggleTransactionStatus(tx.id)}
                          className="text-slate-500 hover:text-emerald-400 transition-colors cursor-pointer"
                          title="Marcar como Pago/Recebido"
                        >
                          <Circle className="w-4 h-4" />
                        </button>
                        <div>
                          <div className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
                            {tx.description}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span>{formatDateBR(tx.date)}</span>
                            <span>·</span>
                            <span>{cat?.name || 'Geral'}</span>
                            {isCard && (
                              <>
                                <span>·</span>
                                <span className="text-rose-400/80">Cartão</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-xs font-bold tabular-nums ${
                            isIncome ? 'text-emerald-400' : 'text-slate-100'
                          }`}
                        >
                          {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                        </div>
                        <span className="text-[10px] text-amber-400/80 font-medium">Pendente</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Budget by Category in current month */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  Metas & Orçamentos do Mês
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Acompanhe se os seus gastos estão dentro do planejado
                </p>
              </div>

              <button
                onClick={() => setSelectedView('categories')}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
              >
                Ajustar metas
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {categorySpending.map(cat => (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-slate-200">{cat.name}</span>
                    </div>

                    <div className="text-right tabular-nums text-slate-400">
                      <span className={`font-semibold ${cat.isOver ? 'text-rose-400' : 'text-slate-200'}`}>
                        {formatCurrency(cat.spent)}
                      </span>
                      {cat.budget > 0 && (
                        <span> / {formatCurrency(cat.budget)}</span>
                      )}
                    </div>
                  </div>

                  {cat.budget > 0 && (
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/80">
                      <div
                        style={{ width: `${Math.min(100, cat.percentage)}%` }}
                        className={`h-full rounded-full transition-all ${
                          cat.isOver
                            ? 'bg-rose-500'
                            : cat.percentage > 80
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
