/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Clock, MapPin, User, Sliders, ChevronDown, ChevronUp } from 'lucide-react';

interface SimulatedTimeControlsProps {
  onTimeChanged: () => void;
  onLocationChanged: (lat: number, lng: number, label: string) => void;
}

export default function SimulatedTimeControls({ onTimeChanged, onLocationChanged }: SimulatedTimeControlsProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');
  const [simulatedTime, setSimulatedTime] = useState<string>('');
  const [currentLocationLabel, setCurrentLocationLabel] = useState<string>('Dentro do Raio (Lopes Prime)');

  // Preset location coordinates
  const locationPresets = [
    { label: 'Dentro do Raio (Lopes Prime - Ok)', lat: -23.5615, lng: -46.6620 },
    { label: 'Dentro do Raio (Parque do Vale - Ok)', lat: -23.5828, lng: -46.6815 },
    { label: 'Fora do Raio (+200 metros)', lat: -23.5635, lng: -46.6640 },
    { label: 'Fora do Raio (+5 km)', lat: -23.5999, lng: -46.7200 },
  ];

  // Fetch simulated time state from server
  const fetchTimeState = async () => {
    try {
      const res = await fetch('/api/simulated-time');
      const data = await res.json();
      const date = new Date(data.resolvedTime);
      
      // format date nicely in PT-BR style
      const formatted = date.toLocaleString('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

      setCurrentTimeStr(formatted);
      
      // prepare input value (YYYY-MM-DDTHH:MM)
      // compensate timezone offset
      const tzOffset = date.getTimezoneOffset() * 60000; // in ms
      const localISOTime = new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
      setSimulatedTime(localISOTime);
    } catch (err) {
      console.error('Falha ao sincronizar tempo simulado:', err);
    }
  };

  useEffect(() => {
    fetchTimeState();
    const timer = setInterval(fetchTimeState, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdate = async (timeVal: string | null) => {
    try {
      const targetTime = timeVal ? new Date(timeVal).toISOString() : null;
      await fetch('/api/simulated-time', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time: targetTime }),
      });
      fetchTimeState();
      onTimeChanged();
    } catch (err) {
      console.error('Falha ao atualizar tempo:', err);
    }
  };

  const setPresetTime = (dayOffset: number, hour: number, minute: number, isWeekend = false) => {
    const d = new Date();
    // Monday is index 1, Sunday is 0 etc. Let's force date to a Monday (15-Jun-2026) or Saturday (20-Jun-2026)
    const baseDate = isWeekend ? new Date('2026-06-21T12:00:00-03:00') : new Date('2026-06-16T12:00:00-03:00'); // Tuesday vs Sunday
    
    baseDate.setHours(hour, minute, 0, 0);
    if (dayOffset !== 0) {
      baseDate.setDate(baseDate.getDate() + dayOffset);
    }
    
    // adjust timezone format
    const tzOffset = baseDate.getTimezoneOffset() * 60000;
    const localISOTime = new Date(baseDate.getTime() - tzOffset).toISOString().slice(0, 16);
    setSimulatedTime(localISOTime);
    handleUpdate(localISOTime);
  };

  return (
    <div className="fixed bottom-0 right-0 left-0 md:left-auto md:right-4 md:bottom-4 z-50 max-w-lg mx-auto md:mx-0 bg-slate-900 border border-slate-800 shadow-2xl rounded-t-xl md:rounded-b-xl overflow-hidden text-slate-100">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800 text-xs font-semibold uppercase tracking-wider text-teal-400"
      >
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 animate-pulse text-teal-400" />
          <span>Painel de Simulação de Testes</span>
          <span className="bg-slate-700 text-[10px] text-white px-1.5 py-0.5 rounded-full ml-1">Demo Mode</span>
        </div>
        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
      </button>

      {isOpen && (
        <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Current date indicator */}
          <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2.5">
            <span className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Data/Hora do Sistema:
            </span>
            <span className="font-mono bg-teal-950 text-teal-300 font-semibold px-2 py-0.5 rounded border border-teal-900">
              {currentTimeStr || 'Sincronizando...'}
            </span>
          </div>

          {/* Preset Buttons for easy testing */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Presets Rápidos de Horários (Regras de Negócio)</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => setPresetTime(0, 8, 15)} 
                className="text-left text-[11px] px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded border border-emerald-950 hover:border-emerald-700 text-slate-200 transition"
              >
                🕒 <b className="text-emerald-400">08:15</b> (Validado)
              </button>
              <button 
                onClick={() => setPresetTime(0, 8, 55)} 
                className="text-left text-[11px] px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded border border-amber-950 hover:border-amber-700 text-slate-200 transition"
              >
                🕒 <b className="text-amber-400">08:55</b> (Abaixo da Risca)
              </button>
              <button 
                onClick={() => setPresetTime(0, 10, 30)} 
                className="text-left text-[11px] px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded border border-rose-950 hover:border-rose-700 text-slate-200 transition"
              >
                🕒 <b className="text-rose-400">10:30</b> (Fora do Horário)
              </button>
              <button 
                onClick={() => setPresetTime(0, 9, 30, true)} // Sunday
                className="text-left text-[11px] px-2 py-1.5 bg-slate-800 hover:bg-slate-700 rounded border border-sky-950 hover:border-sky-700 text-slate-200 transition"
              >
                🗓️ <span className="text-sky-300 font-semibold">Fim de Semana (Domingo)</span>
              </button>
            </div>
          </div>

          {/* Time Picker */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Customizar Data e Hora de Check-in</label>
            <div className="flex gap-2">
              <input 
                type="datetime-local" 
                value={simulatedTime}
                onChange={(e) => setSimulatedTime(e.target.value)}
                className="bg-slate-950 text-slate-200 border border-slate-800 rounded px-2.5 py-1.5 text-xs flex-1 outline-none font-mono focus:border-teal-500"
              />
              <button 
                onClick={() => handleUpdate(simulatedTime)}
                className="bg-teal-600 hover:bg-teal-500 text-white font-semibold px-3 py-1.5 rounded text-xs transition"
              >
                Aplicar
              </button>
            </div>
            <div className="flex justify-end">
              <button 
                onClick={() => handleUpdate(null)} 
                className="text-[10px] text-slate-400 hover:text-slate-200 hover:underline"
              >
                Resetar para Hora Real
              </button>
            </div>
          </div>

          {/* Location Picker */}
          <div className="space-y-1.5 border-t border-slate-800 pt-3">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
              <MapPin className="w-3 h-3 text-rose-500" /> Simulação de GPS do Corretor
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {locationPresets.map((loc) => (
                <button
                  key={loc.label}
                  onClick={() => {
                    setCurrentLocationLabel(loc.label);
                    onLocationChanged(loc.lat, loc.lng, loc.label);
                  }}
                  className={`text-left text-[11px] px-2.5 py-1.5 rounded transition border ${
                    currentLocationLabel === loc.label
                      ? 'bg-gradient-to-r from-teal-950 to-emerald-950 text-teal-300 border-teal-500'
                      : 'bg-slate-800 border-slate-700 hover:bg-slate-750 text-slate-300'
                  }`}
                >
                  <div className="font-semibold">{loc.label.split(' (')[0]}</div>
                  <div className="text-[9px] text-slate-400 font-mono italic">
                    {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
