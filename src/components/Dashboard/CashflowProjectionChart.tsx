import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getMonthShortLabel } from '../../utils/formatters';
import { TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';

export const CashflowProjectionChart: React.FC = () => {
  const { getMultiMonthProjections, setSelectedView, setSelectedMonth } = useFinance();
  const [horizonMonths, setHorizonMonths] = useState<number>(6);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const projections = getMultiMonthProjections(horizonMonths);

  // Calculate highest & lowest value to scale the bars
  const allValues = projections.flatMap(p => [
    p.totalIncome,
    p.totalExpense + p.creditCardInvoices,
    p.finalProjectedBalance,
  ]);
  const maxValue = Math.max(...allValues, 1000);
  const minValue = Math.min(...allValues, 0);
  const range = maxValue - (minValue < 0 ? minValue : 0);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Projeção de Fluxo de Caixa Futuro
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Evolução do saldo e compromissos mapeados para os próximos meses
          </p>
        </div>

        {/* Horizon selector buttons */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-800 rounded-lg self-start sm:self-auto">
          {[3, 6, 12].map(count => (
            <button
              key={count}
              onClick={() => setHorizonMonths(count)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                horizonMonths === count
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {count} Meses
            </button>
          ))}
        </div>
      </div>

      {/* Visual Projection Chart */}
      <div className="space-y-4">
        <div className="grid grid-flow-col auto-cols-fr gap-3 items-end h-56 pt-8 pb-4 border-b border-slate-800">
          {projections.map((item, index) => {
            const obligations = item.totalExpense + item.creditCardInvoices;
            const balanceHeight = Math.max(8, Math.min(100, ((item.finalProjectedBalance - (minValue < 0 ? minValue : 0)) / range) * 100));
            const isDeficit = item.finalProjectedBalance < 0;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={item.monthKey}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => {
                  setSelectedMonth(item.monthKey);
                  setSelectedView('overview');
                }}
                className={`relative flex flex-col items-center h-full justify-end group cursor-pointer p-1 rounded-lg transition-all ${
                  isHovered ? 'bg-slate-800/40' : ''
                }`}
              >
                {/* Tooltip on hover */}
                {isHovered && (
                  <div className="absolute -top-24 z-30 bg-slate-950 border border-slate-700 rounded-lg p-2.5 shadow-xl shadow-black/50 text-left min-w-[170px] pointer-events-none">
                    <div className="text-[11px] font-bold text-white mb-1">
                      {getMonthShortLabel(item.monthKey)}
                    </div>
                    <div className="text-[10px] text-emerald-400 flex justify-between">
                      <span>Receitas:</span>
                      <span className="font-semibold tabular-nums">{formatCurrency(item.totalIncome)}</span>
                    </div>
                    <div className="text-[10px] text-rose-400 flex justify-between">
                      <span>Compromissos:</span>
                      <span className="font-semibold tabular-nums">{formatCurrency(obligations)}</span>
                    </div>
                    <div className="text-[10px] text-slate-300 flex justify-between pt-1 mt-1 border-t border-slate-800 font-bold">
                      <span>Sobra Prevista:</span>
                      <span className={`tabular-nums ${isDeficit ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {formatCurrency(item.finalProjectedBalance)}
                      </span>
                    </div>
                  </div>
                )}

                {/* Column bars container */}
                <div className="w-full flex items-end justify-center gap-1.5 h-full">
                  {/* Income column */}
                  <div
                    style={{ height: `${Math.max(6, (item.totalIncome / maxValue) * 100)}%` }}
                    className="w-1/3 max-w-[14px] bg-emerald-500/30 hover:bg-emerald-500/50 rounded-t transition-all"
                    title={`Receitas: ${formatCurrency(item.totalIncome)}`}
                  />
                  {/* Obligations column */}
                  <div
                    style={{ height: `${Math.max(6, (obligations / maxValue) * 100)}%` }}
                    className="w-1/3 max-w-[14px] bg-rose-500/30 hover:bg-rose-500/50 rounded-t transition-all"
                    title={`Compromissos: ${formatCurrency(obligations)}`}
                  />
                  {/* Projected Balance column */}
                  <div
                    style={{ height: `${balanceHeight}%` }}
                    className={`w-1/3 max-w-[14px] rounded-t transition-all ${
                      isDeficit
                        ? 'bg-rose-500 hover:bg-rose-400'
                        : 'bg-emerald-400 hover:bg-emerald-300'
                    }`}
                    title={`Sobra Final: ${formatCurrency(item.finalProjectedBalance)}`}
                  />
                </div>

                {/* Month label */}
                <span className="text-[11px] font-medium text-slate-400 group-hover:text-white mt-2 transition-colors">
                  {getMonthShortLabel(item.monthKey)}
                </span>
                <span
                  className={`text-[10px] font-semibold tabular-nums ${
                    isDeficit ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {formatCurrency(item.finalProjectedBalance)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 gap-4 pt-1">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40" />
              <span>Receitas esperadas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-rose-500/40" />
              <span>Gastos + Faturas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm bg-emerald-400" />
              <span>Sobra Projetada Final</span>
            </div>
          </div>

          <button
            onClick={() => setSelectedView('projections')}
            className="text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
          >
            Ver tabela detalhada mês a mês
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
