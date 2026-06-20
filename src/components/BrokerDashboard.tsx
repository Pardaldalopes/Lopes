/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  QrCode, 
  Calendar, 
  MapPin, 
  Award, 
  HelpCircle, 
  Camera, 
  RefreshCw,
  Check,
  Navigation
} from 'lucide-react';
import { Corretor, Frequencia, Plantao, Sorteio, FrequenciaStatus } from '../types';

interface BrokerDashboardProps {
  user: {
    id: string;
    email: string;
    apelido: string;
    gerente?: string;
    diretor?: string;
  };
  simulatedTimeTrigger: number;
  latitude: number;
  longitude: number;
  locationLabel: string;
}

export default function BrokerDashboard({ 
  user, 
  simulatedTimeTrigger,
  latitude,
  longitude,
  locationLabel
}: BrokerDashboardProps) {
  const [frequencies, setFrequencies] = useState<Frequencia[]>([]);
  const [plantoes, setPlantoes] = useState<Plantao[]>([]);
  const [sorteios, setSorteios] = useState<Sorteio[]>([]);
  const [loading, setLoading] = useState(false);
  const [todayFreq, setTodayFreq] = useState<Frequencia | null>(null);
  
  // Raffle Countdown states
  const [timeState, setTimeState] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    dateStr: string;
  }>({ hours: 8, minutes: 0, seconds: 0, dateStr: '' });
  
  const [countdownStr, setCountdownStr] = useState('00:00:00');
  const [isBeforeRaffle, setIsBeforeRaffle] = useState(true);

  // Scanner UI States
  const [showScanner, setShowScanner] = useState(false);
  const [scanSuccess, setScanSuccess] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  
  // For Quick Simulator Check-in
  const [selectedSimPlantao, setSelectedSimPlantao] = useState<string>('');
  const [forceLocationValid, setForceLocationValid] = useState(false);

  // Fetch updated records from backend
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Get Plantoes
      const resPlat = await fetch('/api/plantoes');
      const dataPlat = await resPlat.json();
      setPlantoes(dataPlat.filter((p: Plantao) => p.ativo));
      if (dataPlat.length > 0) {
        setSelectedSimPlantao(dataPlat[0].qr_code);
      }

      // Sync simulated time with server
      const resTime = await fetch('/api/simulated-time');
      const dateTimeData = await resTime.json();
      const now = new Date(dateTimeData.resolvedTime);
      const curDateStr = now.toISOString().split('T')[0];

      // Get Frequencies for this broker
      const resFreq = await fetch('/api/frequencias');
      const dataFreq = await resFreq.json();
      const filteredFreq = dataFreq.filter((f: any) => f.corretor_id === user.id);
      setFrequencies(filteredFreq);

      // Find if already signed-in today
      const todayRecord = filteredFreq.find((f: Frequencia) => f.data === curDateStr);
      setTodayFreq(todayRecord || null);

      // Get Sorteios
      const resSorteio = await fetch('/api/sorteios');
      const dataSorteio = await resSorteio.json();
      setSorteios(dataSorteio);

      // Update timer date anchor
      setTimeState({
        hours: now.getHours(),
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
        dateStr: curDateStr
      });

    } catch (err) {
      console.error('Erro ao carregar dados do corretor:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user.id, simulatedTimeTrigger]);

  // Live timer for calculations and countdown updating
  useEffect(() => {
    const timer = setInterval(() => {
      // Advance seconds locally for continuous animation
      setTimeState(prev => {
        let sec = prev.seconds + 1;
        let min = prev.minutes;
        let hr = prev.hours;
        if (sec >= 60) {
          sec = 0;
          min += 1;
        }
        if (min >= 60) {
          min = 0;
          hr += 1;
        }
        if (hr >= 24) {
          hr = 0;
        }

        const currentSeconds = hr * 3600 + min * 60 + sec;
        const raffleTargetSeconds = 8 * 3600 + 46 * 60; // 08:46:00

        if (currentSeconds < raffleTargetSeconds) {
          setIsBeforeRaffle(true);
          const diffSeconds = raffleTargetSeconds - currentSeconds;
          const h = Math.floor(diffSeconds / 3600);
          const m = Math.floor((diffSeconds % 3600) / 60);
          const s = diffSeconds % 60;
          setCountdownStr(
            `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
          );
        } else {
          setIsBeforeRaffle(false);
          setCountdownStr('00:00:00');
        }

        return { ...prev, hours: hr, minutes: min, seconds: sec };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Compute stats
  const activeFrequenciesThisWeekCount = frequencies.filter(f => {
    // Current week Monday to Friday range relative to current simulated date state
    const today = timeState.dateStr ? new Date(timeState.dateStr) : new Date();
    const day = today.getDay();
    const distToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(today);
    mon.setDate(today.getDate() + distToMon);
    const fri = new Date(mon);
    fri.setDate(mon.getDate() + 4);

    const monStr = mon.toISOString().split('T')[0];
    const friStr = fri.toISOString().split('T')[0];

    return f.data >= monStr && f.data <= friStr && (f.status === 'VALIDADO' || f.status === 'ABAIXO DA RISCA');
  }).length;

  const minRequiredPresences = 3;

  // Find My Drawing Standings for today
  const myTodayDrawing = sorteios.find(s => s.corretor_id === user.id && s.data === timeState.dateStr);

  // Perform QR Check-in request
  const handleCheckin = async (qrCodeToScan: string) => {
    setScanError(null);
    setScanSuccess(null);
    try {
      const res = await fetch('/api/frequencias/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          corretor_id: user.id,
          qr_code: qrCodeToScan,
          latitude,
          longitude,
          force_location_valid: forceLocationValid
        }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || body.message || 'Falha desconhecida no check-in');
      }

      setScanSuccess(`Check-in de presença efetuado com sucesso! Status: ${body.frequencia.status}`);
      setTimeout(() => {
        setShowScanner(false);
        setScanSuccess(null);
      }, 3000);
      fetchData();
    } catch (err: any) {
      setScanError(err.message || 'Erro ao conectar ao servidor para check-in.');
    }
  };

  const getStatusBadge = (status: FrequenciaStatus | undefined) => {
    if (!status) {
      return {
        label: 'AGUARDANDO VALIDAÇÃO',
        style: 'bg-slate-100 text-slate-700 border-slate-350 dark:bg-slate-800 dark:text-slate-300',
        icon: <Clock className="w-5 h-5 text-slate-400" />
      };
    }
    switch (status) {
      case 'VALIDADO':
        return {
          label: 'VALIDADO',
          style: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300',
          icon: <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        };
      case 'ABAIXO DA RISCA':
        return {
          label: 'ABAIXO DA RISCA',
          style: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300',
          icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
        };
      case 'FORA DO HORÁRIO':
        return {
          label: 'FORA DO HORÁRIO',
          style: 'bg-rose-100 text-rose-800 border-rose-350 dark:bg-rose-950/40 dark:text-rose-300',
          icon: <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
        };
      default:
        return {
          label: 'AGUARDANDO VALIDAÇÃO',
          style: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
          icon: <Clock className="w-5 h-5 text-slate-400" />
        };
    }
  };

  const todayBadge = getStatusBadge(todayFreq?.status);

  return (
    <div className="space-y-6">
      {/* Broker Profile Greeting Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 rounded-xl shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">Portal do Corretor</div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              Olá, {user.apelido}!
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Email: {user.email} | Gerente: <b>{user.gerente}</b> | Diretoria: <b>{user.diretor}</b>
            </p>
          </div>
          <button 
            onClick={fetchData}
            className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 bg-teal-50 dark:bg-teal-950/20 px-3 py-1.5 rounded-lg border border-teal-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sincronizar Painel
          </button>
        </div>

        {/* Local Checkpoint indicator */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center gap-1 font-mono">
            <Navigation className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            GPS Atual do Teste: {latitude.toFixed(4)}, {longitude.toFixed(4)}
          </span>
          <span className="text-slate-500 italic bg-slate-50 dark:bg-slate-850 px-2 py-0.5 rounded">
            {locationLabel}
          </span>
        </div>
      </div>

      {/* CORE 3 CARDS DASHBOARD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Status do Dia */}
        <div className={`bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-xs border border-slate-200 dark:border-slate-800 flex flex-col justify-between transition border-l-4 ${
          todayFreq 
            ? todayFreq.status === 'VALIDADO' 
              ? 'border-l-emerald-500' 
              : todayFreq.status === 'ABAIXO DA RISCA' 
                ? 'border-l-amber-500' 
                : 'border-l-rose-500'
            : 'border-l-slate-400'
        }`}>
          <div className="p-5">
            <h2 className="text-xs font-bold text-slate-405 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" /> Status do Dia
            </h2>
            <div className="mt-5 flex flex-col items-center">
              <div className="p-2.5 rounded-full bg-slate-50 dark:bg-slate-850 mb-3">
                {todayBadge.icon}
              </div>
              <div className={`px-4 py-1.5 rounded-full text-[11px] font-bold border transition ${todayBadge.style}`}>
                {todayBadge.label}
              </div>
              {todayFreq ? (
                <div className="text-[11px] text-slate-505 font-mono mt-4 space-y-1 text-center">
                  <div>Check-in realizado às <b className="text-slate-800 dark:text-slate-200">{todayFreq.horario_checkin}</b></div>
                  <div className="text-slate-400 text-[10px] italic">Distância do plantão: {todayFreq.distancia_metros}m</div>
                  {todayFreq.observacao && <div className="text-rose-500 text-[10px] max-w-xs">{todayFreq.observacao}</div>}
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 text-center mt-4">
                  Aguardando validação óptica
                </div>
              )}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 px-5 py-2.5 text-[10px] text-slate-400 italic text-center">
            {todayFreq ? 'Controle de Frequência de Hoje Concluído.' : 'Posicione-se no plantão e escaneie o totém QR.'}
          </div>
        </div>

        {/* Card 2: Frequência Semanal */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5">
            <h2 className="text-xs font-bold text-slate-405 uppercase tracking-widest flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-650" /> Frequência Semanal
            </h2>
            <div className="mt-4 space-y-3.5">
              <div className="flex items-end justify-between">
                <div>
                  <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-150">{activeFrequenciesThisWeekCount}</span>
                  <span className="text-slate-400 text-[11px] ml-1">/5 dias úteis</span>
                </div>
                <div className="text-[10px] text-slate-400 text-right">
                  Mínimo: <span className="font-bold text-slate-705 dark:text-slate-300">{minRequiredPresences} presenças</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    activeFrequenciesThisWeekCount >= minRequiredPresences 
                    ? 'bg-blue-600' 
                    : activeFrequenciesThisWeekCount === 0 
                      ? 'bg-slate-300' 
                      : 'bg-amber-500'
                  }`} 
                  style={{ width: `${Math.min((activeFrequenciesThisWeekCount / 5) * 100, 100)}%` }}
                />
              </div>

              {/* Status helper text for weekends */}
              <div className="text-[10px] border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/50 p-2.5 rounded-lg text-slate-500 space-y-1">
                <p className="font-bold text-slate-600 dark:text-slate-400">Escala Final de Semana (Sáb/Dom):</p>
                <p>Obrigatório ter no mínimo <b>3 presenças úteis</b> para poder validar e garantir classificação no Sábado/Domingo.</p>
                <div className="pt-1 flex items-center gap-1.5 font-bold">
                  <span>Elegibilidade:</span>
                  {activeFrequenciesThisWeekCount >= minRequiredPresences ? (
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded text-[9px] border border-emerald-205">🟢 LIBERADO (Ok)</span>
                  ) : (
                    <span className="text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded text-[9px] border border-rose-205">🔴 BLOQUEADO (Abaixo)</span>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800 px-5 py-2.5 text-[10px] text-slate-400 italic text-center">
            Período: Segunda a Sexta corrente da escala semanal.
          </div>
        </div>

        {/* Card 3: Sorteio Autómatico */}
        <div className="bg-slate-905 dark:bg-slate-950 text-white rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
          <div className="p-5">
            <div className="flex justify-between items-center">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                ROLETA LOPES
              </h2>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            
            {isBeforeRaffle ? (
              <div className="mt-4 text-center space-y-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-yellow-500 animate-spin" /> AGUARDANDO LIBERAÇÃO
                </div>
                <div className="text-2xl font-mono font-bold tracking-widest text-red-500 animate-pulse bg-black/50 px-4 py-1.5 rounded-lg inline-block border border-red-900/30">
                  {countdownStr}
                </div>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto leading-normal">
                  Os corretores com check-in e presentes no plantão participam do sorteio de atendimento oficial às <b>08:46</b>.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-center">
                <div className="text-[10px] text-slate-300 font-bold bg-slate-800/80 py-1 rounded">
                  ★ SORTEIO REGISTRADO
                </div>
                {myTodayDrawing ? (
                  <div className="bg-emerald-950/40 border border-emerald-800 p-3 rounded-lg">
                    <p className="text-[10px] text-emerald-300 font-semibold">Sua classificação hoje:</p>
                    <div className="text-3xl font-black text-emerald-400 mt-1">
                      {myTodayDrawing.colocacao}º Colocação
                    </div>
                  </div>
                ) : (
                  <div className="bg-black/20 p-3 rounded-lg text-slate-400 text-[10px] leading-normal">
                    {todayFreq ? (
                      <p>Classificação encerrada. Verifique com a coordenação a listagem geral.</p>
                    ) : (
                      <span className="text-rose-400 font-bold uppercase text-[9px] block">Sem classificação: ausente às 08:46.</span>
                    )}
                  </div>
                )}
                {myTodayDrawing && (
                  <p className="text-[10px] text-slate-400">Projeto: Alpha Tower</p>
                )}
              </div>
            )}
          </div>
          <div className="bg-black/30 border-t border-slate-800 px-5 py-2.5 text-[10px] text-slate-400 italic text-center">
            Classificação automatizada e transparente.
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS - SCAN QR CODE CORE ACTIONS */}
      <div className="bg-slate-550/10 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-6 rounded-xl shadow-xs">
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <QrCode className="w-5 h-5 text-teal-550" /> Validar Minha Presença no Plantão
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Selecione a câmera ou utilize o simulador de proximidade rápido abaixo. Ao validar sua presença, o sistema computará a distância exata em metros e as regras de horário estipuladas.
        </p>

        <div className="mt-5 flex flex-wrap gap-3.5">
          <button 
            disabled={!!todayFreq}
            onClick={() => {
              setShowScanner(!showScanner);
              setIsCameraActive(false);
              setScanError(null);
            }}
            className={`flex items-center gap-2 font-bold px-5 py-3 rounded-lg text-sm transition ${
              todayFreq 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
              : 'bg-teal-600 hover:bg-teal-500 text-white shadow-md'
            }`}
          >
            <QrCode className="w-4 h-4" /> {showScanner ? 'Fechar Painel de Escaneamento' : 'ESCANEAR QR CODE'}
          </button>
        </div>

        {/* SCANNER CONTAINER */}
        {showScanner && (
          <div className="mt-5 bg-white dark:bg-slate-950 p-5 rounded-lg border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 anim-fade-in">
            
            {/* Real Optical Camera Simulator component */}
            <div className="border border-slate-150 dark:border-slate-850 rounded-xl p-4 flex flex-col justify-between bg-slate-50 dark:bg-slate-900">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-teal-600" /> Leitor Óptico de Câmera
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Ative o leitor para usar a câmera do computador ou celular para ler os códigos de folhetos ou totens dos plantões de venda.
                </p>
                
                {isCameraActive ? (
                  <div className="relative aspect-video w-full max-w-sm mx-auto mt-4 rounded-lg bg-black overflow-hidden border-2 border-dashed border-teal-550 flex items-center justify-center">
                    {/* Visual lens alignment guide */}
                    <div className="absolute inset-8 border border-white/40 rounded-lg flex items-center justify-center">
                      <div className="w-32 h-32 border-2 border-teal-400 rounded-md animate-pulse"></div>
                    </div>
                    {/* Simulated active feed text */}
                    <div className="absolute top-2 left-2 bg-rose-650 text-white text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider animate-pulse">
                      Live Video Feed Active
                    </div>
                    <span className="text-xs text-slate-400 text-center px-4">
                      A câmera está transmitindo. Aproxime o QR Code do quadrado central para que a decodificação seja realizada pelo WebRTC.
                    </span>
                  </div>
                ) : (
                  <div className="aspect-video w-full max-w-sm mx-auto mt-4 rounded-lg bg-slate-200 dark:bg-slate-850 flex flex-col items-center justify-center text-center px-4 border">
                    <QrCode className="w-8 h-8 text-slate-405 mb-2" />
                    <span className="text-xs text-slate-505 font-medium">Fluxo óptico de câmera desativado</span>
                    <button 
                      onClick={() => setIsCameraActive(true)}
                      className="mt-3 text-xs bg-slate-800 text-white hover:bg-slate-705 px-3 py-1.5 rounded border font-semibold"
                    >
                      Iniciar Captura de Câmera
                    </button>
                  </div>
                )}
              </div>

              {isCameraActive && (
                <div className="mt-4 border-t border-slate-150 pt-3 flex justify-between items-center">
                  <span className="text-[10px] text-slate-400 italic">Dispositivo integrado ao React Canvas Streamer</span>
                  <button 
                    onClick={() => setIsCameraActive(false)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Desligar Captura
                  </button>
                </div>
              )}
            </div>

            {/* Quick Simulation Scanner */}
            <div className="border border-slate-150 dark:border-slate-850 rounded-xl p-4 flex flex-col justify-between bg-slate-50 dark:bg-slate-900">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <RefreshCw className="w-4 h-4 text-amber-550" /> Simulador de Scan Sem Erro (Recomendado na Demo)
                </h3>
                <p className="text-[11px] text-slate-405 mt-1">
                  Evite problemas de bloqueio de câmera do iframe do navegador. Selecione um dos plantões ativos abaixo e simule a leitura do código QR em 1-clique!
                </p>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Selecione o Plantão de Vendas:</label>
                    <select 
                      value={selectedSimPlantao}
                      onChange={(e) => setSelectedSimPlantao(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-850 text-xs rounded px-2.5 py-2 text-slate-800 dark:text-slate-200 outline-none"
                    >
                      <option value="" disabled>Escolha um projeto...</option>
                      {plantoes.map((p) => (
                        <option key={p.id} value={p.qr_code}>
                          {p.nome_projeto} (Código: {p.qr_code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="forceLoc" 
                      checked={forceLocationValid} 
                      onChange={(e) => setForceLocationValid(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 w-4 h-4"
                    />
                    <label htmlFor="forceLoc" className="text-[11px] font-medium text-slate-600 dark:text-slate-350 cursor-pointer select-none">
                      Ignorar raio de distância do teste GPS (Simular Proximidade Absoluta)
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-150 dark:border-slate-850">
                <button
                  disabled={!selectedSimPlantao || !!todayFreq}
                  onClick={() => handleCheckin(selectedSimPlantao)}
                  className="w-full bg-emerald-600 hover:bg-emerald-555 text-white py-2.5 rounded-lg text-xs font-bold transition shadow-sm"
                >
                  🚀 Simular Leitura do QR Code Selecionado
                </button>
              </div>
            </div>

            {/* ERROR AND SUCCESS FEEDBACK INSIDE SCANNER */}
            {(scanError || scanSuccess) && (
              <div className="col-span-1 md:col-span-2 border-t pt-3">
                {scanError && (
                  <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 text-rose-800 dark:text-rose-300 text-xs p-3.5 rounded-lg flex items-start gap-2">
                    <XCircle className="w-4 h-4 text-rose-600 mt-0.5" />
                    <div>
                      <div className="font-bold">Check-in Bloqueado:</div>
                      <p className="mt-0.5">{scanError}</p>
                    </div>
                  </div>
                )}
                {scanSuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 text-emerald-800 dark:text-emerald-300 text-xs p-3.5 rounded-lg flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5" />
                    <div>
                      <div className="font-bold">Sucesso!</div>
                      <p className="mt-0.5">{scanSuccess}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* TODAY OR PAST HISTORY LOG */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Meus Registros Recentes de Presença (Histórico)
          </h3>
        </div>
        
        {frequencies.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            Nenhum registro de check-in encontrado para esta conta.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-405 font-bold uppercase border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Data</th>
                  <th className="p-3">Horário</th>
                  <th className="p-3">Plantão</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Distância Calculada</th>
                  <th className="p-3">História / Observações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {frequencies.map((f) => {
                  const plat = plantoes.find(p => p.id === f.plantao_id);
                  const badge = getStatusBadge(f.status);
                  return (
                    <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-850">
                      <td className="p-3 font-semibold font-mono">{f.data}</td>
                      <td className="p-3 font-mono">{f.horario_checkin}</td>
                      <td className="p-3 font-medium">{plat ? plat.nome_projeto : 'Desconhecido'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badge.style}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-504">{f.distancia_metros}m</td>
                      <td className="p-3 text-slate-454 max-w-xs truncate" title={f.observacao || f.alterado_por}>
                        {f.alterado_por ? (
                          <span className="text-teal-605 font-medium">Ajustado por {f.alterado_por}: {f.observacao}</span>
                        ) : (
                          f.observacao || '-'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
