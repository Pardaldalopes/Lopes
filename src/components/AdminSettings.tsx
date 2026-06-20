/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  MapPin, 
  Shield, 
  Award, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  X, 
  Check, 
  History, 
  Calendar,
  Lock,
  Compass,
  ArrowRight
} from 'lucide-react';
import { Corretor, Gestor, Plantao, Sorteio, Auditoria } from '../types';

interface AdminSettingsProps {
  currentUser: {
    id: string;
    email: string;
    apelido: string;
    role: string;
  };
  simulatedTimeTrigger: number;
  onRefreshTrigger: () => void;
}

type AdminSubTab = 'CORRETORES' | 'GESTORES' | 'PLANTOES' | 'SORTEIOS_AUDIT';

export default function AdminSettings({ currentUser, simulatedTimeTrigger, onRefreshTrigger }: AdminSettingsProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('CORRETORES');
  
  // Data lists
  const [corretores, setCorretores] = useState<Corretor[]>([]);
  const [gestores, setGestores] = useState<Gestor[]>([]);
  const [plantoes, setPlantoes] = useState<Plantao[]>([]);
  const [sorteios, setSorteios] = useState<Sorteio[]>([]);
  const [auditorias, setAuditorias] = useState<Auditoria[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Edit / Form states
  const [editorMode, setEditorMode] = useState<'CREATE' | 'EDIT' | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Broker Form Fields
  const [brokerApelido, setBrokerApelido] = useState('');
  const [brokerEmail, setBrokerEmail] = useState('');
  const [brokerGerente, setBrokerGerente] = useState('');
  const [brokerDiretor, setBrokerDiretor] = useState('');
  const [brokerAtivo, setBrokerAtivo] = useState(true);
  const [brokerSenha, setBrokerSenha] = useState('password123');

  // Manager Form Fields
  const [managerApelido, setManagerApelido] = useState('');
  const [managerEmail, setManagerEmail] = useState('');
  const [managerDiretor, setManagerDiretor] = useState('');
  const [managerAtivo, setManagerAtivo] = useState(true);
  const [managerSenha, setManagerSenha] = useState('password123');
  const [managerIsAdmin, setManagerIsAdmin] = useState(false);

  // Plantao Form Fields
  const [plantaoNome, setPlantaoNome] = useState('');
  const [plantaoQrCode, setPlantaoQrCode] = useState('');
  const [plantaoLat, setPlantaoLat] = useState(-23.5615);
  const [plantaoLng, setPlantaoLng] = useState(-46.6620);
  const [plantaoC1, setPlantaoC1] = useState('');
  const [plantaoC2, setPlantaoC2] = useState('');
  const [plantaoC3, setPlantaoC3] = useState('');
  const [plantaoC4, setPlantaoC4] = useState('');
  const [plantaoAtivo, setPlantaoAtivo] = useState(true);

  const fetchLists = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const [resC, resG, resP, resS, resA] = await Promise.all([
        fetch('/api/corretores'),
        fetch('/api/gestores'),
        fetch('/api/plantoes'),
        fetch('/api/sorteios'),
        fetch('/api/auditoria')
      ]);

      setCorretores(await resC.json());
      setGestores(await resG.json());
      setPlantoes(await resP.json());
      setSorteios(await resS.json());
      setAuditorias(await resA.json());
    } catch (err) {
      setErrorMsg('Falha ao sincronizar dados administrativos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, [subTab, simulatedTimeTrigger]);

  const clearMsgs = () => {
    setTimeout(() => {
      setErrorMsg(null);
      setSuccessMsg(null);
    }, 4000);
  };

  // ----------------------------------------------------
  // HANDLERS FOR CRUD - CORRETORES
  // ----------------------------------------------------
  const handleOpenCreateBroker = () => {
    setEditorMode('CREATE');
    setActiveId(null);
    setBrokerApelido('');
    setBrokerEmail('');
    setBrokerGerente('Pardal');
    setBrokerDiretor('Diretora Ferba');
    setBrokerSenha('password123');
    setBrokerAtivo(true);
  };

  const handleOpenEditBroker = (c: Corretor) => {
    setEditorMode('EDIT');
    setActiveId(c.id);
    setBrokerApelido(c.apelido);
    setBrokerEmail(c.email);
    setBrokerGerente(c.gerente);
    setBrokerDiretor(c.diretor);
    setBrokerSenha(c.senha || 'password123');
    setBrokerAtivo(c.ativo);
  };

  const handleSaveBroker = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      apelido: brokerApelido,
      email: brokerEmail,
      gerente: brokerGerente,
      diretor: brokerDiretor,
      ativo: brokerAtivo,
      senha: brokerSenha
    };

    try {
      const url = editorMode === 'CREATE' ? '/api/corretores' : `/api/corretores/${activeId}`;
      const method = editorMode === 'CREATE' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar corretor.');

      setSuccessMsg(`Corretor ${brokerApelido} salvo com sucesso!`);
      setEditorMode(null);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteBroker = async (id: string, name: string) => {
    if (!window.confirm(`Tem certeza que deseja deletar permanentemente o corretor: "${name}"?`)) return;
    try {
      const res = await fetch(`/api/corretores/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Não foi possível remover.');
      setSuccessMsg(`Corretor "${name}" deletado do sistema.`);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };


  // ----------------------------------------------------
  // HANDLERS FOR CRUD - GESTORES
  // ----------------------------------------------------
  const handleOpenCreateManager = () => {
    setEditorMode('CREATE');
    setActiveId(null);
    setManagerApelido('');
    setManagerEmail('');
    setManagerDiretor('Diretora Ferba');
    setManagerSenha('password123');
    setManagerIsAdmin(false);
    setManagerAtivo(true);
  };

  const handleOpenEditManager = (g: Gestor) => {
    setEditorMode('EDIT');
    setActiveId(g.id);
    setManagerApelido(g.apelido);
    setManagerEmail(g.email);
    setManagerDiretor(g.diretor);
    setManagerSenha(g.senha || 'password123');
    setManagerIsAdmin(!!g.is_admin);
    setManagerAtivo(g.ativo);
  };

  const handleSaveManager = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      apelido: managerApelido,
      email: managerEmail,
      diretor: managerDiretor,
      ativo: managerAtivo,
      senha: managerSenha,
      is_admin: managerIsAdmin
    };

    try {
      const url = editorMode === 'CREATE' ? '/api/gestores' : `/api/gestores/${activeId}`;
      const method = editorMode === 'CREATE' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar gestor.');

      setSuccessMsg(`Gestor ${managerApelido} salvo.`);
      setEditorMode(null);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteManager = async (id: string, name: string) => {
    if (id === 'gest-pardal') {
      alert('O administrador mestre "Pardal" não pode ser removido do sistema por razões de auditoria.');
      return;
    }
    if (!window.confirm(`Tem certeza que deseja remover o gestor: "${name}"?`)) return;
    try {
      const res = await fetch(`/api/gestores/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Não foi possível remover.');
      setSuccessMsg(`Gestor "${name}" deletado.`);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };


  // ----------------------------------------------------
  // HANDLERS FOR CRUD - PLANTOES
  // ----------------------------------------------------
  const handleOpenCreatePlantao = () => {
    setEditorMode('CREATE');
    setActiveId(null);
    setPlantaoNome('');
    setPlantaoQrCode(`LOPES_${Date.now().toString().slice(-4)}`);
    setPlantaoLat(-23.5615);
    setPlantaoLng(-46.6620);
    setPlantaoC1('Pardal');
    setPlantaoC2('Gerente Aline');
    setPlantaoC3('');
    setPlantaoC4('');
    setPlantaoAtivo(true);
  };

  const handleOpenEditPlantao = (p: Plantao) => {
    setEditorMode('EDIT');
    setActiveId(p.id);
    setPlantaoNome(p.nome_projeto);
    setPlantaoQrCode(p.qr_code);
    setPlantaoLat(p.latitude);
    setPlantaoLng(p.longitude);
    setPlantaoC1(p.coordenador_1);
    setPlantaoC2(p.coordenador_2);
    setPlantaoC3(p.coordenador_3);
    setPlantaoC4(p.coordenador_4);
    setPlantaoAtivo(p.ativo);
  };

  const handleSavePlantao = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nome_projeto: plantaoNome,
      qr_code: plantaoQrCode,
      latitude: plantaoLat,
      longitude: plantaoLng,
      coordenador_1: plantaoC1,
      coordenador_2: plantaoC2,
      coordenador_3: plantaoC3,
      coordenador_4: plantaoC4,
      ativo: plantaoAtivo
    };

    try {
      const url = editorMode === 'CREATE' ? '/api/plantoes' : `/api/plantoes/${activeId}`;
      const method = editorMode === 'CREATE' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar plantã.');

      setSuccessMsg(`Projeto ${plantaoNome} salvo.`);
      setEditorMode(null);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeletePlantao = async (id: string, name: string) => {
    if (!window.confirm(`Deletar o plantão de vendas: "${name}"? Frequências associadas perderão vínculo.`)) return;
    try {
      const res = await fetch(`/api/plantoes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Não foi possível remover.');
      setSuccessMsg(`Plantão "${name}" removido.`);
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // ----------------------------------------------------
  // SORTEIO ACTION TRIGGER
  // ----------------------------------------------------
  const handleTriggerSorteio = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/sorteios/run', { method: 'POST' });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || 'Erro na execução.');
      }
      setSuccessMsg('Sorteio executado com sucesso e classificados salvos!');
      fetchLists();
      onRefreshTrigger();
      clearMsgs();
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao realizar sorteio. Verifique se há corretores com check-in hoje.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SELECTION SUB MENU */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
        <button
          onClick={() => { setSubTab('CORRETORES'); setEditorMode(null); }}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            subTab === 'CORRETORES'
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-slate-900'
              : 'bg-transparent text-slate-500 hover:text-slate-800 border border-transparent hover:border-slate-200'
          }`}
        >
          <Users className="w-4 h-4" /> Corretores ({corretores.length})
        </button>

        <button
          onClick={() => { setSubTab('GESTORES'); setEditorMode(null); }}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            subTab === 'GESTORES'
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-slate-900'
              : 'bg-transparent text-slate-500 hover:text-slate-800 border border-transparent hover:border-slate-200'
          }`}
        >
          <Shield className="w-4 h-4" /> Gestores ({gestores.length})
        </button>

        <button
          onClick={() => { setSubTab('PLANTOES'); setEditorMode(null); }}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            subTab === 'PLANTOES'
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-slate-900'
              : 'bg-transparent text-slate-500 hover:text-slate-800 border border-transparent hover:border-slate-200'
          }`}
        >
          <MapPin className="w-4 h-4" /> Plantões de Venda ({plantoes.length})
        </button>

        <button
          onClick={() => { setSubTab('SORTEIOS_AUDIT'); setEditorMode(null); }}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            subTab === 'SORTEIOS_AUDIT'
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border border-slate-900'
              : 'bg-transparent text-slate-500 hover:text-slate-800 border border-transparent hover:border-slate-200'
          }`}
        >
          <Award className="w-4 h-4" /> Sorteio & Auditoria Logs
        </button>
      </div>

      {/* FEEDBACK STATUS INDICATORS */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-955/20 border border-rose-201 text-rose-800 dark:text-rose-300 p-3 rounded-lg text-xs font-bold">
          ⚠️ {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="bg-emerald-50 dark:bg-emerald-955/10 border border-emerald-201 text-emerald-800 dark:text-emerald-300 p-3 rounded-lg text-xs font-bold">
          🎉 {successMsg}
        </div>
      )}

      {/* RENDER DYNAMIC CRUD CONTAINER BASED ON SUB-TAB SELECTION */}

      {/* 1. CORRETORES CRUD */}
      {subTab === 'CORRETORES' && !editorMode && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Cadastro Geral de Corretores</h3>
            <button 
              onClick={handleOpenCreateBroker}
              className="flex items-center gap-1 text-xs font-bold bg-teal-605 hover:bg-teal-555 text-white px-3.5 py-1.5 rounded transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Novo Corretor
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-400 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Apelido (Nome Social)</th>
                  <th className="p-3">E-mail</th>
                  <th className="p-3">Gerente</th>
                  <th className="p-3">Diretoria</th>
                  <th className="p-3">Senha</th>
                  <th className="p-3">Ativo</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {corretores.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="p-3 font-semibold">{c.apelido}</td>
                    <td className="p-3 font-mono">{c.email}</td>
                    <td className="p-3 font-medium">{c.gerente}</td>
                    <td className="p-3">{c.diretor}</td>
                    <td className="p-3 font-mono text-slate-400">{c.senha || '*******'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        c.ativo ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {c.ativo ? 'ATIVO' : 'INATIVO'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenEditBroker(c)}
                        className="inline-flex items-center text-teal-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDeleteBroker(c.id, c.apelido)}
                        className="inline-flex items-center text-rose-600 hover:underline"
                      >
                        Deletar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. GESTORES CRUD */}
      {subTab === 'GESTORES' && !editorMode && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Cadastro de Gestores / Administradores</h3>
            <button 
              onClick={handleOpenCreateManager}
              className="flex items-center gap-1 text-xs font-bold bg-teal-605 hover:bg-teal-555 text-white px-3.5 py-1.5 rounded transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Novo Gestor
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-400 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Apelido</th>
                  <th className="p-3">E-mail</th>
                  <th className="p-3">Diretoria</th>
                  <th className="p-3">Senha</th>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-705 dark:text-slate-300">
                {gestores.map(g => (
                  <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="p-3 font-semibold">{g.apelido}</td>
                    <td className="p-3 font-mono">{g.email}</td>
                    <td className="p-3">{g.diretor}</td>
                    <td className="p-3 font-mono text-slate-400">{g.senha || '*******'}</td>
                    <td className="p-3 font-bold">
                      {g.is_admin ? (
                        <span className="text-teal-704">ADMINISTRADOR</span>
                      ) : (
                        <span className="text-slate-504">GESTOR</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        g.ativo ? 'bg-emerald-100 text-emerald-800 border' : 'bg-slate-100 text-slate-605'
                      }`}>
                        {g.ativo ? 'ATIVO' : 'INATIVO'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenEditManager(g)}
                        className="text-teal-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDeleteManager(g.id, g.apelido)}
                        className="text-rose-600 hover:underline"
                      >
                        Deletar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PLANTOES CRUD */}
      {subTab === 'PLANTOES' && !editorMode && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-801 dark:text-slate-100">Cadastro de Plantões e Set de GPS</h3>
            <button 
              onClick={handleOpenCreatePlantao}
              className="flex items-center gap-1 text-xs font-bold bg-teal-605 hover:bg-teal-555 text-white px-3.5 py-1.5 rounded transition shadow-sm"
            >
              <Plus className="w-4 h-4" /> Novo Plantão de Vendas
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-855 text-slate-400 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Nome do Projeto</th>
                  <th className="p-3">Código QR</th>
                  <th className="p-3">Latitude / Longitude</th>
                  <th className="p-3">Coordenadores Responsáveis</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {plantoes.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-100">{p.nome_projeto}</td>
                    <td className="p-3 font-mono font-bold bg-slate-50 dark:bg-slate-950 max-w-[120px] truncate">{p.qr_code}</td>
                    <td className="p-3 font-mono text-slate-505 text-[11px]">
                      Lat: {p.latitude} <br /> Lng: {p.longitude}
                    </td>
                    <td className="p-3 text-xs leading-relaxed space-y-0.5">
                      {p.coordenador_1 && <div>• {p.coordenador_1}</div>}
                      {p.coordenador_2 && <div>• {p.coordenador_2}</div>}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.ativo ? 'bg-emerald-100 text-emerald-800 border' : 'bg-slate-105 text-slate-650'
                      }`}>
                        {p.ativo ? 'ATIVO' : 'INATIVO'}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenEditPlantao(p)}
                        className="text-teal-606 hover:underline font-bold"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDeletePlantao(p.id, p.nome_projeto)}
                        className="text-rose-600 hover:underline"
                      >
                        Deletar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EDITOR FORM MODALS (CORRETORES, GESTORES AND PLANTOES SHARER) */}
      {editorMode && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-md">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest">
              {editorMode === 'CREATE' ? '🚀 Criar Novo Registro' : '✏️ Editar Registro Selecionado'} - {subTab}
            </h4>
            <button onClick={() => setEditorMode(null)} className="text-slate-400 hover:text-slate-650">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* DYNAMIC FORM INNER FIELDS */}
          <form onSubmit={subTab === 'CORRETORES' ? handleSaveBroker : subTab === 'GESTORES' ? handleSaveManager : handleSavePlantao} className="space-y-4">
            
            {/* CORRETORES FORM */}
            {subTab === 'CORRETORES' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">Apelido (Nome de Guerra):</label>
                  <input 
                    type="text" 
                    required 
                    value={brokerApelido} 
                    onChange={(e) => setBrokerApelido(e.target.value)}
                    placeholder="Ex: Corretor Antunes"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">E-mail Corporativo:</label>
                  <input 
                    type="email" 
                    required 
                    value={brokerEmail} 
                    onChange={(e) => setBrokerEmail(e.target.value)}
                    placeholder="antunes@associadolopes.com.br"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">Gerente Responsável:</label>
                  <input 
                    type="text" 
                    required 
                    value={brokerGerente} 
                    onChange={(e) => setBrokerGerente(e.target.value)}
                    placeholder="Ex: Pardal"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">Diretoria Associada:</label>
                  <select 
                    value={brokerDiretor} 
                    onChange={(e) => setBrokerDiretor(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-1.5 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Diretora Ferba">Diretora Ferba</option>
                    <option value="Diretora Monica">Diretora Monica</option>
                    <option value="Diretoria Geral">Diretoria Geral Lopes</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">Senha de Acesso:</label>
                  <input 
                    type="password" 
                    value={brokerSenha} 
                    onChange={(e) => setBrokerSenha(e.target.value)}
                    placeholder="password123"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-506 block mb-1">Ativo no Sistema:</label>
                  <div className="flex items-center gap-2 mt-2">
                    <input 
                      type="checkbox" 
                      id="brAtivo" 
                      checked={brokerAtivo} 
                      onChange={(e) => setBrokerAtivo(e.target.checked)}
                      className="rounded border-slate-350 w-4 h-4 text-teal-605"
                    />
                    <label htmlFor="brAtivo" className="text-xs text-slate-601 select-none">Habilitado para check-ins</label>
                  </div>
                </div>
              </div>
            )}

            {/* GESTORES FORM */}
            {subTab === 'GESTORES' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-554 block mb-1">Apelido Gestor:</label>
                  <input 
                    type="text" 
                    required 
                    value={managerApelido} 
                    onChange={(e) => setManagerApelido(e.target.value)}
                    placeholder="Ex: Gerente Aline"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-850 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-554 block mb-1">Email:</label>
                  <input 
                    type="email" 
                    required 
                    value={managerEmail} 
                    onChange={(e) => setManagerEmail(e.target.value)}
                    placeholder="gestor@associadolopes.com.br"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-850 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-554 block mb-1">Diretoria Responsável:</label>
                  <input 
                    type="text" 
                    required 
                    value={managerDiretor} 
                    onChange={(e) => setManagerDiretor(e.target.value)}
                    placeholder="Ex: Diretora Monica"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-850 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-554 block mb-1">Senha de Login:</label>
                  <input 
                    type="password" 
                    value={managerSenha} 
                    onChange={(e) => setManagerSenha(e.target.value)}
                    placeholder="Pardal2024!"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 text-slate-850"
                  />
                </div>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="mgAdmin" 
                      checked={managerIsAdmin} 
                      onChange={(e) => setManagerIsAdmin(e.target.checked)}
                      className="rounded w-4 h-4"
                    />
                    <label htmlFor="mgAdmin" className="text-xs font-bold text-slate-600">Nível ADMINISTRADOR (Completo)</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="mgAtivo" 
                      checked={managerAtivo} 
                      onChange={(e) => setManagerAtivo(e.target.checked)}
                      className="rounded w-4 h-4 animate-pulse"
                    />
                    <label htmlFor="mgAtivo" className="text-xs text-slate-501">Status Ativo</label>
                  </div>
                </div>
              </div>
            )}

            {/* PLANTOES FORM */}
            {subTab === 'PLANTOES' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Nome do Projeto:</label>
                  <input 
                    type="text" 
                    required 
                    value={plantaoNome} 
                    onChange={(e) => setPlantaoNome(e.target.value)}
                    placeholder="Ex: Condomínio Residencial Prime"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Token QR Code String:</label>
                  <input 
                    type="text" 
                    required 
                    value={plantaoQrCode} 
                    onChange={(e) => setPlantaoQrCode(e.target.value)}
                    placeholder="Ex: CODE_VALIDADO_2026"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Coordenadas Latitude (GPS):</label>
                  <input 
                    type="number" 
                    step="0.000001" 
                    required 
                    value={plantaoLat} 
                    onChange={(e) => setPlantaoLat(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Coordenadas Longitude (GPS):</label>
                  <input 
                    type="number" 
                    step="0.000001" 
                    required 
                    value={plantaoLng} 
                    onChange={(e) => setPlantaoLng(parseFloat(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Coordenador Resp. 1:</label>
                  <input 
                    type="text" 
                    value={plantaoC1} 
                    onChange={(e) => setPlantaoC1(e.target.value)}
                    placeholder="Ex: Pardal"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Coordenador Resp. 2:</label>
                  <input 
                    type="text" 
                    value={plantaoC2} 
                    onChange={(e) => setPlantaoC2(e.target.value)}
                    placeholder="Ex: Gerente Aline"
                    className="w-full bg-slate-50 dark:bg-slate-950 border text-xs rounded p-2"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-554 block mb-1">Ativo:</label>
                  <div className="flex items-center gap-2 mt-2">
                    <input 
                      type="checkbox" 
                      id="plAtivo" 
                      checked={plantaoAtivo} 
                      onChange={(e) => setPlantaoAtivo(e.target.checked)}
                      className="rounded w-4 h-4 text-emerald-600"
                    />
                    <label htmlFor="plAtivo" className="text-xs select-none font-medium">Habilitar esse plantão para check-ins de corretores</label>
                  </div>
                </div>
              </div>
            )}

            {/* Form actions */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setEditorMode(null)}
                className="bg-white hover:bg-slate-55 bg-transparent border border-slate-206 px-4 py-2 rounded text-slate-650"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold px-5 py-2 rounded shadow transition"
              >
                Salvar Cadastro
              </button>
            </div>
          </form>
        </div>
      )}


      {/* 4. SORTEIOS AND AUDITORIAL TRACE GRID */}
      {subTab === 'SORTEIOS_AUDIT' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Action Raffle trigger sidebar */}
          <div className="bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-xs flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-805 dark:text-slate-100 flex items-center gap-1.5 border-b pb-2">
                <Award className="w-4 h-4 text-yellow-501" /> Sorteio Diário Automático
              </h3>
              <p className="text-xs text-slate-505 leading-relaxed">
                As regras estipulam que o sorteio de escalação de leads ou fila de atendimento do dia do plantão deve rodar automaticamente às <b>08:46</b>.
              </p>
              <div className="bg-amber-50 dark:bg-amber-955/20 border border-amber-250 p-3 rounded text-[11px] text-amber-900 dark:text-amber-300 leading-relaxed space-y-1">
                <p className="font-bold">⚠️ Requisitos para Sorteio:</p>
                <p>• Pelo menos um plantão ativo cadastrado.</p>
                <p>• Pelo menos um corretor com check-in registrado para a data do dia corrente.</p>
              </div>
            </div>

            <div className="pt-6 border-t mt-4">
              <button
                onClick={handleTriggerSorteio}
                className="w-full bg-amber-550 hover:bg-amber-500 text-white py-2.5 rounded-lg text-xs font-bold transition shadow flex items-center justify-center gap-1.5"
              >
                🎰 Executar Sorteio Automático Diário
              </button>
            </div>
          </div>

          {/* Sorteios History / Result Table */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border rounded-xl overflow-hidden flex flex-col justify-between shadow-xs">
            <div>
              <div className="p-4 border-b">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-401">Resultado Acumulado de Sorteios</h4>
              </div>
              
              {sorteios.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">Nenhum sorteio registrado no histórico ainda. Executar o sorteio acima após corretores logarem.</div>
              ) : (
                <div className="overflow-y-auto max-h-[250px]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 font-bold uppercase text-[10px] text-slate-402 border-b">
                        <th className="p-2.5">Data/Horário</th>
                        <th className="p-2.5">Projeto</th>
                        <th className="p-2.5">Corretor</th>
                        <th className="p-2.5">Posição/Colocação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-slate-705">
                      {sorteios.map((s: any) => (
                        <tr key={s.id} className="hover:bg-slate-50/50">
                          <td className="p-2.5 font-mono">{s.data}</td>
                          <td className="p-2.5 font-medium">{s.plantao_nome || s.plantao_id}</td>
                          <td className="p-2.5 font-bold">{s.corretor_nome || s.corretor_id}</td>
                          <td className="p-2.5 font-bold text-center">
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded">
                              {s.colocacao}º Lugar
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="bg-slate-50 p-2.5 border-t text-[10px] text-slate-400 text-center uppercase tracking-wide font-semibold">
              Armazenamento histórico permanente.
            </div>
          </div>

          {/* AUDITORIA COMPLETA DE SEGURANÇA */}
          <div className="col-span-1 lg:col-span-3 bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-805 dark:text-slate-100 flex items-center gap-1.5">
                <History className="w-4 h-4 text-teal-605" /> Logs Completos de Auditoria e Segurança
              </h4>
              <span className="text-[10px] text-slate-400">Total: {auditorias.length} registros</span>
            </div>

            <div className="overflow-y-auto max-h-[300px] divide-y divide-slate-100 dark:divide-slate-800">
              {auditorias.map(aud => (
                <div key={aud.id} className="p-3 hover:bg-slate-50/50 dark:hover:bg-slate-850/30 flex items-start justify-between text-xs gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-teal-700 dark:text-teal-400">{aud.usuario}</span>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-1.5 py-0.2 rounded font-semibold uppercase">{aud.acao}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 font-sans">{aud.observacao}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {new Date(aud.created_at).toLocaleString('pt-BR')}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
