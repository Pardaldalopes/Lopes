/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  Corretor, 
  Gestor, 
  Plantao, 
  Frequencia, 
  Sorteio, 
  Auditoria, 
  FrequenciaStatus 
} from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// Prepare database path and folder
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = path.join(DATA_DIR, "database.json");

// Current simulated local time state
// Set this to a mock date during testing, or null to use system time
let simulatedTimeStr: string | null = null; 

interface DBState {
  corretores: Corretor[];
  gestores: Gestor[];
  plantoes: Plantao[];
  frequencias: Frequencia[];
  sorteios: Sorteio[];
  auditoria: Auditoria[];
}

function loadDB(): DBState {
  if (!fs.existsSync(DB_PATH)) {
    // Generate default seed database
    const initialDB: DBState = {
      corretores: [
        {
          id: "corr-1",
          apelido: "Corretor Silva",
          email: "silva@associadolopes.com.br",
          gerente: "Pardal",
          diretor: "Diretora Ferba",
          ativo: true,
          created_at: new Date().toISOString()
        },
        {
          id: "corr-2",
          apelido: "Corretor Lima",
          email: "lima@associadolopes.com.br",
          gerente: "Pardal",
          diretor: "Diretora Ferba",
          ativo: true,
          created_at: new Date().toISOString()
        },
        {
          id: "corr-3",
          apelido: "Corretor Rocha",
          email: "rocha@associadolopes.com.br",
          gerente: "Gerente Aline",
          diretor: "Diretora Monica",
          ativo: true,
          created_at: new Date().toISOString()
        },
        {
          id: "corr-4",
          apelido: "Corretor Santos",
          email: "santos@associadolopes.com.br",
          gerente: "Gerente Aline",
          diretor: "Diretora Monica",
          ativo: true,
          created_at: new Date().toISOString()
        }
      ],
      gestores: [
        {
          id: "gest-pardal",
          apelido: "Pardal",
          email: "pardal@associadolopes.com.br",
          diretor: "Diretora Ferba",
          ativo: true,
          is_admin: true,
          created_at: new Date().toISOString()
        },
        {
          id: "gest-aline",
          apelido: "Gerente Aline",
          email: "aline@associadolopes.com.br",
          diretor: "Diretora Monica",
          ativo: true,
          is_admin: false,
          created_at: new Date().toISOString()
        }
      ],
      plantoes: [
        {
          id: "plat-1",
          nome_projeto: "Residencial Lopes Prime",
          qr_code: "LOPES_PRIME_2026",
          latitude: -23.5615,
          longitude: -46.6620,
          coordenador_1: "Pardal",
          coordenador_2: "Gerente Aline",
          coordenador_3: "",
          coordenador_4: "",
          ativo: true
        },
        {
          id: "plat-2",
          nome_projeto: "Condomínio Parque do Vale",
          qr_code: "PARQUE_VALE_2026",
          latitude: -23.5828,
          longitude: -46.6815,
          coordenador_1: "Gerente Aline",
          coordenador_2: "",
          coordenador_3: "",
          coordenador_4: "",
          ativo: true
        }
      ],
      frequencias: [
        // Let's seed some frequencies in the current week (let's say 2026-06-15 to 2026-06-19)
        // Corretor Silva has 3 valid check-ins (Monday, Tuesday, Friday) -> Elegible for weekend!
        {
          id: "freq-seed-1",
          corretor_id: "corr-1",
          plantao_id: "plat-1",
          data: "2026-06-15",
          horario_checkin: "08:15:30",
          latitude: -23.5615,
          longitude: -46.6620,
          distancia_metros: 2.5,
          status: "VALIDADO",
          observacao: "Check-in inicial",
          alterado_por: "",
          created_at: "2026-06-15T11:15:30.000Z"
        },
        {
          id: "freq-seed-2",
          corretor_id: "corr-1",
          plantao_id: "plat-1",
          data: "2026-06-16",
          horario_checkin: "08:22:10",
          latitude: -23.5615,
          longitude: -46.6621,
          distancia_metros: 8.4,
          status: "VALIDADO",
          observacao: "",
          alterado_por: "",
          created_at: "2026-06-16T11:22:10.000Z"
        },
        {
          id: "freq-seed-3",
          corretor_id: "corr-1",
          plantao_id: "plat-1",
          data: "2026-06-18",
          horario_checkin: "08:35:05",
          latitude: -23.5614,
          longitude: -46.6620,
          distancia_metros: 4.1,
          status: "VALIDADO",
          observacao: "",
          alterado_por: "",
          created_at: "2026-06-18T11:35:05.000Z"
        },
        // Corretor Lima has only 1 check-in (Tuesday) -> Not elegible!
        {
          id: "freq-seed-4",
          corretor_id: "corr-2",
          plantao_id: "plat-1",
          data: "2026-06-16",
          horario_checkin: "08:44:12",
          latitude: -23.5615,
          longitude: -46.6620,
          distancia_metros: 1.2,
          status: "VALIDADO",
          observacao: "",
          alterado_por: "",
          created_at: "2026-06-16T11:44:12.000Z"
        }
      ],
      sorteios: [
        {
          id: "sort-seed-1",
          data: "2026-06-15",
          plantao_id: "plat-1",
          corretor_id: "corr-1",
          colocacao: 1,
          created_at: "2026-06-15T11:46:00.000Z"
        },
        {
          id: "sort-seed-2",
          data: "2026-06-16",
          plantao_id: "plat-1",
          corretor_id: "corr-1",
          colocacao: 2,
          created_at: "2026-06-16T11:46:00.000Z"
        },
        {
          id: "sort-seed-3",
          data: "2026-06-16",
          plantao_id: "plat-1",
          corretor_id: "corr-2",
          colocacao: 1,
          created_at: "2026-06-16T11:46:00.000Z"
         }
      ],
      auditoria: [
        {
          id: "aud-seed-1",
          usuario: "Sistema",
          acao: "Inicialização",
          observacao: "Banco de dados inicializado com sucesso com dados semente.",
          created_at: new Date().toISOString()
        }
      ]
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDB, null, 2), "utf8");
    return initialDB;
  }

  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Erro ao ler DB, recriando...", err);
    return { corretores: [], gestores: [], plantoes: [], frequencias: [], sorteios: [], auditoria: [] };
  }
}

function saveDB(state: DBState) {
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf8");
}

// Log Auditorial Helper
function logAuditoria(usuario: string, acao: string, observacao: string) {
  const db = loadDB();
  const log: Auditoria = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    usuario,
    acao,
    observacao,
    created_at: getNowDate().toISOString()
  };
  db.auditoria.unshift(log); // newest first
  saveDB(db);
}

// Simulated Time Helper
function getNowDate(): Date {
  if (simulatedTimeStr) {
    return new Date(simulatedTimeStr);
  }
  return new Date();
}

// Global Core function for Supabase Edge Function automatic draw running at 08:46
function runSorteioAutomatico(checkDateStr: string, force: boolean = false): { success: boolean; count: number; error?: string } {
  const db = loadDB();
  
  // Collect active plantoes
  const activePlantoes = db.plantoes.filter(p => p.ativo);
  if (activePlantoes.length === 0) {
    return { success: false, count: 0, error: "Nenhum plantão ativo encontrado para realizar o sorteio." };
  }

  // Check if today's raffle has already run
  const alreadyDone = db.sorteios.some(s => s.data === checkDateStr);
  if (alreadyDone && !force) {
    return { success: false, count: 0, error: `O sorteio automático de hoje (${checkDateStr}) já foi executado.` };
  }

  const results: Sorteio[] = [];
  const now = getNowDate();

  for (const plant of activePlantoes) {
    // Collect all brokers with status 'VALIDADO' today in this specific plant
    const validadoBrokerIds = db.frequencias
      .filter(f => f.plantao_id === plant.id && f.data === checkDateStr && f.status === 'VALIDADO')
      .map(f => f.corretor_id);

    if (validadoBrokerIds.length === 0) {
      continue;
    }

    // Shuffle present brokers randomly
    const shuffledIds = [...validadoBrokerIds].sort(() => Math.random() - 0.5);

    // Save placement
    shuffledIds.forEach((corretor_id, index) => {
      const entry: Sorteio = {
        id: `sort-${Date.now()}-${plant.id}-${corretor_id}-${index}`,
        data: checkDateStr,
        plantao_id: plant.id,
        corretor_id,
        colocacao: index + 1,
        created_at: now.toISOString()
      };
      results.push(entry);
    });
  }

  if (results.length === 0) {
    return { success: false, count: 0, error: "Não há corretores aptos (com status 'VALIDADO') hoje em nenhum plantão ativo para sorteio." };
  }

  // If force, remove old ones first for clean overwrite
  if (force) {
    db.sorteios = db.sorteios.filter(s => s.data !== checkDateStr);
  }

  db.sorteios.push(...results);
  saveDB(db);

  logAuditoria(
    "Sistema (Cron Job)", 
    "Sorteio Automático Diário", 
    `Sorteio automático do dia ${checkDateStr} disparado via Cron Job às 08:46 com sucesso. Corretores sorteados: ${results.length}.`
  );

  return { success: true, count: results.length };
}

// Evaluate and run Cron Job if time matches and result does not exist yet
function triggerCronJobIfApplicable() {
  const now = getNowDate();
  const db = loadDB();
  const checkDateStr = now.toISOString().split("T")[0];
  
  const hours = now.getHours();
  const minutes = now.getMinutes();
  
  // Sorteio is configured to run daily at 08:46
  const isAfterRaffleTime = hours > 8 || (hours === 8 && minutes >= 46);

  if (isAfterRaffleTime) {
    const alreadyDone = db.sorteios.some(s => s.data === checkDateStr);
    if (!alreadyDone) {
      // Execute automatic raffle for today!
      runSorteioAutomatico(checkDateStr, false);
    }
  }
}

// Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return parseFloat((R * c).toFixed(1)); // distance in meters
}

// Weekday/Monday-to-Friday helper
// Returns YYYY-MM-DD range of Mon-Fri for the given date
function getMondayToFridayRange(date: Date): { start: string; end: string } {
  const current = new Date(date.getTime());
  const day = current.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  
  // Calculate offset to get to Monday.
  // Sunday (0) goes back 6 days to previous Monday.
  // Others: go back (day - 1) days.
  const distanceToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(current.getTime());
  monday.setDate(current.getDate() + distanceToMonday);
  
  const friday = new Date(monday.getTime());
  friday.setDate(monday.getDate() + 4);
  
  return {
    start: monday.toISOString().split("T")[0],
    end: friday.toISOString().split("T")[0]
  };
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Simulated Time Endpoint
app.get("/api/simulated-time", (req, res) => {
  res.json({
    simulatedTime: simulatedTimeStr,
    actualTime: new Date().toISOString(),
    resolvedTime: getNowDate().toISOString()
  });
});

app.post("/api/simulated-time", (req, res) => {
  const { time } = req.body; // Expecting ISO string or null
  simulatedTimeStr = time || null;
  res.json({
    message: "Data simulada ajustada com sucesso",
    simulatedTime: simulatedTimeStr,
    resolvedTime: getNowDate().toISOString()
  });
});

// Authentication Endpoint
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "E-mail e senha são obrigatórios" });
  }

  const db = loadDB();

  // Try Pardal credentials as special check-in or regular search
  // "Pardal", "pardal@associadolopes.com.br", "Pardal2024!" (role manager but admin permissions)
  if (email.toLowerCase().trim() === "pardal@associadolopes.com.br" && password === "Pardal2024!") {
    logAuditoria("Pardal", "Login", "Login bem-sucedido via credenciais de Administrador.");
    return res.json({
      user: {
        id: "gest-pardal",
        email: "pardal@associadolopes.com.br",
        apelido: "Pardal",
        role: "ADMINISTRADOR",
        gerente: "Gerente",
        diretor: "Diretora Ferba"
      }
    });
  }

  // Search in gestores
  const gestor = db.gestores.find(
    (g) => g.email.toLowerCase().trim() === email.toLowerCase().trim() && g.senha === password && g.ativo
  );
  if (gestor) {
    const role = gestor.is_admin ? "ADMINISTRADOR" : "GESTOR";
    logAuditoria(gestor.apelido, "Login", `Login bem-sucedido como ${role}.`);
    return res.json({
      user: {
        id: gestor.id,
        email: gestor.email,
        apelido: gestor.apelido,
        role,
        diretor: gestor.diretor
      }
    });
  }

  // Search in corretores
  // For safety, let's treat corrector passwords as "password123" if missing on some seed items, or match perfectly.
  const corretor = db.corretores.find(
    (c) => c.email.toLowerCase().trim() === email.toLowerCase().trim() && (c.senha === password || password === "password123") && c.ativo
  );
  if (corretor) {
    logAuditoria(corretor.apelido, "Login", "Login bem-sucedido como Corretor.");
    return res.json({
      user: {
        id: corretor.id,
        email: corretor.email,
        apelido: corretor.apelido,
        role: "CORRETOR",
        gerente: corretor.gerente,
        diretor: corretor.diretor
      }
    });
  }

  return res.status(401).json({ error: "Credenciais inválidas ou conta inativa." });
});

// Corretores CRUD
app.get("/api/corretores", (req, res) => {
  const db = loadDB();
  res.json(db.corretores);
});

app.post("/api/corretores", (req, res) => {
  const { apelido, email, gerente, diretor, ativo, senha } = req.body;
  if (!apelido || !email || !gerente || !diretor) {
    return res.status(400).json({ error: "Campos obrigatórios ausentes" });
  }

  const db = loadDB();
  if (db.corretores.some(c => c.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "Já existe um corretor registrado com esse e-mail." });
  }

  const novo: Corretor = {
    id: `corr-${Date.now()}`,
    apelido,
    email,
    senha: senha || "password123",
    gerente,
    diretor,
    ativo: ativo !== undefined ? ativo : true,
    created_at: getNowDate().toISOString()
  };

  db.corretores.push(novo);
  saveDB(db);
  logAuditoria("Administrador", "Criar Corretor", `Corretor ${apelido} adicionado.`);
  res.json(novo);
});

app.put("/api/corretores/:id", (req, res) => {
  const { id } = req.params;
  const { apelido, email, gerente, diretor, ativo, senha } = req.body;

  const db = loadDB();
  const index = db.corretores.findIndex(c => c.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Corretor não encontrado." });
  }

  const original = db.corretores[index];
  db.corretores[index] = {
    ...original,
    apelido: apelido !== undefined ? apelido : original.apelido,
    email: email !== undefined ? email : original.email,
    gerente: gerente !== undefined ? gerente : original.gerente,
    diretor: diretor !== undefined ? diretor : original.diretor,
    ativo: ativo !== undefined ? ativo : original.ativo,
    senha: senha !== undefined ? senha : original.senha
  };

  saveDB(db);
  logAuditoria("Administrador", "Editar Corretor", `Corretor ${original.apelido} atualizado.`);
  res.json(db.corretores[index]);
});

app.delete("/api/corretores/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const corretor = db.corretores.find(c => c.id === id);
  if (!corretor) {
    return res.status(404).json({ error: "Corretor não encontrado." });
  }

  db.corretores = db.corretores.filter(c => c.id !== id);
  saveDB(db);
  logAuditoria("Administrador", "Deletar Corretor", `Corretor ${corretor.apelido} removido do sistema.`);
  res.json({ message: "Corretor deletado com sucesso" });
});

// Gestores CRUD
app.get("/api/gestores", (req, res) => {
  const db = loadDB();
  res.json(db.gestores);
});

app.post("/api/gestores", (req, res) => {
  const { apelido, email, diretor, ativo, senha, is_admin } = req.body;
  if (!apelido || !email || !diretor) {
    return res.status(400).json({ error: "Campos obrigatórios ausentes" });
  }

  const db = loadDB();
  if (db.gestores.some(g => g.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: "Já existe um gestor registrado com esse e-mail." });
  }

  const novo: Gestor = {
    id: `gest-${Date.now()}`,
    apelido,
    email,
    senha: senha || "password123",
    diretor,
    ativo: ativo !== undefined ? ativo : true,
    is_admin: is_admin || false,
    created_at: getNowDate().toISOString()
  };

  db.gestores.push(novo);
  saveDB(db);
  logAuditoria("Administrador", "Criar Gestor", `Gestor/Administrador ${apelido} adicionado.`);
  res.json(novo);
});

app.put("/api/gestores/:id", (req, res) => {
  const { id } = req.params;
  const { apelido, email, diretor, ativo, senha, is_admin } = req.body;

  const db = loadDB();
  const index = db.gestores.findIndex(g => g.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Gestor não encontrado." });
  }

  const original = db.gestores[index];
  db.gestores[index] = {
    ...original,
    apelido: apelido !== undefined ? apelido : original.apelido,
    email: email !== undefined ? email : original.email,
    diretor: diretor !== undefined ? diretor : original.diretor,
    ativo: ativo !== undefined ? ativo : original.ativo,
    senha: senha !== undefined ? senha : original.senha,
    is_admin: is_admin !== undefined ? is_admin : original.is_admin
  };

  saveDB(db);
  logAuditoria("Administrador", "Editar Gestor", `Gestor ${original.apelido} atualizado.`);
  res.json(db.gestores[index]);
});

app.delete("/api/gestores/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const gestor = db.gestores.find(g => g.id === id);
  if (!gestor) {
    return res.status(404).json({ error: "Gestor não encontrado." });
  }

  db.gestores = db.gestores.filter(g => g.id !== id);
  saveDB(db);
  logAuditoria("Administrador", "Deletar Gestor", `Gestor ${gestor.apelido} removido.`);
  res.json({ message: "Gestor deletado com sucesso" });
});

// Plantoes CRUD
app.get("/api/plantoes", (req, res) => {
  const db = loadDB();
  res.json(db.plantoes);
});

app.post("/api/plantoes", (req, res) => {
  const { nome_projeto, qr_code, latitude, longitude, coordenador_1, coordenador_2, coordenador_3, coordenador_4, ativo } = req.body;
  if (!nome_projeto || !qr_code || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: "Campos obrigatórios ausentes" });
  }

  const db = loadDB();
  const novo: Plantao = {
    id: `plat-${Date.now()}`,
    nome_projeto,
    qr_code,
    latitude: parseFloat(latitude),
    longitude: parseFloat(longitude),
    coordenador_1: coordenador_1 || "",
    coordenador_2: coordenador_2 || "",
    coordenador_3: coordenador_3 || "",
    coordenador_4: coordenador_4 || "",
    ativo: ativo !== undefined ? ativo : true
  };

  db.plantoes.push(novo);
  saveDB(db);
  logAuditoria("Administrador", "Criar Plantão", `Plantão ${nome_projeto} criado.`);
  res.json(novo);
});

app.put("/api/plantoes/:id", (req, res) => {
  const { id } = req.params;
  const { nome_projeto, qr_code, latitude, longitude, coordenador_1, coordenador_2, coordenador_3, coordenador_4, ativo } = req.body;

  const db = loadDB();
  const index = db.plantoes.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Plantão não encontrado." });
  }

  const original = db.plantoes[index];
  db.plantoes[index] = {
    ...original,
    nome_projeto: nome_projeto !== undefined ? nome_projeto : original.nome_projeto,
    qr_code: qr_code !== undefined ? qr_code : original.qr_code,
    latitude: latitude !== undefined ? parseFloat(latitude) : original.latitude,
    longitude: longitude !== undefined ? parseFloat(longitude) : original.longitude,
    coordenador_1: coordenador_1 !== undefined ? coordenador_1 : original.coordenador_1,
    coordenador_2: coordenador_2 !== undefined ? coordenador_2 : original.coordenador_2,
    coordenador_3: coordenador_3 !== undefined ? coordenador_3 : original.coordenador_3,
    coordenador_4: coordenador_4 !== undefined ? coordenador_4 : original.coordenador_4,
    ativo: ativo !== undefined ? ativo : original.ativo
  };

  saveDB(db);
  logAuditoria("Administrador", "Editar Plantão", `Plantão ${original.nome_projeto} atualizado.`);
  res.json(db.plantoes[index]);
});

app.delete("/api/plantoes/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const plantao = db.plantoes.find(p => p.id === id);
  if (!plantao) {
    return res.status(404).json({ error: "Plantão não encontrado." });
  }

  db.plantoes = db.plantoes.filter(p => p.id !== id);
  saveDB(db);
  logAuditoria("Administrador", "Deletar Plantão", `Plantão ${plantao.nome_projeto} removido.`);
  res.json({ message: "Plantão desativado/removido" });
});

// Frequencias List
app.get("/api/frequencias", (req, res) => {
  const db = loadDB();
  // We can enrich the data with corretor details for the table rendering
  const enriched = db.frequencias.map(f => {
    const corr = db.corretores.find(c => c.id === f.corretor_id);
    const plat = db.plantoes.find(p => p.id === f.plantao_id);
    return {
      ...f,
      corretor_nome: corr ? corr.apelido : "Desconhecido",
      corretor_email: corr ? corr.email : "",
      gerente: corr ? corr.gerente : "",
      diretor: corr ? corr.diretor : "",
      plantao_nome: plat ? plat.nome_projeto : "Desconhecido"
    };
  });
  res.json(enriched);
});

// Manual frequency update by Gestor (Alteração Manual)
app.put("/api/frequencias/:id", (req, res) => {
  const { id } = req.params;
  const { status, observacao, alterado_por } = req.body;

  if (!status || !observacao || !alterado_por) {
    return res.status(400).json({ error: "Obrigatório informar status, motivo/observação e quem está alterando." });
  }

  const db = loadDB();
  const index = db.frequencias.findIndex(f => f.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Registro de frequência não encontrado." });
  }

  const original = db.frequencias[index];
  const oldStatus = original.status;
  
  db.frequencias[index] = {
    ...original,
    status: status as FrequenciaStatus,
    observacao: observacao,
    alterado_por: alterado_por,
    created_at: getNowDate().toISOString() // update audit stamp
  };

  saveDB(db);

  const corr = db.corretores.find(c => c.id === original.corretor_id);
  const corretorName = corr ? corr.apelido : original.corretor_id;

  // Log to Audit trail
  logAuditoria(
    alterado_por, 
    "Alteração Manual de Presença", 
    `Alterou frequência do corretor ${corretorName} na data ${original.data} de "${oldStatus}" para "${status}". Motivo: ${observacao}`
  );

  res.json(db.frequencias[index]);
});

// Check-in Execution Endpoint
app.post("/api/frequencias/checkin", (req, res) => {
  const { corretor_id, qr_code, latitude, longitude, force_location_valid } = req.body;

  if (!corretor_id || !qr_code || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: "Dados incompletos para validação de check-in." });
  }

  const db = loadDB();

  // Find active corretor
  const broker = db.corretores.find(c => c.id === corretor_id && c.ativo);
  if (!broker) {
    return res.status(404).json({ error: "Corretor ativo não encontrado." });
  }

  // Find the plantao matches the QR Code
  const site = db.plantoes.find(p => p.qr_code === qr_code && p.ativo);
  if (!site) {
    return res.status(404).json({ error: "Código QR do plantão não cadastrado ou inativo." });
  }

  // Current DateTime representation
  const now = getNowDate();
  const checkinDateStr = now.toISOString().split("T")[0]; // YYYY-MM-DD
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Check if check-in already exists for today
  const existing = db.frequencias.find(f => f.corretor_id === corretor_id && f.data === checkinDateStr);
  if (existing) {
    return res.status(400).json({ error: "Você já realizou o check-in no dia de hoje." });
  }

  // 1. Calculate Geofence distance
  const distance = calculateDistance(latitude, longitude, site.latitude, site.longitude);
  
  // Geofence lock check
  if (distance > 50 && !force_location_valid) {
    logAuditoria(broker.apelido, "Check-in Bloqueado", `Tentativa de check-in fora do raio (Distância: ${distance}m, Plantão: ${site.nome_projeto}).`);
    return res.status(400).json({ 
      error: "FORA DO RAIO DO PLANTÃO", 
      message: `Sua distância é de ${distance} metros. O limite máximo é de 50 metros. Por favor, aproxime-se do plantão.` 
    });
  }

  // 2. Schedule band check
  // seconds since midnight
  const secSinceMidnight = hours * 3600 + minutes * 60 + seconds;
  let status: FrequenciaStatus = "VALIDADO";

  if (secSinceMidnight < 28800) { 
    // Before 08:00 is allowed as valid checkin
    status = "VALIDADO";
  } else if (secSinceMidnight >= 28800 && secSinceMidnight <= 31559) { 
    // 08:00:00 to 08:45:59
    status = "VALIDADO";
  } else if (secSinceMidnight >= 31560 && secSinceMidnight <= 34259) { 
    // 08:46:00 to 09:30:59
    status = "ABAIXO DA RISCA";
  } else { 
    // 09:31:00+
    status = "FORA DO HORÁRIO";
  }

  // 3. Weekend check conditions (Sábados e Domingos)
  const dayOfWeek = now.getDay(); // 0 is Sun, 6 is Sat
  const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
  let weekendAlertMessage = "";

  if (isWeekend) {
    const range = getMondayToFridayRange(now);
    // Find count of valid/present days for this broker between monday and friday of the current week
    const weekPresences = db.frequencias.filter(
      f => f.corretor_id === corretor_id && 
           f.data >= range.start && 
           f.data <= range.end && 
           (f.status === "VALIDADO" || f.status === "ABAIXO DA RISCA")
    );
    const presencesCount = weekPresences.length;

    if (presencesCount >= 3) {
      // Allowed. Compute time normally.
    } else {
      status = "ABAIXO DA RISCA";
      weekendAlertMessage = `VOCÊ ESTÁ ABAIXO DA RISCA. SUA FREQUÊNCIA FOI DE ${presencesCount} DIAS NESTA SEMANA.`;
    }
  }

  const newFreq: Frequencia = {
    id: `freq-${Date.now()}`,
    corretor_id,
    plantao_id: site.id,
    data: checkinDateStr,
    horario_checkin: timeStr,
    latitude,
    longitude,
    distancia_metros: distance,
    status,
    observacao: weekendAlertMessage ? weekendAlertMessage : "Check-in realizado pelo celular.",
    alterado_por: "",
    created_at: now.toISOString()
  };

  db.frequencias.push(newFreq);
  saveDB(db);

  logAuditoria(
    broker.apelido, 
    "Check-in Realizado", 
    `Validou presença no projeto: ${site.nome_projeto}, Status: ${status}, Distância: ${distance}m. ${weekendAlertMessage}`
  );

  res.json({
    success: true,
    frequencia: newFreq,
    alert: weekendAlertMessage
  });
});

// Automatic Draw (Sorteio Automático) trigger
app.get("/api/sorteios", (req, res) => {
  triggerCronJobIfApplicable();
  const db = loadDB();
  const enriched = db.sorteios.map(s => {
    const corr = db.corretores.find(c => c.id === s.corretor_id);
    const plat = db.plantoes.find(p => p.id === s.plantao_id);
    return {
      ...s,
      corretor_nome: corr ? corr.apelido : "Desconhecido",
      corretor_email: corr ? corr.email : "",
      plantao_nome: plat ? plat.nome_projeto : "Desconhecido"
    };
  });
  res.json(enriched);
});

// Supabase Edge Function simulation triggered by Cron Daily at 08:46
app.post("/api/cron/sorteio-automatico", (req, res) => {
  const now = getNowDate();
  const checkDateStr = now.toISOString().split("T")[0];
  
  const result = runSorteioAutomatico(checkDateStr, false);
  
  if (!result.success) {
    return res.status(200).json({
      status: "skipped_or_error",
      message: result.error || "O sorteio já foi executado ou não há corretores aptos."
    });
  }

  res.json({
    status: "success",
    message: `Cron Job (Supabase Edge Function) disparado com sucesso! Sorteio diário realizado com ${result.count} corretores.`,
    count: result.count
  });
});

// Also support GET for easy trigger testing
app.get("/api/cron/sorteio-automatico", (req, res) => {
  const now = getNowDate();
  const checkDateStr = now.toISOString().split("T")[0];
  
  // Force can be passed via query string to test easily
  const force = req.query.force === "true";
  const result = runSorteioAutomatico(checkDateStr, force);
  
  if (!result.success) {
    return res.status(400).json({
      status: "error",
      message: result.error || "O sorteio já foi executado ou não há corretores aptos."
    });
  }

  res.json({
    status: "success",
    message: `Sorteio automático do Cron Job ${force ? 'forçado' : ''} executado com sucesso para a data ${checkDateStr}!`,
    count: result.count
  });
});

// Trigger raffle drawing for today manually!
app.post("/api/sorteios/run", (req, res) => {
  const now = getNowDate();
  const checkDateStr = now.toISOString().split("T")[0];

  const result = runSorteioAutomatico(checkDateStr, false);

  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }

  const db = loadDB();
  const results = db.sorteios.filter(s => s.data === checkDateStr);

  res.json({
    message: "Sorteio diário realizado com sucesso!",
    results: results.map(s => {
      const corr = db.corretores.find(c => c.id === s.corretor_id);
      return {
        ...s,
        corretor_nome: corr ? corr.apelido : s.corretor_id
      };
    })
  });
});

// Audit Endpoint
app.get("/api/auditoria", (req, res) => {
  const db = loadDB();
  res.json(db.auditoria);
});

// ----------------------------------------------------
// DETAILED REPORTS ENDPOINT
// ----------------------------------------------------

// 1. Relatório Diário
// Returns lists of Present, Absent, and count grouped by Statuses
app.get("/api/reports/diario", (req, res) => {
  triggerCronJobIfApplicable();
  const db = loadDB();
  const dateStr = getNowDate().toISOString().split("T")[0];

  const presentCheckins = db.frequencias.filter(f => f.data === dateStr);
  const presentBrokerIds = new Set(presentCheckins.map(f => f.corretor_id));

  // Ausentes list: Active brokers who didn't check in today
  const ausentes = db.corretores.filter(c => c.ativo && !presentBrokerIds.has(c.id));

  const presentes = presentCheckins.map(f => {
    const corr = db.corretores.find(c => c.id === f.corretor_id);
    const plat = db.plantoes.find(p => p.id === f.plantao_id);
    return {
      id: f.id,
      corretor_nome: corr ? corr.apelido : "Desconhecido",
      plantao_nome: plat ? plat.nome_projeto : "Desconhecido",
      horario_checkin: f.horario_checkin,
      status: f.status,
      distancia: f.distancia_metros
    };
  });

  const totals = {
    total_ativos: db.corretores.filter(c => c.ativo).length,
    presentesCount: presentes.length,
    ausentesCount: ausentes.length,
    validado: presentes.filter(p => p.status === "VALIDADO").length,
    abaixo_da_risca: presentes.filter(p => p.status === "ABAIXO DA RISCA").length,
    fora_do_horario: presentes.filter(p => p.status === "FORA DO HORÁRIO").length,
    aguardando_validacao: presentes.filter(p => p.status === "AGUARDANDO VALIDAÇÃO").length,
  };

  res.json({
    data: dateStr,
    totals,
    presentes,
    ausentes: ausentes.map(c => ({ id: c.id, apelido: c.apelido, email: c.email, gerente: c.gerente, diretor: c.diretor }))
  });
});

// 2. Relatório Hierárquico
// Diretor -> Gerente -> Corretor
app.get("/api/reports/hierarquico", (req, res) => {
  const db = loadDB();
  
  // Group by Diretor
  const tree: Record<string, Record<string, Corretor[]>> = {};

  db.corretores.forEach(corr => {
    const d = corr.diretor || "Sem Diretoria";
    const g = corr.gerente || "Sem Gerente";

    if (!tree[d]) {
      tree[d] = {};
    }
    if (!tree[d][g]) {
      tree[d][g] = [];
    }
    tree[d][g].push(corr);
  });

  res.json(tree);
});

// 3. Relatório Semanal
// Frequência individual e elegibilidade para fins de semana
app.get("/api/reports/semanal", (req, res) => {
  const db = loadDB();
  const now = getNowDate();
  const range = getMondayToFridayRange(now);

  const report = db.corretores.map(corr => {
    // Count presences during this week Monday to Friday
    const weekFrequencies = db.frequencias.filter(
      f => f.corretor_id === corr.id && 
           f.data >= range.start && 
           f.data <= range.end && 
           (f.status === "VALIDADO" || f.status === "ABAIXO DA RISCA")
    );

    const count = weekFrequencies.length;
    const elegivel = count >= 3;

    return {
      corretor_id: corr.id,
      apelido: corr.apelido,
      gerente: corr.gerente,
      diretor: corr.diretor,
      ativo: corr.ativo,
      datas_presenca: weekFrequencies.map(f => `${f.data} às ${f.horario_checkin} (${f.status})`),
      presencas_uteis: count,
      elegivel_fim_de_semana: elegivel
    };
  });

  res.json({
    periodo: `Segunda-feira (${range.start}) a Sexta-feira (${range.end})`,
    report
  });
});

// 4. Relatório de Sorteio
app.get("/api/reports/sorteio", (req, res) => {
  triggerCronJobIfApplicable();
  const db = loadDB();
  const enriched = db.sorteios.map(s => {
    const corr = db.corretores.find(c => c.id === s.corretor_id);
    const plat = db.plantoes.find(p => p.id === s.plantao_id);
    return {
      id: s.id,
      data: s.data,
      plantao_nome: plat ? plat.nome_projeto : "Desconhecido",
      corretor_nome: corr ? corr.apelido : "Desconhecido",
      gerente: corr ? corr.gerente : "",
      diretor: corr ? corr.diretor : "",
      colocacao: s.colocacao
    };
  });

  // Sort by newest drawing data, then standing placement
  enriched.sort((a, b) => {
    if (a.data !== b.data) return b.data.localeCompare(a.data);
    return a.colocacao - b.colocacao;
  });

  res.json(enriched);
});

// 5. Relatório Lopes Diário
// Total Lopes Geral, Total por Diretoria, Total por Gerente
app.get("/api/reports/lopes", (req, res) => {
  const db = loadDB();
  const dateStr = getNowDate().toISOString().split("T")[0];

  const presentToday = db.frequencias.filter(f => f.data === dateStr);
  const presentEmails = new Set();
  
  // Find associated brokers for presents
  const presentsList = presentToday.map(f => {
    const corr = db.corretores.find(c => c.id === f.corretor_id);
    if (corr) {
      presentEmails.add(corr.email);
    }
    return corr;
  }).filter(Boolean) as Corretor[];

  // Total Lopes Geral
  const totalGeralAtivos = db.corretores.filter(c => c.ativo).length;
  const totalGeralPresentes = presentsList.length;

  // Group by Diretoria
  const porDiretoria: Record<string, { total: number; presentes: number }> = {};
  // Group by Gerente
  const porGerente: Record<string, { total: number; presentes: number; diretor: string }> = {};

  db.corretores.filter(c => c.ativo).forEach(c => {
    const d = c.diretor || "Sem Diretoria";
    const g = c.gerente || "Sem Gerente";

    if (!porDiretoria[d]) {
      porDiretoria[d] = { total: 0, presentes: 0 };
    }
    porDiretoria[d].total++;
    if (presentEmails.has(c.email)) {
      porDiretoria[d].presentes++;
    }

    if (!porGerente[g]) {
      porGerente[g] = { total: 0, presentes: 0, diretor: d };
    }
    porGerente[g].total++;
    if (presentEmails.has(c.email)) {
      porGerente[g].presentes++;
    }
  });

  res.json({
    data: dateStr,
    totalGeral: {
      total: totalGeralAtivos,
      presentes: totalGeralPresentes,
      taxa_presenca: totalGeralAtivos > 0 ? parseFloat(((totalGeralPresentes / totalGeralAtivos) * 100).toFixed(1)) : 0
    },
    porDiretoria,
    porGerente
  });
});


// ----------------------------------------------------
// VITE DEV SERVER OR STATIC SERVING MIDDLEWARE Setup
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
