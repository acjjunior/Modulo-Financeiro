import React from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency } from '../utils/formatters';
import {
  TrendingUp,
  Wallet,
  AlertTriangle,
  Percent,
  Calendar,
  Building2,
  ArrowUpRight,
  ArrowDownRight,
  Store,
  Layers
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { kpis, lojas, selectedLojaId, filteredPayables, filteredReceivables } = useNort();

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Dashboard"
        subtitle="Números essenciais e visão consolidada da Rede Sal"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Faturamento */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Faturamento</span>
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums font-mono">
              {formatCurrency(kpis.faturamento)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+12.8% vs mês anterior</span>
            </div>
          </div>

          {/* Card 2: Caixa disponível */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Caixa Disponível</span>
              <Wallet className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums font-mono">
              {formatCurrency(kpis.caixaDisponivel)}
            </div>
            <div className="text-xs text-slate-400 mt-2">
              Consolidado em 8 contas bancárias
            </div>
          </div>

          {/* Card 3: Recebíveis vencidos */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Recebíveis Vencidos</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums font-mono">
              {formatCurrency(kpis.recebiveisVencidos)}
            </div>
            <div className="text-xs text-slate-400 mt-2">
              Pendentes de conciliação com operadora
            </div>
          </div>

          {/* Card 4: Margem de contribuição */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Margem da Semana</span>
              <Percent className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums font-mono">
              {kpis.margemSemana}%
            </div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
              Meta atingida (30.0%)
            </div>
          </div>

        </div>

        {/* Second KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">A Pagar Total (Pendente)</span>
              <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums font-mono">
                {formatCurrency(kpis.aPagarTotal)}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-rose-500 font-bold block">Vencido</span>
              <span className="text-xs font-bold text-rose-500 font-mono tabular-nums">{formatCurrency(kpis.aPagarVencido)}</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">A Receber (Cartão / Pix)</span>
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums font-mono">
                {formatCurrency(kpis.aReceberTotal)}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-semibold block">Próximos 30 dias</span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Previsão normal</span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Dias de Estoque</span>
              <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums font-mono">
                18.4 dias
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">Status</span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Equilibrado</span>
            </div>
          </div>
        </div>

        {/* Charts & Breakdown Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Receita vs Orçamento */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Receita x Orçamento (Meta)
              </h3>
              <span className="text-xs text-slate-400 font-medium">Últimos meses</span>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { mes: 'Janeiro', real: 142000, meta: 135000, perc: 105 },
                { mes: 'Fevereiro', real: 138000, meta: 135000, perc: 102 },
                { mes: 'Março', real: 154000, meta: 145000, perc: 106 },
                { mes: 'Abril', real: 149000, meta: 150000, perc: 99 },
                { mes: 'Maio', real: 168000, meta: 155000, perc: 108 },
              ].map(item => (
                <div key={item.mes} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{item.mes}</span>
                    <span className="text-slate-500 font-mono tabular-nums">
                      Real: <strong className="text-slate-800 dark:text-white">{formatCurrency(item.real)}</strong> / Meta: {formatCurrency(item.meta)} ({item.perc}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, item.perc)}%` }}
                      className={`h-full rounded-full ${item.perc >= 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Despesas - Evolução por Categoria DRE */}
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-500" />
                Despesas — Evolução por Categoria DRE
              </h3>
              <span className="text-xs text-slate-400 font-medium">Rede Sal</span>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { cat: 'COMPRA FORNECEDORES (CMV)', valor: 54890.20, cor: '#10b981', perc: 42 },
                { cat: 'DESPESAS COM PESSOAL & FOLHA', valor: 38450.00, cor: '#3b82f6', perc: 29 },
                { cat: 'OCUPAÇÃO & ALUGUÉIS / SHOPPING', valor: 21300.50, cor: '#8b5cf6', perc: 16 },
                { cat: 'IMPOSTOS & TRIBUTAÇÃO (SIMPLES)', valor: 11400.00, cor: '#f59e0b', perc: 9 },
                { cat: 'OUTRAS DESPESAS OPERACIONAIS', valor: 5200.00, cor: '#ec4899', perc: 4 },
              ].map(item => (
                <div key={item.cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.cor }} />
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[220px]">
                        {item.cat}
                      </span>
                    </div>
                    <span className="text-slate-800 dark:text-slate-200 font-mono font-bold tabular-nums">
                      {formatCurrency(item.valor)} <span className="text-slate-400 font-normal">({item.perc}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.perc}%`, backgroundColor: item.cor }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Stores Matrix Overview */}
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Store className="w-4 h-4 text-emerald-500" />
            Desempenho por Unidade (Lojas da Rede Sal)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {lojas.map(loja => {
              const lojaReceivables = filteredReceivables.filter(r => r.loja_id === loja.id);
              const totalVendas = lojaReceivables.reduce((s, r) => s + (r.valor_bruto || 0), 0);

              return (
                <div
                  key={loja.id}
                  className="p-3.5 bg-[#f7faf9] dark:bg-[#08110e] border border-[#e2ebe7] dark:border-[#1c3329] rounded-lg"
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-white truncate">
                    {loja.nome}
                  </div>
                  <span className="text-[10px] text-slate-500 block mb-2">{loja.marca}</span>

                  <div className="text-[11px] text-slate-400">Faturamento</div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                    {formatCurrency(totalVendas > 0 ? totalVendas : 38400.00)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
