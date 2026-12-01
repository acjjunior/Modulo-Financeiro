import React, { useState } from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency } from '../utils/formatters';
import { BarChart3, Printer, Download, Filter, Calendar } from 'lucide-react';

export const RelatoriosPage: React.FC = () => {
  const { kpis, lojas, selectedLojaId } = useNort();
  const [periodo, setPeriodo] = useState('2026-05');

  const dre = [
    { label: '(+) RECEITA BRUTA DE VENDAS', valor: kpis.faturamento, isHeader: true, isTotal: false },
    { label: '(-) Deduções, Cancelamentos e Taxas de Cartão', valor: -14800.00, isHeader: false, isTotal: false },
    { label: '(=) RECEITA OPERACIONAL LÍQUIDA', valor: kpis.faturamento - 14800.00, isHeader: true, isTotal: true },
    { label: '(-) Custo das Mercadorias Vendidas (CMV)', valor: -54890.20, isHeader: false, isTotal: false },
    { label: '(=) MARGEM DE CONTRIBUIÇÃO BRUTA', valor: kpis.faturamento - 14800.00 - 54890.20, isHeader: true, isTotal: true },
    { label: '(-) Despesas com Pessoal & Folha de Pagamento', valor: -38450.00, isHeader: false, isTotal: false },
    { label: '(-) Despesas de Ocupação & Aluguel', valor: -21300.50, isHeader: false, isTotal: false },
    { label: '(-) Outras Despesas Administrativas & Gerais', valor: -8200.00, isHeader: false, isTotal: false },
    { label: '(=) RESULTADO OPERACIONAL (EBITDA)', valor: (kpis.faturamento - 14800.00 - 54890.20) - 38450.00 - 21300.50 - 8200.00, isHeader: true, isTotal: true },
  ];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Relatórios Financeiros & DRE"
        subtitle="Demonstrativo de Resultado do Exercício e relatórios gerenciais da Rede Sal"
        actions={
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-lg shadow-sm hover:bg-slate-50 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </button>
        }
      />

      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="border-b border-[#e2ebe7] dark:border-[#1c3329] pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                DRE Gerencial Consolidada — Rede Sal
              </h2>
              <span className="text-xs text-slate-400">Competência: Maio / 2026</span>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded">
              Auditoria Finalizada
            </span>
          </div>

          <div className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329] text-xs">
            {dre.map((item, idx) => (
              <div
                key={idx}
                className={`py-3 flex items-center justify-between ${
                  item.isTotal
                    ? 'font-extrabold bg-[#f7faf9] dark:bg-[#08110e] px-3 rounded-lg my-1'
                    : item.isHeader
                    ? 'font-bold text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 pl-4'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    item.valor < 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {formatCurrency(item.valor)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
