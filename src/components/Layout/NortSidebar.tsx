import React from 'react';
import { useNort } from '../../context/NortContext';
import {
  LayoutDashboard,
  ShoppingCart,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  GitCompare,
  Layers,
  Lock,
  ArrowLeftRight,
  CreditCard,
  Target,
  Building,
  Settings,
  BarChart3,
  LogOut,
  RefreshCw,
  Store,
  ChevronDown
} from 'lucide-react';

export const NortSidebar: React.FC = () => {
  const {
    currentRoute,
    setCurrentRoute,
    lojas,
    selectedLojaId,
    setSelectedLojaId,
    user,
    logout,
    syncWithSupabase,
    isSyncing,
  } = useNort();

  const navSections = [
    {
      title: 'PRINCIPAL',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'vendas', label: 'Vendas', icon: ShoppingCart },
        { id: 'receber', label: 'Contas a Receber', icon: ArrowDownLeft },
        { id: 'pagar', label: 'Contas a Pagar', icon: ArrowUpRight },
      ],
    },
    {
      title: 'CONCILIAÇÃO & BANCOS',
      items: [
        { id: 'extrato', label: 'Extrato Bancário', icon: FileText },
        { id: 'conciliacao', label: 'Conciliação', icon: GitCompare },
        { id: 'conciliacao-plano', label: 'Conciliação por Plano', icon: Layers },
        { id: 'fechamento', label: 'Fechamento', icon: Lock },
        { id: 'movimentacoes', label: 'Movimentações', icon: ArrowLeftRight },
      ],
    },
    {
      title: 'GESTÃO & CONTROLE',
      items: [
        { id: 'operadoras', label: 'Operadoras', icon: CreditCard },
        { id: 'orcamento', label: 'Orçamento', icon: Target },
        { id: 'organizacoes', label: 'Organizações', icon: Building },
        { id: 'cadastros', label: 'Cadastros', icon: Settings },
        { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-[#0f1f1a] border-r border-[#e2ebe7] dark:border-[#1c3329] flex flex-col shrink-0 select-none">
      
      {/* Brand Header */}
      <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/nort-financeiro-logo.png"
            alt="Nort"
            className="h-7 w-auto object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="leading-none">
            <span className="font-extrabold text-sm tracking-tight text-[#0f1f1a] dark:text-white block">
              NORT
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-wider uppercase">
              Financeiro
            </span>
          </div>
        </div>

        <button
          onClick={syncWithSupabase}
          title="Sincronizar com Supabase ao vivo"
          className="p-1.5 text-slate-400 hover:text-emerald-500 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-emerald-500' : ''}`} />
        </button>
      </div>

      {/* Organization and Store Selector */}
      <div className="p-3 border-b border-[#e2ebe7] dark:border-[#1c3329] bg-[#f7faf9] dark:bg-[#0b1814]">
        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1 flex items-center justify-between">
          <span>ORGANIZAÇÃO</span>
          <span className="text-emerald-600 dark:text-emerald-400">Ativa</span>
        </div>
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-2">
          Rede Sal
        </div>

        {/* Store Dropdown */}
        <div className="relative">
          <select
            value={selectedLojaId}
            onChange={(e) => setSelectedLojaId(e.target.value)}
            className="w-full bg-white dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 appearance-none focus:outline-none focus:border-emerald-500 cursor-pointer pr-7"
          >
            <option value="all">Todas as Lojas (5)</option>
            {lojas.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome} ({l.marca})
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        {navSections.map((sec) => (
          <div key={sec.title} className="space-y-1">
            <div className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 px-2 py-1 uppercase">
              {sec.title}
            </div>
            {sec.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentRoute(item.id)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-[#e2ebe7] dark:border-[#1c3329] bg-[#f7faf9] dark:bg-[#0b1814] flex items-center justify-between">
        <div className="flex items-center gap-2 truncate mr-2">
          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
            {user?.nome?.charAt(0) || 'A'}
          </div>
          <div className="truncate">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
              {user?.nome || 'Antonio'}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {user?.email || 'acj_junior@hotmail.com'}
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          title="Sair do sistema"
          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>

    </aside>
  );
};
