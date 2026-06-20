/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Building, 
  UserCheck, 
  LogOut, 
  Users, 
  MapPin, 
  Award, 
  TrendingUp, 
  Activity, 
  ShieldAlert,
  Database,
  FileBarChart2,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { AuthState } from './types';
import BrokerDashboard from './components/BrokerDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import AdminSettings from './components/AdminSettings';
import ReportsView from './components/ReportsView';
import SimulatedTimeControls from './components/SimulatedTimeControls';

type ActivePage = 'BROKER_DASHBOARD' | 'MONITORAMENTO' | 'RELATORIOS' | 'CADASTROS';

export default function App() {
  const [auth, setAuth] = useState<AuthState>({ user: null });
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [activePage, setActivePage] = useState<ActivePage>('BROKER_DASHBOARD');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Simulated Time & GPS settings shared from overlay controls
  const [simulatedTimeTrigger, setSimulatedTimeTrigger] = useState<number>(0);
  const [simLatitude, setSimLatitude] = useState<number>(-23.5615); // seed project Lopes Prime position
  const [simLongitude, setSimLongitude] = useState<number>(-46.6620);
  const [simLocationLabel, setSimLocationLabel] = useState<string>('Dentro do Raio (Lopes Prime)');

  // Try auto-login on mount
  useEffect(() => {
    const stored = localStorage.getItem('lopes_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setAuth(parsed);
        // Set default pages based on role
        if (parsed.user.role === 'CORRETOR') {
          setActivePage('BROKER_DASHBOARD');
        } else {
          setActivePage('MONITORAMENTO');
        }
      } catch (err) {
        localStorage.removeItem('lopes_auth');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Erro na autenticação.');
      }

      setAuth(data);
      localStorage.setItem('lopes_auth', JSON.stringify(data));

      if (data.user.role === 'CORRETOR') {
        setActivePage('BROKER_DASHBOARD');
      } else {
        setActivePage('MONITORAMENTO');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Falha ao conectar no servidor.');
    }
  };

  const handleDemoLogin = async (email: string, pass: string) => {
    setEmailInput(email);
    setPasswordInput(pass);
    setLoginError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setAuth(data);
      localStorage.setItem('lopes_auth', JSON.stringify(data));

      if (data.user.role === 'CORRETOR') {
        setActivePage('BROKER_DASHBOARD');
      } else {
        setActivePage('MONITORAMENTO');
      }
    } catch (err: any) {
      setLoginError(err.message);
    }
  };

  const handleLogout = () => {
    setAuth({ user: null });
    localStorage.removeItem('lopes_auth');
    setEmailInput('');
    setPasswordInput('');
  };

  // Sync state after simulated action triggers
  const handleTimeChanged = () => {
    setSimulatedTimeTrigger(prev => prev + 1);
  };

  const handleLocationChanged = (lat: number, lng: number, label: string) => {
    setSimLatitude(lat);
    setSimLongitude(lng);
    setSimLocationLabel(label);
    setSimulatedTimeTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 font-sans text-slate-800 transition-colors duration-150">
      
      {/* FLOATING DEVELOPER SEED CONTROL STRIP */}
      <SimulatedTimeControls 
        onTimeChanged={handleTimeChanged}
        onLocationChanged={handleLocationChanged}
      />

      {/* LOGIN PAGE */}
      {!auth.user ? (
        <div className="min-h-screen flex flex-col md:flex-row items-stretch">
          
          {/* Brand/Hero Panel */}
          <div className="bg-slate-950 text-white flex-1 p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-b from-red-950/20 to-transparent pointer-events-none" />
            
            <div className="flex items-center gap-3 font-bold tracking-wider uppercase text-slate-100">
              <img src="/logo_lopes.jpg" alt="Lopes Logo" className="w-8 h-8 rounded-lg object-contain bg-white p-1 shrink-0 shadow-sm border border-slate-800" referrerPolicy="no-referrer" />
              <span>Lopes Associados ©</span>
            </div>

            <div className="my-12 md:my-0 space-y-4">
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight max-w-lg">
                Frequência de <br />
                <span className="text-red-500">Plantão de Vendas</span>
              </h1>
              <p className="text-xs md:text-sm text-slate-400 max-w-sm leading-relaxed">
                Controle inteligente de presença em plantões imobiliários por leitura óptica de QR Codes, geolocalização e sorteio diário de atendimento.
              </p>
            </div>

            <div className="text-[11px] text-slate-500 font-mono">
              Plataforma Desenvolvida para Simulação Fiscal Permanente.
            </div>
          </div>

          {/* Login Form Panel */}
          <div className="bg-white dark:bg-slate-900 flex-1 p-6 md:p-12 flex flex-col justify-center max-w-2xl text-slate-800 dark:text-slate-200">
            <div className="max-w-md w-full mx-auto space-y-6">
              
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">Acesse sua Conta</h2>
                <p className="text-xs text-slate-400 mt-1">Informe suas credenciais ou selecione um perfil de testes abaixo.</p>
              </div>

              {loginError && (
                <div className="bg-rose-50 dark:bg-rose-955/20 border border-rose-201 text-rose-800 dark:text-rose-300 p-3 rounded-lg text-xs font-bold leading-normal">
                  ⚠️ {loginError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-505 block mb-1">E-mail Corporativo:</label>
                  <input 
                    type="email" 
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="email@associadolopes.com.br"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2.5 outline-none focus:border-teal-500 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-505 block mb-1">Senha de Acesso Secure:</label>
                  <input 
                    type="password" 
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Sua senha secreta"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2.5 outline-none focus:border-teal-500 text-slate-800 dark:text-slate-200"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 hover:dark:bg-slate-200 text-white dark:text-slate-900 py-3 rounded-lg text-xs font-bold tracking-wider uppercase transition shadow-sm"
                >
                  Entrar no Painel
                </button>
              </form>

              {/* DEMO PROFILE INJECTORS FOR FAST TESTING */}
              <div className="border-t border-slate-100 dark:border-slate-850 pt-5 space-y-3.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">Acesso Rápido para Avaliação (Clique para Logar)</span>
                
                <div className="grid grid-cols-1 gap-2">
                  {/* Administrador Mestre Admin */}
                  <button
                    onClick={() => handleDemoLogin('pardal@associadolopes.com.br', 'Pardal2024!')}
                    className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-teal-50/50 dark:bg-slate-850 border border-slate-150 rounded-lg text-left text-xs transition"
                  >
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                        👑 Pardal <span className="bg-teal-100 text-teal-800 text-[9px] font-black px-1.5 py-0.2 rounded">ADMIN/GESTOR</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Diretora Ferba | Gerente Geral</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>

                  {/* Broker 1: Silva */}
                  <button
                    onClick={() => handleDemoLogin('silva@associadolopes.com.br', 'password123')}
                    className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-teal-50/50 dark:bg-slate-850 border border-slate-150 rounded-lg text-left text-xs transition"
                  >
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                        💼 Corretor Silva <span className="bg-slate-200 text-slate-800 text-[9px] font-bold px-1.5 py-0.2 rounded">CORRETOR</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Elegível (já possui 3 presenças úteis na semana útil)</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>

                  {/* Broker 2: Lima */}
                  <button
                    onClick={() => handleDemoLogin('lima@associadolopes.com.br', 'password123')}
                    className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-teal-50/50 dark:bg-slate-850 border border-slate-150 rounded-lg text-left text-xs transition"
                  >
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                        💼 Corretor Lima <span className="bg-slate-200 text-slate-800 text-[9px] font-bold px-1.5 py-0.2 rounded">CORRETOR</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Bloqueado no FDS (apenas 1 presença útil cadastrada)</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      ) : (

        /* LOGGED IN SYSTEM LAYOUT SHELL */
        <div className="min-h-screen flex flex-col pb-26 animate-fade-in">
          
          {/* Main Top Header Navigation */}
          <header className="bg-slate-950 text-white shrink-0 sticky top-0 z-40 border-b border-slate-800 shadow-md">
            <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
              
              <div className="flex items-center gap-2.5">
                <img src="/logo_lopes.jpg" alt="Lopes Logo" className="w-7 h-7 rounded-md object-contain bg-white p-0.5 shrink-0 shadow-sm" referrerPolicy="no-referrer" />
                <span className="font-bold tracking-wider text-sm uppercase text-slate-100">Lopes Plantão</span>
              </div>

              {/* Profile details Header strip */}
              <div className="flex items-center gap-4 text-xs">
                
                <div className="hidden sm:block text-right">
                  <div className="font-bold text-white flex items-center justify-end gap-1.5">
                    {auth.user.apelido}
                    <span className="bg-teal-900 border border-teal-800 text-teal-300 font-extrabold text-[9px] px-2 py-0.2 rounded-full uppercase tracking-wider">
                      {auth.user.role}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-454 mt-0.5">{auth.user.email}</div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-slate-900 shadow-md hover:bg-rose-950/20 text-rose-400 px-3 py-1.5 rounded-lg border border-rose-952/40 transition"
                  title="Efetuar Logout do Sistema"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sair
                </button>
              </div>

            </div>
          </header>

          {/* MANAGER OR ADMIN MAIN VIEW CONTROLS PORTAL BAR */}
          {(auth.user.role === 'ADMINISTRADOR' || auth.user.role === 'GESTOR') && (
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-2.5 shadow-2xs">
              <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-wrap gap-2">
                
                <button
                  onClick={() => setActivePage('MONITORAMENTO')}
                  className={`flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold transition ${
                    activePage === 'MONITORAMENTO'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Activity className="w-4 h-4 text-emerald-550 shrink-0" /> Painel de Monitoramento
                </button>

                <button
                  onClick={() => setActivePage('RELATORIOS')}
                  className={`flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold transition ${
                    activePage === 'RELATORIOS'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <FileBarChart2 className="w-4 h-4 text-sky-505 shrink-0" /> Lopes Relatórios
                </button>

                {auth.user.role === 'ADMINISTRADOR' && (
                  <button
                    onClick={() => setActivePage('CADASTROS')}
                    className={`flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold transition ${
                      activePage === 'CADASTROS'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Database className="w-4 h-4 text-amber-501 shrink-0" /> Gestão de Cadastros (CRUD)
                  </button>
                )}

              </div>
            </div>
          )}

          {/* MASTER CENTRAL DASHBOARD COMPONENT PORTAL GATES */}
          <main className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 flex-1">
            
            {/* Broker view path */}
            {auth.user.role === 'CORRETOR' && (
              <BrokerDashboard 
                user={auth.user} 
                simulatedTimeTrigger={simulatedTimeTrigger}
                latitude={simLatitude}
                longitude={simLongitude}
                locationLabel={simLocationLabel}
              />
            )}

            {/* Manager and Administrator view paths */}
            {(auth.user.role === 'ADMINISTRADOR' || auth.user.role === 'GESTOR') && (
              <div>
                {activePage === 'MONITORAMENTO' && (
                  <ManagerDashboard 
                    user={auth.user}
                    simulatedTimeTrigger={simulatedTimeTrigger}
                  />
                )}
                {activePage === 'RELATORIOS' && (
                  <ReportsView 
                    simulatedTimeTrigger={simulatedTimeTrigger}
                  />
                )}
                {activePage === 'CADASTROS' && auth.user.role === 'ADMINISTRADOR' && (
                  <AdminSettings 
                    currentUser={auth.user}
                    simulatedTimeTrigger={simulatedTimeTrigger}
                    onRefreshTrigger={handleTimeChanged}
                  />
                )}
              </div>
            )}

          </main>

        </div>
      )}

    </div>
  );
}
