/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Layers, 
  Calendar, 
  Award, 
  BarChart, 
  Activity, 
  Download, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  RefreshCw
} from 'lucide-react';

interface ReportsViewProps {
  simulatedTimeTrigger: number;
}

type ReportSubTab = 'DIARIO' | 'HIERARQUICO' | 'SEMANAL' | 'SORTEIO' | 'LOPES_DIARIO';

export default function ReportsView({ simulatedTimeTrigger }: ReportsViewProps) {
  const [activeTab, setActiveTab] = useState<ReportSubTab>('DIARIO');
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [diarioRep, setDiarioRep] = useState<any>(null);
  const [hierarquicoRep, setHierarquicoRep] = useState<any>(null);
  const [semanalRep, setSemanalRep] = useState<any>(null);
  const [sorteioRep, setSorteioRep] = useState<any[]>([]);
  const [lopesRep, setLopesRep] = useState<any>(null);

  const fetchReportsData = async () => {
    try {
      setLoading(true);

      const [resD, resH, resS, resDraw, resL] = await Promise.all([
        fetch('/api/reports/diario'),
        fetch('/api/reports/hierarquico'),
        fetch('/api/reports/semanal'),
        fetch('/api/reports/sorteio'),
        fetch('/api/reports/lopes')
      ]);

      setDiarioRep(await resD.json());
      setHierarquicoRep(await resH.json());
      setSemanalRep(await resS.json());
      setSorteioRep(await resDraw.json());
      setLopesRep(await resL.json());

    } catch (err) {
      console.error('Falha ao compilar relatórios:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [activeTab, simulatedTimeTrigger]);

  const printReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* REPORTS NAV SUBTABS */}
      <div className="flex flex-wrap gap-2 border-b border-slate-105 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('DIARIO')}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            activeTab === 'DIARIO'
              ? 'bg-slate-900 dark:bg-slate-150 text-white dark:text-slate-900'
              : 'text-slate-505 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" /> 1. Relatório Diário
        </button>

        <button
          onClick={() => setActiveTab('HIERARQUICO')}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            activeTab === 'HIERARQUICO'
              ? 'bg-slate-900 dark:bg-slate-150 text-white dark:text-slate-900'
              : 'text-slate-505 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Layers className="w-4 h-4" /> 2. Relatório Hierárquico
        </button>

        <button
          onClick={() => setActiveTab('SEMANAL')}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            activeTab === 'SEMANAL'
              ? 'bg-slate-900 dark:bg-slate-150 text-white dark:text-slate-900'
              : 'text-slate-505 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" /> 3. Relatório Semanal (Elegibilidade)
        </button>

        <button
          onClick={() => setActiveTab('SORTEIO')}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            activeTab === 'SORTEIO'
              ? 'bg-slate-900 dark:bg-slate-150 text-white dark:text-slate-900'
              : 'text-slate-505 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Award className="w-4 h-4" /> 4. Relatório de Sorteios
        </button>

        <button
          onClick={() => setActiveTab('LOPES_DIARIO')}
          className={`flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-lg transition ${
            activeTab === 'LOPES_DIARIO'
              ? 'bg-slate-900 dark:bg-slate-150 text-white dark:text-slate-900'
              : 'text-slate-505 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <BarChart className="w-4 h-4" /> 5. Relatório Lopes Diário
        </button>
      </div>

      {/* HEADER CONTROL ACTIONS */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Activity className="w-4.5 h-4.5 text-teal-604" /> 
          Módulo de Exportação Lopes & Auditoria Fiscal
        </h3>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchReportsData}
            title="Recarregar"
            className="p-2 bg-slate-50 dark:bg-slate-850 hover:bg-slate-150 rounded border text-slate-600 dark:text-slate-350"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={printReport}
            className="flex items-center gap-1.5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold px-3.5 py-1.5 rounded text-xs transition"
          >
            <Download className="w-3.5 h-3.5" /> Imprimir Relatório (PDF)
          </button>
        </div>
      </div>

      {loading && (
        <div className="p-12 text-center text-xs text-slate-400">
          Compilando e gerando estatísticas de presenças do servidor corporativo...
        </div>
      )}

      {/* RENDER ACTIVE TAB CODES */}

      {/* 1. REPORT DIARIO OUTs */}
      {!loading && activeTab === 'DIARIO' && diarioRep && (
        <div className="space-y-6 select-none">
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border-2 border-emerald-300 p-4 rounded-xl text-center">
              <span className="text-xs text-emerald-800 dark:text-emerald-300 font-bold block">VALIDADOS</span>
              <span className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">{diarioRep.totals.validado}</span>
            </div>
            <div className="bg-amber-50 dark:bg-amber-955/20 border-2 border-amber-300 p-4 rounded-xl text-center">
              <span className="text-xs text-amber-800 dark:text-amber-300 font-bold block">ABAIXO DA RISCA</span>
              <span className="text-3xl font-extrabold text-amber-700 dark:text-amber-400">{diarioRep.totals.abaixo_da_risca}</span>
            </div>
            <div className="bg-rose-50 dark:bg-rose-955/20 border-2 border-rose-300 p-4 rounded-xl text-center">
              <span className="text-xs text-rose-800 dark:text-rose-300 font-bold block">FORA DO HORÁRIO</span>
              <span className="text-3xl font-extrabold text-rose-700 dark:text-rose-400">{diarioRep.totals.fora_do_horario}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-850 border p-4 rounded-xl text-center">
              <span className="text-xs text-slate-454 block font-bold">AGUARDANDO</span>
              <span className="text-3xl font-extrabold text-slate-700 dark:text-slate-300">{diarioRep.totals.aguardando_validacao}</span>
            </div>
            <div className="bg-slate-900 border p-4 rounded-xl text-center text-white">
              <span className="text-xs text-slate-300 block font-bold">TOTAL PRESENTES</span>
              <span className="text-3xl font-extrabold text-teal-400">{diarioRep.totals.presentesCount}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-2">
            
            {/* Presentes de Hoje */}
            <div className="bg-white dark:bg-slate-900 border border-slate-105 rounded-xl overflow-hidden shadow-xs">
              <div className="p-4 border-b bg-slate-50/50 dark:bg-slate-850">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-205 flex items-center gap-1">
                  🟢 Corretores Presentes Hoje ({diarioRep.presentes.length})
                </span>
              </div>
              {diarioRep.presentes.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">Nenhum corretor presente hoje neste plantão.</div>
              ) : (
                <div className="divide-y max-h-[300px] overflow-y-auto">
                  {diarioRep.presentes.map((p: any) => (
                    <div key={p.id} className="p-3 hover:bg-slate-50/50 flex items-center justify-between text-xs gap-3">
                      <div>
                        <div className="font-bold text-slate-700 dark:text-slate-350">{p.corretor_nome}</div>
                        <div className="text-[10px] text-slate-400">{p.plantao_nome}</div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          p.status === 'VALIDADO' ? 'bg-emerald-100 text-emerald-800' : p.status === 'ABAIXO DA RISCA' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>{p.status}</span>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.horario_checkin} | {p.distancia}m</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ausentes de Hoje */}
            <div className="bg-white dark:bg-slate-900 border border-slate-105 rounded-xl overflow-hidden shadow-xs">
              <div className="p-4 border-b bg-slate-50/50 dark:bg-slate-850">
                <span className="text-xs font-bold text-slate-802 dark:text-slate-205 flex items-center gap-1">
                  ⚫ Corretores Ausentes Hoje ({diarioRep.ausentes.length})
                </span>
              </div>
              {diarioRep.ausentes.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">100% de presença! Nenhum corretor ausente.</div>
              ) : (
                <div className="divide-y max-h-[300px] overflow-y-auto">
                  {diarioRep.ausentes.map((a: any) => (
                    <div key={a.id} className="p-3 hover:bg-slate-50/50 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold text-slate-700 dark:text-slate-300">{a.apelido}</div>
                        <div className="text-[10px] text-slate-400">Gerente: {a.gerente} | {a.diretor}</div>
                      </div>
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">AUSENTE</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* 2. REPORT HIERARQUICO TREE */}
      {!loading && activeTab === 'HIERARQUICO' && hierarquicoRep && (
        <div className="bg-white dark:bg-slate-900 border p-5 rounded-xl space-y-6">
          <div className="border-b pb-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Arvóre Organizacional de Hierárquica</h4>
            <span className="text-[10px] text-slate-401">Diretoria Geral → Gerente Clínico → Corretores Associados Lopes</span>
          </div>

          <div className="space-y-6">
            {Object.keys(hierarquicoRep).length === 0 ? (
              <div className="text-center p-6 text-xs text-slate-405">Nenhum corretor cadastrado para renderizar a árvore.</div>
            ) : (
              Object.keys(hierarquicoRep).map((diretor) => (
                <div key={diretor} className="border border-slate-150 rounded-lg p-4 bg-slate-50/50 dark:bg-slate-950/40">
                  <div className="text-sm font-black text-teal-800 dark:text-teal-400 flex items-center gap-1.5 uppercase">
                    👑 Diretoria: {diretor}
                  </div>
                  
                  <div className="mt-4 ml-4 pl-4 border-l-2 border-slate-200 dark:border-slate-800 space-y-4">
                    {Object.keys(hierarquicoRep[diretor]).map((gerente) => (
                      <div key={gerente} className="space-y-1.5">
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          🗂️ Gerente de Plantão: {gerente}
                        </div>
                        
                        <div className="ml-4 pl-4 border-l border-dashed border-slate-300 dark:border-slate-800 space-y-1">
                          {hierarquicoRep[diretor][gerente].map((corr: any) => (
                            <div key={corr.id} className="text-xs flex items-center justify-between bg-white dark:bg-slate-900 border p-2 rounded max-w-lg shadow-3xs">
                              <span className="font-semibold text-slate-651 dark:text-slate-300">💼 {corr.apelido}</span>
                              <span className="text-[10px] font-mono text-slate-400">{corr.email} ({corr.ativo ? 'Ativo' : 'Inativo'})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 3. REPORT SEMANAL */}
      {!loading && activeTab === 'SEMANAL' && semanalRep && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Assiduidade Semanal & Elegibilidade Sáb/Dom</h4>
              <p className="text-[10px] text-slate-405 mt-0.5">Semana útil corrente: {semanalRep.periodo}</p>
            </div>
            <span className="text-[11px] bg-slate-200 dark:bg-slate-800 font-mono px-2.5 py-1 rounded font-bold">Seg a Sex</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 font-bold uppercase border-b text-slate-400">
                  <th className="p-3">Corretor</th>
                  <th className="p-3">Gestor / Diretoria</th>
                  <th className="p-3">Dias de Presença Úteis</th>
                  <th className="p-3">Datas Presença</th>
                  <th className="p-3">Elegível Finais de Semana</th>
                </tr>
              </thead>
              <tbody className="divide-y text-slate-700 dark:text-slate-300">
                {semanalRep.report.map((r: any) => (
                  <tr key={r.corretor_id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                    <td className="p-3 font-semibold">{r.apelido}</td>
                    <td className="p-3">
                      <div>G: {r.gerente}</div>
                      <div className="text-[10px] text-slate-400">{r.diretor}</div>
                    </td>
                    <td className="p-3">
                      <span className={`text-sm font-bold ${r.presencas_uteis >= 3 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {r.presencas_uteis}
                      </span> / 5 dias
                    </td>
                    <td className="p-3 max-w-sm truncate gap-1 text-[11px]" title={r.datas_presenca.join(', ')}>
                      {r.datas_presenca.length === 0 ? (
                        <span className="text-rose-500 italic">Sem check-ins na semana útil</span>
                      ) : (
                        r.datas_presenca.map((d: string) => (
                          <div key={d} className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 inline-block px-1.5 py-0.2 rounded mr-1 mb-1 font-mono">{d.slice(5, 10)}</div> // show only date/time short format
                        ))
                      )}
                    </td>
                    <td className="p-3 font-bold">
                      {r.elegivel_fim_de_semana ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200">
                          🟢 LIBERADO (Ok)
                        </span>
                      ) : (
                        <span className="text-rose-800 bg-rose-50 px-2 py-1 rounded-full border border-rose-200">
                          🔴 BLOQUEADO (Abaixo da Risca)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. REPORT SORTEIOS LIST */}
      {!loading && activeTab === 'SORTEIO' && (
        <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
          <div className="p-4 border-b">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-401">Extrato Geral de Classificação de Sorteio</h4>
          </div>

          {sorteioRep.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">Nenhum sorteio registrado no histórico do banco de dados ainda.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-850 text-slate-400 font-bold uppercase border-b">
                    <th className="p-3">Data</th>
                    <th className="p-3">Plantão Projeto</th>
                    <th className="p-3">Corretor Contemplado</th>
                    <th className="p-3">Gerência / Diretoria</th>
                    <th className="p-3 text-center">Colocação no Plantão</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-700 dark:text-slate-300">
                  {sorteioRep.map((s: any) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                      <td className="p-3 font-semibold font-mono">{s.data}</td>
                      <td className="p-3 text-slate-800 dark:text-slate-100 font-bold">{s.plantao_nome}</td>
                      <td className="p-3 font-semibold text-teal-605">{s.corretor_nome}</td>
                      <td className="p-3">
                        G: {s.gerente} | {s.diretor}
                      </td>
                      <td className="p-3 text-center font-bold">
                        <span className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-701 px-3 py-1 rounded font-extrabold text-sm border">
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
      )}

      {/* 5. RELATORIO LOPES DIARIO */}
      {activeTab === 'LOPES_DIARIO' && lopesRep && (
        <div className="space-y-6 select-none">
          
          <div className="bg-slate-950 text-white rounded-xl p-6 relative overflow-hidden border border-slate-800 shadow-lg">
            {/* Visual glow backgrounds */}
            <div className="absolute right-0 top-0 bottom-0 w-32 bg-teal-500/10 blur-xl pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-teal-400 font-bold text-xs uppercase tracking-wider block">Relatório Consolidado Lopes Geral</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Frequência Global Ativa de Vendas</span>
                <span className="text-3xl font-extrabold text-white mt-1.5 block">Brasil Lopes Prime</span>
              </div>

              <div className="flex gap-6">
                <div className="text-center py-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-semibold">Total Geral Ativos</span>
                  <span className="text-2xl font-black text-white">{lopesRep.totalGeral.total} CORRETORES</span>
                </div>
                <div className="text-center py-1 border-l pl-6 border-slate-800">
                  <span className="text-[10px] text-teal-401 uppercase tracking-widest block font-semibold">Presentes Hoje</span>
                  <span className="text-2xl font-black text-teal-400">{lopesRep.totalGeral.presentes}</span>
                </div>
                <div className="text-center py-1 border-l pl-6 border-slate-800">
                  <span className="text-[10px] text-amber-401 uppercase tracking-widest block font-semibold">Taxa de Conversão Presença</span>
                  <span className="text-2xl font-black text-white">{lopesRep.totalGeral.taxa_presenca}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Total por Diretoria */}
            <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
              <div className="p-4 border-b bg-slate-50 dark:bg-slate-850">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-205 uppercase tracking-wide">Frequência Por Diretoria</h5>
              </div>
              <div className="p-4 space-y-4">
                {Object.keys(lopesRep.porDiretoria).map(diretoria => {
                  const dData = lopesRep.porDiretoria[diretoria];
                  const dPercent = dData.total > 0 ? ((dData.presentes / dData.total) * 100).toFixed(0) : '0';
                  return (
                    <div key={diretoria} className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span>♛ {diretoria}</span>
                        <span>{dData.presentes} presentes / {dData.total} corretores ({dPercent}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${dPercent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Total por Gerente */}
            <div className="bg-white dark:bg-slate-900 border rounded-xl overflow-hidden shadow-xs">
              <div className="p-4 border-b bg-slate-50 dark:bg-slate-850">
                <h5 className="text-xs font-bold text-slate-800 dark:text-slate-250 uppercase tracking-wide">Frequência Por Gerente</h5>
              </div>
              <div className="p-4 space-y-4">
                {Object.keys(lopesRep.porGerente).map(gerente => {
                  const gData = lopesRep.porGerente[gerente];
                  const gPercent = gData.total > 0 ? ((gData.presentes / gData.total) * 100).toFixed(0) : '0';
                  return (
                    <div key={gerente} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span>🗄️ {gerente} <span className="text-[9px] font-normal text-slate-400">({gData.diretor})</span></span>
                        <span>{gData.presentes}/{gData.total} ({gPercent}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: `${gPercent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
