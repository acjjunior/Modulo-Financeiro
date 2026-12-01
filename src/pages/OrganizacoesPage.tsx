import React from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { Building, CheckCircle2, ShieldCheck } from 'lucide-react';

export const OrganizacoesPage: React.FC = () => {
  const { user } = useNort();

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Organizações"
        subtitle="Gerenciamento da empresa, plano de franquias e CNPJs vinculados"
      />

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#e2ebe7] dark:border-[#1c3329] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Building className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Rede Sal</h2>
                <span className="text-xs text-slate-400 font-mono">ID: ac081d37-6ebb-4914-886f-d79e881aa1e5</span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Organização Ativa
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <span className="text-slate-400 block mb-0.5">Responsável / Administrador</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{user?.nome || 'Antonio'} ({user?.email})</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Unidades Operacionais</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">5 Lojas (Subway, Burger King, KFC)</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Banco de Dados</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">Supabase Cloud (PostgreSQL)</span>
            </div>
            <div>
              <span className="text-slate-400 block mb-0.5">Plano</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Enterprise Multiloja</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
