import React from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { Layers, CheckCircle, Sparkles } from 'lucide-react';
import initialDump from '../data/nort_live_dump.json';

export const ConciliacaoPlanoPage: React.FC = () => {
  const regras = initialDump.conciliacao_regras || [];

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Conciliação por Regras de Plano"
        subtitle="Regras automáticas para classificar lançamentos de extrato no plano de contas"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Regras Ativas de Auto-Classificação ({regras.length})
            </span>
          </div>

          <div className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329] max-h-[600px] overflow-y-auto">
            {regras.map((reg: any, i: number) => (
              <div key={reg.id || i} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-900/40">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    Padrão: <span className="font-mono text-emerald-600 dark:text-emerald-400">"{reg.padrao_texto || reg.termo || 'TARIFA'}"</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Classificar como: {reg.descricao_destino || 'Despesas Bancárias / CMV'}
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded">
                  Regra Ativa
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
