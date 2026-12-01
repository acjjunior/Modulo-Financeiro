import React from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { CreditCard, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export const OperadorasPage: React.FC = () => {
  const { operadoras, receivables } = useNort();

  const operadorasData = operadoras.map(op => {
    const recs = receivables.filter(r => (r.operadora || '').toUpperCase() === op.nome.toUpperCase());
    const totalBruto = recs.reduce((s, r) => s + (r.valor_bruto || 0), 0);
    const totalTaxas = recs.reduce((s, r) => s + (r.taxa_valor || 0), 0);
    const totalLiquido = recs.reduce((s, r) => s + (r.valor_liquido || 0), 0);
    return {
      ...op,
      transacoes: recs.length,
      totalBruto,
      totalTaxas,
      totalLiquido,
    };
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Operadoras de Cartão"
        subtitle="Conferência de transações, taxas aplicadas e liquidação de adquirentes"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {operadorasData.map(op => (
            <div
              key={op.id}
              className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white text-base">{op.nome}</span>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded">Ativa</span>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#e2ebe7] dark:border-[#1c3329] text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Transações processadas:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{op.transacoes}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Volume Bruto:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(op.totalBruto)}</span>
                </div>
                <div className="flex justify-between text-rose-500">
                  <span>Taxas Retidas:</span>
                  <span className="font-mono font-bold">-{formatCurrency(op.totalTaxas)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 dark:text-white pt-1 border-t border-[#e2ebe7] dark:border-[#1c3329]">
                  <span>Líquido a Receber:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(op.totalLiquido)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
