import React, { useState, useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, getMonthShortLabel, shiftMonthKey } from '../../utils/formatters';
import { Sparkles, CheckCircle, AlertTriangle, XCircle, ArrowRight, PlusCircle, CreditCard, Wallet } from 'lucide-react';

export const SeraQueDaTab: React.FC = () => {
  const {
    cards,
    accounts,
    categories,
    selectedMonth,
    getMultiMonthProjections,
    addTransaction,
    setSelectedView,
  } = useFinance();

  // Simulation form inputs
  const [description, setDescription] = useState('Novo Smartphone 5G');
  const [totalAmount, setTotalAmount] = useState(2400);
  const [installments, setInstallments] = useState(6);
  const [paymentType, setPaymentType] = useState<'card' | 'account'>('card');
  const [cardId, setCardId] = useState(cards[0]?.id || '');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [startMonth, setStartMonth] = useState(selectedMonth);
  const [categoryId, setCategoryId] = useState('cat-compras');
  const [wasAdded, setWasAdded] = useState(false);

  // Compute installment value
  const installmentValue = installments > 0 ? Number((totalAmount / installments).toFixed(2)) : totalAmount;

  // Baseline projections without this purchase (12 months)
  const baselineProjections = useMemo(() => getMultiMonthProjections(12), [getMultiMonthProjections]);

  // Projected impact with this purchase
  const simulatedImpact = useMemo(() => {
    let minBalanceWithPurchase = Infinity;
    let minMonthKey = '';
    let hasNegativeMonth = false;
    let firstDeficitMonth = '';
    let deficitAmount = 0;

    const monthsWithPurchase = baselineProjections.map((p, index) => {
      // Check if this month is within the installment range
      // Calculate month offset from startMonth
      let extraObligation = 0;
      
      for (let i = 0; i < installments; i++) {
        const targetM = shiftMonthKey(startMonth, i);
        if (targetM === p.monthKey) {
          extraObligation = installmentValue;
          break;
        }
      }

      // Cumulative reduction on balance
      // If paymentType is card or cash, it reduces the final balance from that month forward
      // To simulate rolling impact:
      const priorInstallmentsCount = baselineProjections
        .slice(0, index + 1)
        .filter(prevP => {
          for (let i = 0; i < installments; i++) {
            if (shiftMonthKey(startMonth, i) === prevP.monthKey) return true;
          }
          return false;
        }).length;

      const cumulativeDeduction = priorInstallmentsCount * installmentValue;
      const simulatedBalance = p.finalProjectedBalance - cumulativeDeduction;

      if (simulatedBalance < minBalanceWithPurchase) {
        minBalanceWithPurchase = simulatedBalance;
        minMonthKey = p.monthKey;
      }

      if (simulatedBalance < 0 && !hasNegativeMonth) {
        hasNegativeMonth = true;
        firstDeficitMonth = p.monthKey;
        deficitAmount = Math.abs(simulatedBalance);
      }

      return {
        ...p,
        extraObligation,
        simulatedBalance,
        difference: -cumulativeDeduction,
      };
    });

    // Verdict Logic
    let status: 'safe' | 'caution' | 'danger' = 'safe';
    let message = '';

    if (hasNegativeMonth) {
      status = 'danger';
      message = `Atenção: essa compra deixará seu fluxo no vermelho em ${getMonthShortLabel(firstDeficitMonth)} (${formatCurrency(-deficitAmount)}).`;
    } else if (minBalanceWithPurchase < 1000) {
      status = 'caution';
      message = `Dá para comprar, mas sua reserva mínima cairá para ${formatCurrency(minBalanceWithPurchase)} em ${getMonthShortLabel(minMonthKey)}.`;
    } else {
      status = 'safe';
      message = `Pode comprar com tranquilidade! Seu fluxo absorve as parcelas mantendo saldo mínimo seguro de ${formatCurrency(minBalanceWithPurchase)}.`;
    }

    return {
      months: monthsWithPurchase,
      minBalanceWithPurchase,
      status,
      message,
    };
  }, [baselineProjections, totalAmount, installments, installmentValue, startMonth]);

  // Apply to actual transactions
  const handleApplyToBudget = () => {
    const [year, month] = startMonth.split('-').map(Number);
    const dateStr = `${year}-${String(month).padStart(2, '0')}-10`;

    addTransaction(
      {
        description,
        amount: totalAmount,
        type: 'expense',
        categoryId,
        creditCardId: paymentType === 'card' ? cardId : undefined,
        accountId: paymentType === 'account' ? accountId : undefined,
        date: dateStr,
        status: 'pending',
      },
      installments
    );

    setWasAdded(true);
    setTimeout(() => {
      setSelectedView('projections');
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Simulador Inteligente Nort</span>
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          "Será que dá?"
        </h2>
        <p className="text-sm text-slate-400 max-w-2xl mt-1">
          Antes de passar o cartão ou fechar uma compra, simule o impacto real de cada parcela no seu caixa dos próximos 12 meses.
        </p>
      </div>

      {/* Main Grid: Form on Left, Instant Verdict & Projection on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Input Form (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            Dados da Nova Compra
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              O que você quer comprar?
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              placeholder="Ex: Celular novo, Viagem, Curso..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Valor Total (R$)
              </label>
              <input
                type="number"
                min="10"
                step="10"
                value={totalAmount}
                onChange={e => setTotalAmount(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono tabular-nums focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Parcelas
              </label>
              <select
                value={installments}
                onChange={e => setInstallments(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value={1}>1x (À vista)</option>
                {[2, 3, 4, 5, 6, 8, 10, 12, 18, 24].map(n => (
                  <option key={n} value={n}>
                    {n}x de {formatCurrency(totalAmount / n)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Forma de Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentType('card')}
                className={`flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  paymentType === 'card'
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-300'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-rose-400" />
                <span>Cartão de Crédito</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('account')}
                className={`flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  paymentType === 'account'
                    ? 'bg-slate-800 text-white border-slate-700'
                    : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-300'
                }`}
              >
                <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                <span>Conta Bancária / Pix</span>
              </button>
            </div>
          </div>

          {/* Card or Account Selector */}
          {paymentType === 'card' ? (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Qual cartão?
              </label>
              <select
                value={cardId}
                onChange={e => setCardId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                {cards.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Limite disp: {formatCurrency(c.limit)})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Qual conta debitar?
              </label>
              <select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} (Saldo: {formatCurrency(a.balance)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Category */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Categoria
            </label>
            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            >
              {categories.filter(c => c.type === 'expense').map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Month to start */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Mês da 1ª Parcela
            </label>
            <select
              value={startMonth}
              onChange={e => setStartMonth(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500 capitalize"
            >
              {baselineProjections.slice(0, 6).map(p => (
                <option key={p.monthKey} value={p.monthKey}>
                  {getMonthShortLabel(p.monthKey)}
                </option>
              ))}
            </select>
          </div>

          {/* Action button */}
          <button
            onClick={handleApplyToBudget}
            disabled={wasAdded}
            className={`w-full py-2.5 px-4 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              wasAdded
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-sm shadow-emerald-500/20 active:scale-[0.98]'
            }`}
          >
            {wasAdded ? (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Adicionado ao Planejamento!</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Salvar e Lançar no Planejamento</span>
              </>
            )}
          </button>
        </div>

        {/* Right: Instant Verdict and Projected Comparison (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Verdict Box */}
          <div
            className={`border rounded-xl p-5 transition-all ${
              simulatedImpact.status === 'safe'
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                : simulatedImpact.status === 'caution'
                ? 'bg-amber-950/20 border-amber-500/30 text-amber-200'
                : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {simulatedImpact.status === 'safe' && (
                  <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
                )}
                {simulatedImpact.status === 'caution' && (
                  <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
                )}
                {simulatedImpact.status === 'danger' && (
                  <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
                )}
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider font-bold mb-0.5">
                  Veredito Nort
                </div>
                <h4 className="text-lg font-bold text-white">
                  {simulatedImpact.status === 'safe' && 'Dá para comprar com tranquilidade!'}
                  {simulatedImpact.status === 'caution' && 'Dá para comprar, mas aperte o cinto!'}
                  {simulatedImpact.status === 'danger' && 'Não recomendado: risco de saldo negativo!'}
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  {simulatedImpact.message}
                </p>
                <div className="mt-3 text-xs flex flex-wrap gap-4 pt-3 border-t border-slate-800/60 font-mono tabular-nums">
                  <div>
                    <span className="text-slate-400">Parcela mensal: </span>
                    <span className="font-bold text-white">{formatCurrency(installmentValue)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Total comprometido: </span>
                    <span className="font-bold text-white">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Month by Month Simulation Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Comportamento do Caixa Mês a Mês
            </h4>

            <div className="space-y-2">
              {simulatedImpact.months.slice(0, 6).map((item) => {
                const isUnder = item.simulatedBalance < 0;
                return (
                  <div
                    key={item.monthKey}
                    className="flex items-center justify-between p-2.5 bg-slate-950/60 border border-slate-800/80 rounded-lg text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-300 w-16">
                        {getMonthShortLabel(item.monthKey)}
                      </span>
                      {item.extraObligation > 0 ? (
                        <span className="text-[11px] text-rose-400/90 font-medium">
                          Parcela {formatCurrency(item.extraObligation)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Sem parcela</span>
                      )}
                    </div>

                    <div className="text-right flex items-center gap-4">
                      <div className="hidden sm:block text-[11px] text-slate-500">
                        Antes: <span className="tabular-nums">{formatCurrency(item.finalProjectedBalance)}</span>
                      </div>
                      <div className="tabular-nums">
                        <span className="text-[11px] text-slate-400 mr-1.5">Sobra projetada:</span>
                        <span
                          className={`font-bold ${
                            isUnder ? 'text-rose-400 font-extrabold' : 'text-emerald-400'
                          }`}
                        >
                          {formatCurrency(item.simulatedBalance)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
