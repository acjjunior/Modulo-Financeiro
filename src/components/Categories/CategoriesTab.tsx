import React, { useState } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Category } from '../../types';
import { formatCurrency, getMonthLabel } from '../../utils/formatters';
import { PieChart, Plus, Edit2, AlertCircle, CheckCircle, Target } from 'lucide-react';

export const CategoriesTab: React.FC = () => {
  const {
    categories,
    monthTransactions,
    selectedMonth,
    updateCategoryBudget,
  } = useFinance();

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [tempBudget, setTempBudget] = useState<number>(0);

  // Calculate stats for expense categories
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const categoriesWithSpending = expenseCategories.map(cat => {
    const spent = monthTransactions
      .filter(t => t.categoryId === cat.id && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const budget = cat.monthlyBudget || 0;
    const remaining = Math.max(0, budget - spent);
    const percentage = budget > 0 ? (spent / budget) * 100 : 0;
    const isOver = budget > 0 && spent > budget;

    return {
      ...cat,
      spent,
      budget,
      remaining,
      percentage,
      isOver,
    };
  });

  const totalBudget = expenseCategories.reduce((sum, c) => sum + (c.monthlyBudget || 0), 0);
  const totalSpent = categoriesWithSpending.reduce((sum, c) => sum + c.spent, 0);

  const startEditBudget = (cat: Category) => {
    setEditingCategoryId(cat.id);
    setTempBudget(cat.monthlyBudget || 0);
  };

  const saveBudget = (catId: string) => {
    updateCategoryBudget(catId, tempBudget);
    setEditingCategoryId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
            <Target className="w-4 h-4" />
            <span>Metas e Limites</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Orçamentos por Categoria
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Estipule tetos mensais para cada área e monitore seus gastos em tempo real em {getMonthLabel(selectedMonth)}.
          </p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Orçamento Mensal Total
            </div>
            <div className="text-2xl font-extrabold text-white tabular-nums font-mono">
              {formatCurrency(totalBudget)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Consumido: <span className="text-amber-400 font-semibold">{formatCurrency(totalSpent)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categoriesWithSpending.map(cat => (
          <div
            key={cat.id}
            className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-3 hover:border-slate-700 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <div>
                  <h3 className="text-sm font-bold text-white">{cat.name}</h3>
                  <span className="text-[11px] text-slate-400">
                    {cat.isOver ? (
                      <span className="text-rose-400 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        Estourado em {formatCurrency(cat.spent - cat.budget)}
                      </span>
                    ) : cat.budget > 0 ? (
                      <span>Resta {formatCurrency(cat.remaining)} para gastar</span>
                    ) : (
                      <span>Sem teto definido</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Edit Budget Button or Inline Edit */}
              {editingCategoryId === cat.id ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="50"
                    value={tempBudget}
                    onChange={e => setTempBudget(parseFloat(e.target.value) || 0)}
                    className="w-24 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono"
                    autoFocus
                  />
                  <button
                    onClick={() => saveBudget(cat.id)}
                    className="px-2 py-1 text-xs font-semibold bg-emerald-400 text-slate-950 rounded cursor-pointer"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startEditBudget(cat)}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 p-1 hover:bg-slate-800 rounded transition-colors cursor-pointer"
                  title="Ajustar teto mensal"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{cat.budget > 0 ? formatCurrency(cat.budget) : 'Definir teto'}</span>
                </button>
              )}
            </div>

            {/* Visual Budget Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums">
                <span>Gasto: {formatCurrency(cat.spent)}</span>
                <span>Teto: {formatCurrency(cat.budget)}</span>
              </div>

              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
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
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
