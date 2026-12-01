import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getMonthLabel, getMonthShortLabel } from '../../utils/formatters';
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Building2,
  Sparkles,
  Calendar
} from 'lucide-react';

export const ProjectionsTab: React.FC = () => {
  const {
    getMultiMonthProjections,
    transactions,
    categories,
    cards,
    accounts,
    setSelectedView,
    setSelectedMonth,
  } = useFinance();

  const [horizon, setHorizon] = useState<number>(6);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  const projections = getMultiMonthProjections(horizon);

  const toggleExpand = (monthKey: string) => {
    setExpandedMonth(prev => (prev === monthKey ? null : monthKey));
  };

  return (
    <div className="space-y-6">
      
      {/* Header section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Visão Futura & Previsibilidade</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Projeção de Fluxo de Caixa Mês a Mês
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Antecipe meses apertados e saiba exatamente quanto vai sobrar no final de cada período com base nos seus compromissos recorrentes e compras parceladas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-950 p-1 border border-slate-800 rounded-lg">
              {[3, 6, 12].map(num => (
                <button
                  key={num}
                  onClick={() => setHorizon(num)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    horizon === num
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {num} Meses
                </button>
              ))}
            </div>

            <button
              onClick={() => setSelectedView('simulator')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simular Nova Compra</span>
            </button>
          </div>
        </div>
      </div>

      {/* Projections Table Matrix */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold text-[10px]">
              <tr>
                <th className="py-3 px-4">Mês</th>
                <th className="py-3 px-4 text-right">Saldo Inicial</th>
                <th className="py-3 px-4 text-right text-emerald-400">(+) Receitas Previstas</th>
                <th className="py-3 px-4 text-right text-amber-400">(-) Despesas Fixas</th>
                <th className="py-3 px-4 text-right text-rose-400">(-) Faturas Cartão</th>
                <th className="py-3 px-4 text-right">Resultado do Mês</th>
                <th className="py-3 px-4 text-right font-bold">O Que Sobra</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
              {projections.map(item => {
                const isExpanded = expandedMonth === item.monthKey;
                const isDeficit = item.finalProjectedBalance < 0;
                const isTight = !isDeficit && item.finalProjectedBalance < item.totalIncome * 0.15;
                const monthTxs = transactions.filter(t => t.date.startsWith(item.monthKey));

                return (
                  <React.Fragment key={item.monthKey}>
                    <tr
                      onClick={() => toggleExpand(item.monthKey)}
                      className={`hover:bg-slate-800/40 transition-colors cursor-pointer ${
                        isExpanded ? 'bg-slate-800/30' : ''
                      }`}
                    >
                      {/* Month Name */}
                      <td className="py-3.5 px-4 font-sans font-bold text-slate-100 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-500 font-normal" />
                          <span>{getMonthShortLabel(item.monthKey)}</span>
                        </div>
                      </td>

                      {/* Starting balance */}
                      <td className="py-3.5 px-4 text-right text-slate-400">
                        {formatCurrency(item.initialBalance)}
                      </td>

                      {/* Income */}
                      <td className="py-3.5 px-4 text-right text-emerald-300 font-medium">
                        +{formatCurrency(item.totalIncome)}
                      </td>

                      {/* Direct Expenses */}
                      <td className="py-3.5 px-4 text-right text-amber-300 font-medium">
                        -{formatCurrency(item.totalExpense)}
                      </td>

                      {/* Credit Card */}
                      <td className="py-3.5 px-4 text-right text-rose-300 font-medium">
                        -{formatCurrency(item.creditCardInvoices)}
                      </td>

                      {/* Net Result */}
                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`font-semibold ${
                            item.netResult >= 0 ? 'text-slate-200' : 'text-rose-400'
                          }`}
                        >
                          {item.netResult >= 0 ? '+' : ''}{formatCurrency(item.netResult)}
                        </span>
                      </td>

                      {/* O Que Sobra (Final Projected Balance) */}
                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`text-sm font-bold ${
                            isDeficit
                              ? 'text-rose-400'
                              : isTight
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {formatCurrency(item.finalProjectedBalance)}
                        </span>
                      </td>

                      {/* Health Status */}
                      <td className="py-3.5 px-4 text-center font-sans">
                        {isDeficit ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-rose-400 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Déficit
                          </span>
                        ) : isTight ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-semibold">
                            Apertado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Seguro
                          </span>
                        )}
                      </td>

                      {/* Expand Toggle */}
                      <td className="py-3.5 px-4 text-center text-slate-500">
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </td>
                    </tr>

                    {/* Expanded Drawer: List all scheduled items for this month */}
                    {isExpanded && (
                      <tr className="bg-slate-950/80">
                        <td colSpan={9} className="p-4 border-y border-slate-800 font-sans">
                          <div className="space-y-3 max-w-4xl">
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                                <span>Detalhamento dos Lançamentos de {getMonthLabel(item.monthKey)}</span>
                                <span className="text-slate-500 font-normal">({monthTxs.length} itens)</span>
                              </h4>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedMonth(item.monthKey);
                                  setSelectedView('transactions');
                                }}
                                className="text-xs text-emerald-400 hover:underline cursor-pointer"
                              >
                                Ver no Extrato Completo &rarr;
                              </button>
                            </div>

                            {monthTxs.length === 0 ? (
                              <p className="text-xs text-slate-500 py-2">
                                Nenhum lançamento específico cadastrado para este mês ainda.
                              </p>
                            ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                                {monthTxs.map(t => {
                                  const cat = categories.find(c => c.id === t.categoryId);
                                  const isCard = !!t.creditCardId;
                                  return (
                                    <div
                                      key={t.id}
                                      className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between"
                                    >
                                      <div>
                                        <div className="font-semibold text-slate-200">
                                          {t.description}
                                        </div>
                                        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                                          <span>{cat?.name || 'Geral'}</span>
                                          {isCard && <span className="text-rose-400">· Cartão</span>}
                                          {t.installmentCurrent && (
                                            <span className="text-slate-400 font-mono">
                                              · {t.installmentCurrent}/{t.installmentTotal}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <div
                                        className={`font-mono font-bold tabular-nums ${
                                          t.type === 'income' ? 'text-emerald-400' : 'text-slate-200'
                                        }`}
                                      >
                                        {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
