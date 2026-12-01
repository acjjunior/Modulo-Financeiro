import React, { useState } from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import { ArrowLeftRight, Search, CheckCircle, Clock } from 'lucide-react';

export const MovimentacoesPage: React.FC = () => {
  const { filteredPayables, filteredReceivables, lojas } = useNort();
  const [search, setSearch] = useState('');

  // Unify payables and receivables into a consolidated ledger
  const movements = [
    ...filteredReceivables.map(r => ({
      id: r.id,
      tipo: 'recebimento' as const,
      data: r.data_recebimento_prevista,
      descricao: `Recebimento ${r.tipo} · ${r.operadora || ''}`,
      loja_id: r.loja_id,
      valor: r.valor_liquido,
      status: r.recebido ? 'Recebido' : 'Pendente',
    })),
    ...filteredPayables.map(p => ({
      id: p.id,
      tipo: 'pagamento' as const,
      data: p.data_vencimento,
      descricao: p.descricao,
      loja_id: p.loja_id,
      valor: p.valor,
      status: p.pago ? 'Pago' : 'Pendente',
    })),
  ].filter(m => {
    if (search && !m.descricao.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => b.data.localeCompare(a.data));

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Extrato de Movimentações"
        subtitle="Visão consolidada de entradas e saídas financeiras da Rede Sal"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#e2ebe7] dark:border-[#1c3329]">
            <input
              type="text"
              placeholder="Pesquisar movimentações..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full sm:w-80 bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs"
            />
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Loja</th>
                <th className="py-3 px-4">Descrição</th>
                <th className="py-3 px-4 text-center">Tipo</th>
                <th className="py-3 px-4 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
              {movements.slice(0, 100).map(m => {
                const loja = lojas.find(l => l.id === m.loja_id);
                const isInc = m.tipo === 'recebimento';
                return (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        m.status === 'Pago' || m.status === 'Recebido'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-amber-50 text-amber-600'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">{formatDateBR(m.data)}</td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-white">{loja?.nome || '—'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white truncate max-w-[280px]">{m.descricao}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${isInc ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {m.tipo}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                      <span className={isInc ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}>
                        {isInc ? '+' : '-'} {formatCurrency(m.valor)}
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
