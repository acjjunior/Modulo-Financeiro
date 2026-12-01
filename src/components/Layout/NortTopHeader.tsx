import React from 'react';
import { useNort } from '../../context/NortContext';
import { Store, ShieldCheck, Calendar, Filter } from 'lucide-react';

interface NortTopHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const NortTopHeader: React.FC<NortTopHeaderProps> = ({ title, subtitle, actions }) => {
  const { selectedLojaId, lojas } = useNort();

  const currentLojaName = selectedLojaId === 'all'
    ? 'Todas as lojas (5)'
    : lojas.find(l => l.id === selectedLojaId)?.nome || 'Loja selecionada';

  return (
    <header className="h-16 bg-white dark:bg-[#0f1f1a] border-b border-[#e2ebe7] dark:border-[#1c3329] px-6 flex items-center justify-between gap-4 shrink-0">
      
      {/* Title & Context */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-base font-bold text-slate-900 dark:text-white">
            {title}
          </h1>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/60">
            <Store className="w-3 h-3" />
            {currentLojaName}
          </span>
        </div>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {actions}
      </div>

    </header>
  );
};
