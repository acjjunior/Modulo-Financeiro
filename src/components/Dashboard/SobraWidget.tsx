import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getMonthLabel } from '../../utils/formatters';
import { ArrowUpRight, ArrowDownRight, CreditCard, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';

export const SobraWidget: React.FC = () => {
  const {
    consolidatedBalance,
    monthIncome,
    monthIncomeReceived,
    monthExpense,
    monthExpensePaid,
    monthCardTotal,
    sobraDoMes,
    selectedMonth,
    setSelectedView,
  } = useFinance();

  const pendingIncome = Math.max(0, monthIncome - monthIncomeReceived);
  const pendingExpense = Math.max(0, monthExpense - monthExpensePaid);

  const isPositive = sobraDoMes >= 0;
  const isTight = isPositive && sobraDoMes < monthIncome * 0.15;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
      {/* Background soft ambient highlight */}
      <div
        className={`absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl pointer-events-none opacity-20 ${
          isPositive ? 'bg-emerald-500' : 'bg-rose-500'
        }`}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-1">
            <span>O conceito Nort</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{getMonthLabel(selectedMonth)}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Saiba o que sobra no mês
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mt-1">
            Seu saldo bancário real projetado ao final do período, descontando todas as contas pendentes e faturas de cartão.
          </p>
        </div>

        {/* Big Hero Number: Sobra do Mês */}
        <div className="flex flex-col items-start lg:items-end">
          <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
            Previsão Livre Real
          </div>
          <div
            className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums ${
              isPositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {formatCurrency(sobraDoMes)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs">
            {isPositive ? (
              <span className="text-emerald-400/90 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isTight ? 'Margem estreita (cuidado com compras extras)' : 'Orçamento equilibrado e seguro'}
              </span>
            ) : (
              <span className="text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Déficit previsto: compromissos superam receitas
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Breakdown Equation Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
        {/* Item 1: Saldo Disponível Hoje */}
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-lg p-3">
          <div className="text-[11px] text-slate-400 mb-0.5">Saldo em Contas Hoje</div>
          <div className="text-base font-semibold text-slate-100 tabular-nums">
            {formatCurrency(consolidatedBalance)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Disponível em bancos</div>
        </div>

        {/* Item 2: (+) A Receber */}
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-lg p-3">
          <div className="text-[11px] text-emerald-400/90 flex items-center gap-1 mb-0.5">
            <ArrowUpRight className="w-3 h-3" />
            <span>(+) A Receber no Mês</span>
          </div>
          <div className="text-base font-semibold text-emerald-300 tabular-nums">
            {formatCurrency(pendingIncome)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Recebido: {formatCurrency(monthIncomeReceived)}
          </div>
        </div>

        {/* Item 3: (-) Contas Fixas Pendentes */}
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-lg p-3">
          <div className="text-[11px] text-amber-400/90 flex items-center gap-1 mb-0.5">
            <ArrowDownRight className="w-3 h-3" />
            <span>(-) A Pagar (Contas)</span>
          </div>
          <div className="text-base font-semibold text-amber-300 tabular-nums">
            {formatCurrency(pendingExpense)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Já pago: {formatCurrency(monthExpensePaid)}
          </div>
        </div>

        {/* Item 4: (-) Faturas Cartão */}
        <div className="bg-slate-950/60 border border-slate-800/60 rounded-lg p-3">
          <div className="text-[11px] text-rose-400/90 flex items-center gap-1 mb-0.5">
            <CreditCard className="w-3 h-3" />
            <span>(-) Faturas de Cartão</span>
          </div>
          <div className="text-base font-semibold text-rose-300 tabular-nums">
            {formatCurrency(monthCardTotal)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Parcelas e compras</div>
        </div>
      </div>

      {/* Simulator Callout */}
      <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950/40 border border-slate-800/40 rounded-lg px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Quer fazer uma compra parcelada ou nova assinatura?</span>
        </div>
        <button
          onClick={() => setSelectedView('simulator')}
          className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-2 transition-colors cursor-pointer"
        >
          Simular no "Será que dá?" &rarr;
        </button>
      </div>
    </div>
  );
};
