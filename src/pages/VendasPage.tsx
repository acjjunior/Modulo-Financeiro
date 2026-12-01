import React, { useState } from 'react';
import { useNort } from '../context/NortContext';
import { NortTopHeader } from '../components/Layout/NortTopHeader';
import { formatCurrency, formatDateBR } from '../utils/formatters';
import { ShoppingCart, Plus, Search, Filter, CheckCircle, Clock, Store } from 'lucide-react';

export const VendasPage: React.FC = () => {
  const { lojas, receivables } = useNort();
  const [search, setSearch] = useState('');

  // Sample sales derived from receivables and store activity
  const sales = receivables.slice(0, 40).map((r, i) => ({
    id: `sale-${i}`,
    loja_id: r.loja_id,
    data: r.data_venda,
    caixa: `Caixa ${(i % 3) + 1}`,
    operador: i % 2 === 0 ? 'Operador 01' : 'Operador 02',
    tipo: r.tipo,
    bandeira: r.bandeira || 'Geral',
    valor_bruto: r.valor_bruto,
    valor_liquido: r.valor_liquido,
    status: i % 4 === 0 ? 'Fechado' : i % 3 === 0 ? 'Enviado' : 'Pendente',
  }));

  const totalBruto = sales.reduce((s, v) => s + v.valor_bruto, 0);
  const totalLiquido = sales.reduce((s, v) => s + v.valor_liquido, 0);

  return (
    <div className="flex-1 overflow-y-auto bg-[#f7faf9] dark:bg-[#08110e]">
      <NortTopHeader
        title="Vendas"
        subtitle="Registro diário de vendas, caixas e integração com fechamentos da Rede Sal"
      />

      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Bruto das Vendas</span>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
              {formatCurrency(totalBruto)}
            </div>
          </div>
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Líquido</span>
            <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-1">
              {formatCurrency(totalLiquido)}
            </div>
          </div>
          <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl p-4 shadow-sm">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total de Transações</span>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums mt-1">
              {sales.length} vendas
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7faf9] dark:bg-[#08110e] border-b border-[#e2ebe7] dark:border-[#1c3329] text-slate-400 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Loja</th>
                  <th className="py-3 px-4">Caixa / Operador</th>
                  <th className="py-3 px-4">Forma / Bandeira</th>
                  <th className="py-3 px-4 text-right">Bruto</th>
                  <th className="py-3 px-4 text-right">Líquido</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2ebe7] dark:divide-[#1c3329]">
                {sales.map(s => {
                  const loja = lojas.find(l => l.id === s.loja_id);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="py-3 px-4">
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                          s.status === 'Fechado' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{formatDateBR(s.data)}</td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-white">{loja?.nome || 'Subway Bosque'}</td>
                      <td className="py-3 px-4 text-slate-500">{s.caixa} · {s.operador}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700 dark:text-slate-300">{s.tipo} · {s.bandeira}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">{formatCurrency(s.valor_bruto)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">{formatCurrency(s.valor_liquido)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
