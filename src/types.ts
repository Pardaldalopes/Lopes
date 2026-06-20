/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'CORRETOR' | 'GESTOR' | 'ADMINISTRADOR';

export interface Corretor {
  id: string;
  apelido: string;
  email: string;
  senha?: string; // Hidden or removed in public APIs
  gerente: string; // Gestor's apelido or name
  diretor: string; // Diretoria name
  ativo: boolean;
  created_at: string;
}

export interface Gestor {
  id: string;
  apelido: string;
  email: string;
  senha?: string; // Hidden or removed in public APIs
  diretor: string;
  ativo: boolean;
  is_admin?: boolean; // Distinguishes Administrador role
  created_at: string;
}

export interface Plantao {
  id: string;
  nome_projeto: string;
  qr_code: string; // The token/string to match scanned QR code
  latitude: number;
  longitude: number;
  coordenador_1: string;
  coordenador_2: string;
  coordenador_3: string;
  coordenador_4: string;
  ativo: boolean;
}

export type FrequenciaStatus = 'VALIDADO' | 'ABAIXO DA RISCA' | 'FORA DO HORÁRIO' | 'AGUARDANDO VALIDAÇÃO';

export interface Frequencia {
  id: string;
  corretor_id: string;
  plantao_id: string;
  data: string; // Format: YYYY-MM-DD
  horario_checkin: string; // Format: HH:MM:SS
  latitude: number;
  longitude: number;
  distancia_metros: number;
  status: FrequenciaStatus;
  observacao: string;
  alterado_por: string; // Name/Email of Gestor who edited
  created_at: string;
}

export interface Sorteio {
  id: string;
  data: string; // Format: YYYY-MM-DD
  plantao_id: string;
  corretor_id: string;
  colocacao: number;
  created_at: string;
}

export interface Auditoria {
  id: string;
  usuario: string; // Email or name
  acao: string;
  observacao: string;
  created_at: string;
}

// UI & API helper payloads
export interface AuthState {
  user: {
    id: string;
    email: string;
    apelido: string;
    role: UserRole;
    gerente?: string;
    diretor?: string;
  } | null;
  token?: string;
}
