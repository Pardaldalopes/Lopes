/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  MapPin, 
  AlertTriangle, 
  Edit3, 
  CheckCircle, 
  X, 
  FileText, 
  Search,
  Filter,
  QrCode,
  ShieldCheck,
  TrendingUp,
  RefreshCw
} from 'lucide-react';
import { Frequencia, Plantao, FrequenciaStatus } from '../types';

interface ManagerDashboardProps {
  user: {
    id: string;
    email: string;
    apelido: string;
    role: string;
  };
  simulatedTimeTrigger: number;
}

export default function ManagerDashboard({ user, simulatedTimeTrigger }: ManagerDashboardProps) {
  const [frequencies, setFrequencies] = useState<any[]>([]);
  const [plantoes, setPlantoes] = useState<Plantao[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('TODO');
  
  // QR Code generator card config
  const [activeProjectQR, setActiveProjectQR] = useState<Plantao | null>(null);

  // Alteration Modal states
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState<FrequenciaStatus>('VALIDADO');
  const [alterationReason, setAlterationReason] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalSuccess, setModalSuccess] = useState<string | null>(null);

  const fetchManagerData = async () => {
    try {
      setLoading(true);
      
      // Get Plantoes
      const resPlat = await fetch('/api/plantoes');
      const dataPlat = await resPlat.json();
      setPlantoes(dataPlat);
      if (dataPlat.length > 0 && !activeProjectQR) {
        setActiveProjectQR(dataPlat[0]);
      }

      // Get enriched Frequencies from server (real-time stream)
      const resFreq = await fetch('/api/frequencias');
      const dataFreq = await resFreq.json();
      
      // Sort newest check-ins first
      dataFreq.sort((a: any, b: any) => {
        if (a.data !== b.data) return b.data.localeCompare(a.data);
        return b.horario_checkin.localeCompare(a.horario_checkin);
      });
      setFrequencies(dataFreq);

    } catch (err) {
      console.error('Falha ao carregar Painel do Gestor:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagerData();
    // Real-time interval simulator (polling every 5 seconds for live status)
    const interval = setInterval(fetchManagerData, 5000);
    return () => clearInterval(interval);
  }, [simulatedTimeTrigger]);

  const handleOpenAlteration = (record: any) => {
    setEditingRecord(record);
    setNewStatus(record.status);
    setAlterationReason('');
    setModalError(null);
    setModalSuccess(null);
  };

  const handleSaveAlteration = async () => {
    if (!alterationReason.trim()) {
      setModalError('O motivo da alteração é estritamente obrigatório.');
      return;
    }
    setModalError(null);
    try {
      const res = await fetch(`/api/frequencias/${editingRecord.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          observacao: alterationReason,
          alterado_por: user.apelido,
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || 'Erro na alteração manual.');
      }

      setModalSuccess('Frequência ajustada e registrada em Auditoria com sucesso!');
      setTimeout(() => {
        setEditingRecord(null);
        setModalSuccess(null);
      }, 2000);
      fetchManagerData();
    } catch (err: any) {
      setModalError(err.message || 'Falha ao salvar modificação.');
    }
  };

  // Filter checklist
  const filteredFreqs = frequencies.filter(f => {
    const query = searchQuery.toLowerCase();
    const corrName = (f.corretor_nome || '').toLowerCase();
    const corrEmail = (f.corretor_email || '').toLowerCase();
    const projName = (f.plantao_nome || '').toLowerCase();
    const managerName = (f.gerente || '').toLowerCase();

    const matchesSearch = corrName.includes(query) || corrEmail.includes(query) || projName.includes(query) || managerName.includes(query);
    const matchesFilter = statusFilter === 'TODO' || f.status === statusFilter;

    return matchesSearch && matchesFilter;
  });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'VALIDADO':
        return 'bg-emerald-100 text-emerald-800 border-emerald-350 dark:bg-emerald-950/40 dark:text-emerald-300';
      case 'ABAIXO DA RISCA':
        return 'bg-amber-100 text-amber-800 border-amber-350 dark:bg-amber-950/40 dark:text-amber-300';
      case 'FORA DO HORÁRIO':
        return 'bg-rose-100 text-rose-800 border-rose-350 dark:bg-rose-950/40 dark:text-rose-300';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-300';
    }
  };

  // Stats computed on active filtered set
  const totalCheckedIn = frequencies.length;
  const valCount = frequencies.filter(p => p.status === 'VALIDADO').length;
  const belowCount = frequencies.filter(p => p.status === 'ABAIXO DA RISCA').length;
  const outCount = frequencies.filter(p => p.status === 'FORA DO HORÁRIO').length;

  return (
    <div className="space-y-6">
      
      {/* HEADER SUMMARY FLAGS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-150 p-4 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Total de Check-ins</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-slate-150">{totalCheckedIn}</span>
          </div>
          <div className="p-2.5 bg-sky-50 dark:bg-sky-950/30 rounded-lg text-sky-600">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 p-4 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Validados (No Prazo)</span>
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{valCount}</span>
          </div>
          <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 p-4 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Abaixo da Risca</span>
            <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">{belowCount}</span>
          </div>
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-600">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-150 p-4 rounded-xl shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 font-medium block">Fora do Horário</span>
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400">{outCount}</span>
          </div>
          <div className="p-2.5 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-rose-600">
            <TrendingUp className="w-5 h-5 text-rose-500" />
          </div>
        </div>
      </div>

      {/* DYNAMIC QR CODE DISPLAY TO BROKERS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-5 rounded-xl">
        <div className="flex flex-col md:flex-row gap-5 items-center">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
              <QrCode className="w-5 h-5 text-teal-605" />
              <h3>Gerador de QR Code do Plantão</h3>
            </div>
            <p className="text-xs text-slate-505 leading-relaxed">
              Exiba esta tela no computador ou totem físico do plantão de vendas. Os corretores posicionados no local poderão apontar a câmera do celular para efetuar o check-in automático instantâneo com verificação de coordenadas.
            </p>
            
            <div className="pt-2 max-w-sm">
              <label className="text-[10px] font-bold text-slate-400 block mb-1">Selecione o Plantão:</label>
              <select
                value={activeProjectQR?.id || ''}
                onChange={(e) => {
                  const selected = plantoes.find(p => p.id === e.target.value);
                  if (selected) setActiveProjectQR(selected);
                }}
                className="w-full bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-850 rounded px-2.5 py-1.5"
              >
                {plantoes.map(p => (
                  <option key={p.id} value={p.id}>{p.nome_projeto} ({p.ativo ? 'Ativo' : 'Inativo'})</option>
                ))}
              </select>
            </div>
          </div>

          {activeProjectQR && (
            <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-dashed border-slate-250 dark:border-slate-850 rounded-xl flex flex-col items-center">
              <span className="text-[10px] font-bold text-slate-400 mb-2">{activeProjectQR.nome_projeto.toUpperCase()}</span>
              
              {/* Load real life SVG standard QR Code generator from QRServer api */}
              <div className="bg-white p-2.5 rounded-lg border">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(activeProjectQR.qr_code)}`}
                  alt="QR Code"
                  referrerPolicy="no-referrer"
                  className="w-36 h-36 object-contain"
                />
              </div>

              <div className="text-[10px] font-mono text-center font-bold text-slate-650 bg-white dark:bg-slate-900 border px-3.5 py-1 rounded-full mt-2.5 shadow-2xs">
                QR Code: {activeProjectQR.qr_code}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MONITORAMENTO EM TEMPO REAL */}
      <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        
        {/* Table Filters header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-805 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 animate-pulse" /> Monitoramento de Plantão em Tempo Real
            </h3>
            <span className="text-[10px] text-slate-401">Atualiza automaticamente com base no banco de dados.</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar corretor, plantão, gerente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white dark:bg-slate-950 border text-xs rounded pl-8 pr-3 py-1.5 w-full sm:w-60 outline-none focus:border-teal-500 text-slate-800 dark:text-slate-200"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-white dark:bg-slate-950 border text-xs rounded px-2.5 py-1.5 text-slate-705 dark:text-slate-250 outline-none"
              >
                <option value="TODO">Filtro: Todos</option>
                <option value="VALIDADO">VALIDADO</option>
                <option value="ABAIXO DA RISCA">ABAIXO DA RISCA</option>
                <option value="FORA DO HORÁRIO">FORA DO HORÁRIO</option>
                <option value="AGUARDANDO VALIDAÇÃO">AGUARDANDO VALIDAÇÃO</option>
              </select>
            </div>
            
            <button 
              onClick={fetchManagerData}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 shadow-2xs"
              title="Recarregar manual"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {filteredFreqs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Nenhum check-in registrado para os filtros especificados no dia de hoje.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-405 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Corretor</th>
                  <th className="p-3">Data/Horário</th>
                  <th className="p-3">Projeto / Planta</th>
                  <th className="p-3">Distância</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Gestor Responsável</th>
                  <th className="p-3">Modificado Por</th>
                  <th className="p-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredFreqs.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="p-3 font-semibold">
                      <div>{f.corretor_nome}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{f.corretor_email}</div>
                    </td>
                    <td className="p-3 font-mono">
                      <div>{f.data}</div>
                      <div className="text-[10px] text-slate-400">{f.horario_checkin}</div>
                    </td>
                    <td className="p-3 font-medium">{f.plantao_nome}</td>
                    <td className="p-3 font-mono text-slate-500">
                      <span className={f.distancia_metros > 50 ? 'text-rose-600 font-bold' : ''}>
                        {f.distancia_metros}m
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusStyle(f.status)}`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-600 dark:text-slate-400">{f.gerente || 'Pardal'}</td>
                    <td className="p-3 text-[11px] text-slate-450 italic">
                      {f.alterado_por ? (
                        <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                          Ajustado por {f.alterado_por}
                          <p className="text-[9px] text-slate-400 truncate max-w-[120px]" title={f.observacao}>{f.observacao}</p>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleOpenAlteration(f)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 px-2.5 py-1.5 rounded hover:bg-teal-100 transition"
                      >
                        <Edit3 className="w-3 h-3" /> Alterar Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ALTERATION MANUAL MODAL MODIFIES DATA OR STATUS */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden anim-scale-up text-slate-800 dark:text-slate-200">
            
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-950 text-white flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-teal-405" /> Ajustar Presença Manual
              </h4>
              <button 
                onClick={() => setEditingRecord(null)}
                className="hover:text-slate-300 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <div className="p-5 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded text-xs leading-relaxed space-y-1">
                <div>Corretor: <b className="text-slate-700 dark:text-slate-300">{editingRecord.corretor_nome}</b></div>
                <div>Plantão: <span>{editingRecord.plantao_nome}</span></div>
                <div>Horário Orig.: <span>{editingRecord.horario_checkin}</span></div>
                <div>Status Atual: <b className="text-rose-600">{editingRecord.status}</b></div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-505 block mb-1">Novo Status Desejado:</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as FrequenciaStatus)}
                  className="w-full bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-850 rounded px-2.5 py-2"
                >
                  <option value="VALIDADO">VALIDADO (Verde - No Prazo)</option>
                  <option value="ABAIXO DA RISCA">ABAIXO DA RISCA (Amarelo - Concessão)</option>
                  <option value="FORA DO HORÁRIO">FORA DO HORÁRIO (Vermelho)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-505 block mb-1">Motivo da Alteração (Obrigatório / Salva na Auditoria):</label>
                <textarea
                  value={alterationReason}
                  onChange={(e) => setAlterationReason(e.target.value)}
                  placeholder="Informe detalhadamente por que está alterando a frequência (ex: corretor de plantão no cartório, problemas técnicos no sensor de geolocalização)..."
                  className="w-full h-24 bg-slate-50 dark:bg-slate-950 text-xs border border-slate-200 dark:border-slate-850 rounded px-2.5 py-2 resize-none outline-none focus:border-teal-500"
                />
              </div>

              {/* Feedbacks inside Modal */}
              {modalError && (
                <div className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/20 p-2.5 rounded border border-rose-200">
                  ⚠️ {modalError}
                </div>
              )}
              {modalSuccess && (
                <div className="text-xs text-emerald-800 bg-emerald-50 dark:bg-emerald-950/10 p-2.5 rounded border border-emerald-200">
                  🎉 {modalSuccess}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2 text-xs">
              <button
                onClick={() => setEditingRecord(null)}
                className="bg-white hover:bg-slate-150 border border-slate-200 hover:border-slate-300 dark:bg-slate-850 text-slate-600 dark:text-slate-350 px-3 py-1.5 rounded transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveAlteration}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-1.5 rounded transition shadow-xs"
              >
                Confirmar Alteração
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
