import React, { useState } from 'react';
import { useNort } from '../../context/NortContext';
import { Eye, EyeOff, Copy, Check, Lock, Mail, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useNort();
  const [email, setEmail] = useState('acj_junior@hotmail.com');
  const [password, setPassword] = useState('Abc123');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'pass' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleCopy = (field: 'email' | 'pass', text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      setSuccessMsg('Bem-vindo ao Nort Financeiro!');
    } else {
      setErrorMsg(result.error || 'Credenciais inválidas. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf9] dark:bg-[#08110e] flex flex-col items-center justify-center p-4">
      
      {/* Centered Login Box */}
      <div className="w-full max-w-md bg-white dark:bg-[#0f1f1a] border border-[#e2ebe7] dark:border-[#1c3329] rounded-2xl shadow-xl p-8 space-y-6">
        
        {/* Logo */}
        <div className="flex flex-col items-center justify-center text-center">
          <img
            src="/nort-financeiro-logo.png"
            alt="Nort Financeiro"
            className="h-12 w-auto object-contain mb-3"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <h1 className="text-xl font-bold text-[#0f1f1a] dark:text-white">
            Nort Financeiro
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Vendas, recebimentos e conciliação financeira
          </p>
        </div>

        {/* Credentials Quick-Reference Box (matching user image prompt) */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Credenciais de Acesso
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
              Rede Sal
            </span>
          </div>

          {/* User field */}
          <div className="flex items-center justify-between bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
            <div className="truncate mr-2">
              <span className="text-[10px] text-slate-400 block">Nome de usuário</span>
              <span className="font-medium text-slate-700 dark:text-slate-200 font-mono">acj_junior@hotmail.com</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail('acj_junior@hotmail.com');
                handleCopy('email', 'acj_junior@hotmail.com');
              }}
              title="Copiar e preencher"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded transition-colors cursor-pointer"
            >
              {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Password field */}
          <div className="flex items-center justify-between bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Senha</span>
              <span className="font-medium text-slate-700 dark:text-slate-200 font-mono">Abc123</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPassword('Abc123');
                handleCopy('pass', 'Abc123');
              }}
              title="Copiar e preencher"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded transition-colors cursor-pointer"
            >
              {copiedField === 'pass' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-lg text-xs text-rose-600 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-xs text-emerald-600 dark:text-emerald-300">
            {successMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nome de usuário
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu.email@exemplo.com"
                className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Senha
              </label>
              <span className="text-[11px] text-slate-400 hover:text-emerald-600 cursor-pointer">
                Esqueceu a senha?
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#f8faf9] dark:bg-slate-950 border border-[#e2ebe7] dark:border-slate-800 rounded-lg pl-9 pr-10 py-2 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Autenticando...</span>
              </>
            ) : (
              <>
                <span>Entrar</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-400 border-t border-[#e2ebe7] dark:border-[#1c3329]">
          Conexão direta ao banco Supabase da organização Rede Sal
        </div>

      </div>

    </div>
  );
};
