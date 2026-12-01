import React, { useState } from 'react';
import { useNort, ExtratoItem } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import {
  GitCompare,
  CheckCircle,
  AlertCircle,
  Link,
  Search,
  Sparkles,
  ArrowRight,
  Layers,
  Building2,
  Check
} from 'lucide-react';

export const ConciliacaoPage: React.FC = () => {
  const {
    filteredExtratos,
    payables,
    receivables,
    bankAccounts,
    conciliarExtrato,
    desconciliarExtrato,
  } = useNort();

  const [selectedExtrato, setSelectedExtrato] = useState<ExtratoItem | null>(null);
  const [selectedTab, setSelectedTab] = useState<'pendentes' | 'conciliados'>('pendentes');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Extratos filtered by tab
  const items = filteredExtratos.filter(e => {
    if (selectedTab === 'pendentes') return e.status !== 'conciliado';
    return e.status === 'conciliado';
  });

  // Find smart match candidates for selected extrato
  const matchingCandidates = React.useMemo(() => {
    if (!selectedExtrato) return [];

    if (selectedExtrato.tipo === 'debito') {
      // Look for payables with same or similar value
      return payables
        .filter(p => !p.pago || Math.abs(p.valor - selectedExtrato.valor) < 5)
        .map(p => ({
          tipo: 'payable' as const,
          id: p.id,
          descricao: p.descricao,
          data: p.data_vencimento,
          valor: p.valor,
          fornecedor: p.fornecedor,
          score: p.valor === selectedExtrato.valor ? 100 : 70,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
    } else {
      // Look for receivables with same value
      return receivables
        .filter(r => Math.abs(r.valor_liquido - selectedExtrato.valor) < 5 || !r.recebido)
        .map(r => ({
          tipo: 'receivable' as const,
          id: r.id,
          descricao: `Recebível ${r.tipo} · ${r.operadora || ''}`,
          data: r.data_recebimento_prevista,
          valor: r.valor_liquido,
          fornecedor: r.bandeira,
          score: r.valor_liquido === selectedExtrato.valor ? 100 : 70,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
    }
  }, [selectedExtrato, payables, receivables]);

  const handleConciliar = (candidate: any) => {
    if (!selectedExtrato) return;
    conciliarExtrato(selectedExtrato.id, candidate.tipo, candidate.id);
    setSuccessToast(`Lançamento "${selectedExtrato.descricao}" conciliado com sucesso!`);
    setSelectedExtrato(null);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Conciliação Bancária"
        subtitle="Cruze lançamentos do extrato com contas a pagar e receber da Rede Sal"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        
        {successToast && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2 font-semibold">
            <Check className="w-4 h-4" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-[#e2ebe7] dark:border-[#1c3329] pb-3">
          <button
            onClick={() => setSelectedTab('pendentes')}
            className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
              selectedTab === 'pendentes'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            Pendentes de Conciliação ({filteredExtratos.filter(e => e.status !== 'conciliado').length})
          </button>

          <button
            onClick={() => setSelectedTab('conciliados')}
            className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
              selectedTab === 'conciliados'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            Lançamentos Já Conciliados ({filteredExtratos.filter(e => e.status === 'conciliado').length})
          </button>
        </div>

        {/* Two Columns Grid: Extrato Items on Left, Matching Suggestions on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Statement Items (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Lançamentos do Banco ({items.length})
              </span>
              <span className="text-[11px] text-slate-400">Clique para conciliar</span>
            </div>

            <div className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329] max-h-[600px] overflow-y-auto">
              {items.slice(0, 50).map(ext => {
                const isSelected = selectedExtrato?.id === ext.id;
                const isCredito = ext.tipo === 'credito';
                const bank = bankAccounts.find(b => b.id === ext.bank_account_id);

                return (
                  <div
                    key={ext.id}
                    onClick={() => setSelectedExtrato(ext)}
                    className={`p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-l-4 border-emerald-500'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[280px]">
                        {ext.descricao}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-mono">{formatDateBR(ext.data)}</span>
                        <span>·</span>
                        <span className="truncate max-w-[140px]">{bank?.nome || 'Santander / Sicoob'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-xs font-bold font-mono tabular-nums ${isCredito ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {isCredito ? '+' : '-'} {formatCurrency(ext.valor)}
                      </div>
                      {ext.status === 'conciliado' ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            desconciliarExtrato(ext.id);
                          }}
                          className="text-[10px] text-slate-400 hover:text-rose-500 underline cursor-pointer"
                        >
                          Desconciliar
                        </button>
                      ) : (
                        <span className="text-[10px] text-amber-500 font-semibold">Pendente</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Matching Candidate Box (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Sugestões Inteligentes de Conciliação</span>
            </div>

            {selectedExtrato ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
                  <span className="text-[10px] text-slate-400 block">Lançamento selecionado:</span>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedExtrato.descricao}</div>
                  <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {formatCurrency(selectedExtrato.valor)} ({selectedExtrato.tipo})
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Correspondências Encontradas no Sistema:
                  </span>

                  {matchingCandidates.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Nenhuma conta com valor correspondente encontrada. Você pode criar um lançamento ou vincular manualmente.
                    </div>
                  ) : (
                    matchingCandidates.map(cand => (
                      <div
                        key={cand.id}
                        className="p-3 bg-[#f7faf9] dark:bg-[#0b1814] border border-[#e2ebe7] dark:border-[#1c3329] rounded-lg hover:border-emerald-500 transition-colors flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            {cand.score === 100 && (
                              <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded">
                                100% VALOR EXATO
                              </span>
                            )}
                            <span className="text-xs font-bold text-slate-800 dark:text-white truncate max-w-[160px]">
                              {cand.descricao}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            Venc: {formatDateBR(cand.data)} · {formatCurrency(cand.valor)}
                          </div>
                        </div>

                        <button
                          onClick={() => handleConciliar(cand)}
                          className="px-2.5 py-1 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer transition-colors shrink-0"
                        >
                          Aceitar
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs text-slate-400 space-y-2">
                <GitCompare className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p>Selecione um lançamento do extrato bancário à esquerda para visualizar as sugestões automáticas de conciliação.</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
