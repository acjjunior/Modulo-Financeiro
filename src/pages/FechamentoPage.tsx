import React, { useState } from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import { Lock, CheckCircle, Clock, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

export const FechamentoPage: React.FC = () => {
  const { lojas } = useNort();
  const [selectedLoja, setSelectedLoja] = useState(lojas[0]?.id || '');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fechamentos = [
    {
      id: 'f-1',
      data: '2026-05-20',
      loja_nome: 'Subway Bosque',
      total_bruto: 4890.50,
      total_liquido: 4680.20,
      dinheiro: 1120.00,
      cartoes: 3560.20,
      status: 'Gerado',
    },
    {
      id: 'f-2',
      data: '2026-05-19',
      loja_nome: 'Subway Via',
      total_bruto: 3940.00,
      total_liquido: 3790.00,
      dinheiro: 940.00,
      cartoes: 2850.00,
      status: 'Gerado',
    },
    {
      id: 'f-3',
      data: '2026-05-19',
      loja_nome: 'Burger King',
      total_bruto: 8420.00,
      total_liquido: 8120.00,
      dinheiro: 2100.00,
      cartoes: 6020.00,
      status: 'Gerado',
    },
    {
      id: 'f-4',
      data: '2026-05-20',
      loja_nome: 'KFC Pátio',
      total_bruto: 5120.00,
      total_liquido: 4940.00,
      dinheiro: 1200.00,
      cartoes: 3740.00,
      status: 'Pendente',
    },
  ];

  const handleGerar = () => {
    setStatusMsg('Fechamento gerado e contas a receber criadas com sucesso!');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Fechamento de Caixa"
        subtitle="Conferência de vendas diárias e geração automática de contas a receber"
        actions={
          <button
            onClick={handleGerar}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Gerar Contas a Receber</span>
          </button>
        }
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {statusMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Histórico de Fechamentos
            </span>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Loja</th>
                <th className="py-3 px-4 text-right">Dinheiro (Caixa)</th>
                <th className="py-3 px-4 text-right">Cartões / Pix</th>
                <th className="py-3 px-4 text-right">Total Bruto</th>
                <th className="py-3 px-4 text-right">Total Líquido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
              {fechamentos.map(f => (
                <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                  <td className="py-3 px-4">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                      f.status === 'Gerado' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300">{formatDateBR(f.data)}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{f.loja_nome}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">{formatCurrency(f.dinheiro)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">{formatCurrency(f.cartoes)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">{formatCurrency(f.total_bruto)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">{formatCurrency(f.total_liquido)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
