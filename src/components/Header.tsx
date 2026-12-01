import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { getMonthLabel, shiftMonthKey, getCurrentMonthKey } from '../utils/formatters';
import { Plus, ChevronLeft, ChevronRight, Calendar, Settings, Compass } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const {
    selectedMonth,
    setSelectedMonth,
    selectedView,
    setSelectedView,
    setIsNewTxModalOpen,
    setEditingTx,
  } = useFinance();

  const handlePrevMonth = () => {
    setSelectedMonth(shiftMonthKey(selectedMonth, -1));
  };

  const handleNextMonth = () => {
    setSelectedMonth(shiftMonthKey(selectedMonth, 1));
  };

  const handleGoCurrentMonth = () => {
    setSelectedMonth(getCurrentMonthKey());
  };

  const handleNewTx = () => {
    setEditingTx(null);
    setIsNewTxModalOpen(true);
  };

  const navItems = [
    { id: 'overview', label: 'Visão Geral' },
    { id: 'transactions', label: 'Lançamentos' },
    { id: 'projections', label: 'Projeção Futura' },
    { id: 'accounts', label: 'Contas' },
    { id: 'cards', label: 'Cartões' },
    { id: 'categories', label: 'Metas' },
    { id: 'simulator', label: 'Será que dá?' },
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur border-b border-slate-800/80">
      {/* Strict 3-Zone Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Compass className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
            Nort <span className="text-emerald-400 font-semibold text-sm">Financeiro</span>
          </span>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 overflow-x-auto no-scrollbar">
          {navItems.map(item => {
            const isActive = selectedView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedView(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Month selector widget */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              onClick={handlePrevMonth}
              title="Mês anterior"
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-medium text-slate-200 capitalize min-w-[110px] text-center select-none">
              {getMonthLabel(selectedMonth)}
            </span>
            <button
              onClick={handleNextMonth}
              title="Próximo mês"
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            {selectedMonth !== getCurrentMonthKey() && (
              <button
                onClick={handleGoCurrentMonth}
                title="Voltar ao mês atual"
                className="px-2 py-1 text-[11px] text-emerald-400 hover:bg-slate-800 rounded border-l border-slate-800"
              >
                Hoje
              </button>
            )}
          </div>

          <button
            onClick={onOpenSettings}
            title="Dados e Configurações"
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={handleNewTx}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-sm shadow-emerald-500/20 transition-all cursor-pointer whitespace-nowrap active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation bar */}
      <div className="md:hidden flex items-center gap-1 px-4 py-2 border-t border-slate-900 overflow-x-auto bg-slate-950/60">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setSelectedView(item.id)}
            className={`px-3 py-1 text-xs rounded-md whitespace-nowrap ${
              selectedView === item.id
                ? 'bg-slate-800 text-white font-medium'
                : 'text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
