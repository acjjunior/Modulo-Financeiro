import React from 'react';
import { NortProvider, useNort } from './context/NortContext';
import { LoginPage } from './components/Login/LoginPage';
import { NortSidebar } from './components/Layout/NortSidebar';
import { DashboardPage } from './pages/DashboardPage';
import { VendasPage } from './pages/VendasPage';
import { ReceberPage } from './pages/ReceberPage';
import { PagarPage } from './pages/PagarPage';
import { ExtratoPage } from './pages/ExtratoPage';
import { ConciliacaoPage } from './pages/ConciliacaoPage';
import { ConciliacaoPlanoPage } from './pages/ConciliacaoPlanoPage';
import { FechamentoPage } from './pages/FechamentoPage';
import { MovimentacoesPage } from './pages/MovimentacoesPage';
import { OperadorasPage } from './pages/OperadorasPage';
import { OrcamentoPage } from './pages/OrcamentoPage';
import { OrganizacoesPage } from './pages/OrganizacoesPage';
import { CadastrosPage } from './pages/CadastrosPage';
import { RelatoriosPage } from './pages/RelatoriosPage';

function NortWorkspace() {
  const { isAuthenticated, currentRoute } = useNort();

  if (!isAuthenticated || currentRoute === 'login') {
    return <LoginPage />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f7faf9] dark:bg-[#08110e] text-slate-800 dark:text-slate-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-700">
      
      {/* Official Nort Sidebar */}
      <NortSidebar />

      {/* Main View Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {currentRoute === 'dashboard' && <DashboardPage />}
        {currentRoute === 'vendas' && <VendasPage />}
        {currentRoute === 'receber' && <ReceberPage />}
        {currentRoute === 'pagar' && <PagarPage />}
        {currentRoute === 'extrato' && <ExtratoPage />}
        {currentRoute === 'conciliacao' && <ConciliacaoPage />}
        {currentRoute === 'conciliacao-plano' && <ConciliacaoPlanoPage />}
        {currentRoute === 'fechamento' && <FechamentoPage />}
        {currentRoute === 'movimentacoes' && <MovimentacoesPage />}
        {currentRoute === 'operadoras' && <OperadorasPage />}
        {currentRoute === 'orcamento' && <OrcamentoPage />}
        {currentRoute === 'organizacoes' && <OrganizacoesPage />}
        {currentRoute === 'cadastros' && <CadastrosPage />}
        {currentRoute === 'relatorios' && <RelatoriosPage />}
      </main>

    </div>
  );
}

export default function App() {
  return (
    <NortProvider>
      <NortWorkspace />
    </NortProvider>
  );
}
