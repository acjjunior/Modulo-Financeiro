import React from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { Target, CheckCircle } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export const OrcamentoPage: React.FC = () => {
  const { gruposPlanosContas, kpis } = useNort();

  const orcamentos = [
    { grupo: 'RECEITA OPERACIONAL', orcado: 155000, realizado: kpis.faturamento, tipo: 'receita' },
    { grupo: 'CUSTO DAS MERCADORIAS (CMV)', orcado: 52000, realizado: 54890.20, tipo: 'despesa' },
    { grupo: 'DESPESAS COM PESSOAL', orcado: 40000, realizado: 38450.00, tipo: 'despesa' },
    { grupo: 'OCUPAÇÃO & SHOPPING', orcado: 22000, realizado: 21300.50, tipo: 'despesa' },
    { grupo: 'IMPOSTOS & TRIBUTOS', orcado: 12000, realizado: 11400.00, tipo: 'despesa' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Orçamento e Metas"
        subtitle="Comparativo entre planejado e realizado por grupo do plano de contas"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Grupo de Contas</th>
                <th className="py-3 px-4 text-right">Meta Orçada</th>
                <th className="py-3 px-4 text-right">Realizado</th>
                <th className="py-3 px-4 text-right">Desvio</th>
                <th className="py-3 px-4 text-center">Atingimento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
              {orcamentos.map((o, idx) => {
                const perc = Math.round((o.realizado / o.orcado) * 100);
                const desvio = o.realizado - o.orcado;
                return (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{o.grupo}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">{formatCurrency(o.orcado)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">{formatCurrency(o.realizado)}</td>
                    <td className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${desvio > 0 && o.tipo === 'despesa' ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {desvio > 0 ? '+' : ''}{formatCurrency(desvio)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        (o.tipo === 'receita' && perc >= 100) || (o.tipo === 'despesa' && perc <= 100)
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}>
                        {perc}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
