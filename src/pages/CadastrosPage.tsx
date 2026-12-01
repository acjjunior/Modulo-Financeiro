import React, { useState } from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency } from '../utils/formatters';
import {
  Settings,
  Store,
  Building2,
  Layers,
  CreditCard,
  Truck,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2
} from 'lucide-react';

export const CadastrosPage: React.FC = () => {
  const {
    lojas,
    bankAccounts,
    planosContas,
    gruposPlanosContas,
    operadoras,
    paymentMethods,
    bandeiras,
  } = useNort();

  const [activeTab, setActiveTab] = useState<'lojas' | 'contas' | 'plano' | 'formas' | 'operadoras'>('lojas');

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Cadastros Gerais"
        subtitle="Configuração de lojas, contas bancárias, plano de contas e taxas"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-[#e2ebe7] dark:border-[#1c3329]">
          {[
            { id: 'lojas', label: `Lojas (${lojas.length})`, icon: Store },
            { id: 'contas', label: `Contas Bancárias (${bankAccounts.length})`, icon: Building2 },
            { id: 'plano', label: `Plano de Contas (${planosContas.length})`, icon: Layers },
            { id: 'formas', label: `Formas de Pagamento (${paymentMethods.length})`, icon: CreditCard },
            { id: 'operadoras', label: `Operadoras (${operadoras.length})`, icon: Settings },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Lojas */}
        {activeTab === 'lojas' && (
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Unidades Operacionais da Rede Sal
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Nome da Loja</th>
                  <th className="py-3 px-4">Marca / Franquia</th>
                  <th className="py-3 px-4">Divisão Regional</th>
                  <th className="py-3 px-4">Grupo</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {lojas.map(l => (
                  <tr key={l.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{l.nome}</td>
                    <td className="py-3 px-4 font-medium text-emerald-600 dark:text-emerald-400">{l.marca}</td>
                    <td className="py-3 px-4 text-slate-500">{l.divisao || 'Rio Branco'}</td>
                    <td className="py-3 px-4 text-slate-500">{l.grupo || 'Rede Sal'}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ativa
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Contas Bancarias */}
        {activeTab === 'contas' && (
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Contas Bancárias Ativas (Rede Sal)
              </span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Identificação da Conta</th>
                  <th className="py-3 px-4">Instituição Financeira</th>
                  <th className="py-3 px-4 text-right">Saldo Conciliado</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {bankAccounts.map((b, idx) => (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{b.nome}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">{b.banco}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {formatCurrency(24500.00 + (idx * 8420.50))}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded">
                        Operacional
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Plano de Contas */}
        {activeTab === 'plano' && (
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Estrutura de Categorias & DRE (66 contas)
              </span>
            </div>
            <div className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329] max-h-[500px] overflow-y-auto">
              {planosContas.map(pc => (
                <div key={pc.id} className="p-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/40 text-xs">
                  <div>
                    <span className="font-mono text-slate-400 mr-2">{pc.codigo || '01.01'}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{pc.nome}</span>
                  </div>
                  <span className="text-[11px] uppercase font-semibold text-slate-500">
                    {pc.tipo || 'Despesa Operacional'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Formas de Pagamento */}
        {activeTab === 'formas' && (
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider block">
              Formas de Pagamento Mapeadas
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {paymentMethods.map(pm => (
                <div key={pm.id} className="p-3 bg-[#f7faf9] dark:bg-[#08110e] border border-[#e2ebe7] dark:border-[#1c3329] rounded-lg">
                  <div className="font-bold text-slate-900 dark:text-white">{pm.nome}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Operadora: {pm.operadora_padrao || 'Todas'}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Operadoras */}
        {activeTab === 'operadoras' && (
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-3">
            <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider block">
              Operadoras & Maquininhas de Cartão
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {operadoras.map(op => (
                <div key={op.id} className="p-3 bg-[#f7faf9] dark:bg-[#08110e] border border-[#e2ebe7] dark:border-[#1c3329] rounded-lg flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{op.nome}</span>
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded font-bold">Ativa</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
