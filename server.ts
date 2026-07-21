import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), "data-store.json");

// Express JSON body parser with increased limit for potential image uploads/payloads
app.use(express.json({ limit: "50mb" }));

// Lazy-loaded Gemini AI client
let aiInstance: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("A chave GEMINI_API_KEY não foi encontrada nas variáveis de ambiente. Por favor, adicione-a no painel Settings > Secrets do AI Studio.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Initial seed database state
const INITIAL_DATABASE = {
  clients: [
    {
      id: "client-1",
      name: "Carlos Silva",
      email: "carlos.silva@email.com",
      phone: "(11) 98765-4321",
      document: "123.456.789-00",
      address: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
      createdAt: new Date("2026-06-15T10:00:00Z").toISOString()
    },
    {
      id: "client-2",
      name: "Mariana Costa",
      email: "mariana.costa@email.com",
      phone: "(11) 99888-7766",
      document: "987.654.321-11",
      address: "Rua das Flores, 250 - Centro, Campinas - SP",
      createdAt: new Date("2026-06-20T14:30:00Z").toISOString()
    },
    {
      id: "client-3",
      name: "Roberto Santos",
      email: "roberto.santos@email.com",
      phone: "(21) 97777-8888",
      document: "111.222.333-44",
      address: "Rua Barão de Mesquita, 500 - Tijuca, Rio de Janeiro - RJ",
      createdAt: new Date("2026-07-01T09:15:00Z").toISOString()
    }
  ],
  vehicles: [
    {
      id: "vehicle-1",
      clientId: "client-1",
      brand: "Chevrolet",
      model: "Onix",
      plate: "ABC-1234",
      year: 2019,
      color: "Cinza Metálico",
      mileage: 45200,
      vin: "9BJAAAAAXXXXXXXXX",
      createdAt: new Date("2026-06-15T10:15:00Z").toISOString()
    },
    {
      id: "vehicle-2",
      clientId: "client-2",
      brand: "Volkswagen",
      model: "Gol Trend",
      plate: "XYZ-9876",
      year: 2017,
      color: "Branco Cristal",
      mileage: 82150,
      vin: "9BWBBBBBYYYYYYYYY",
      createdAt: new Date("2026-06-20T14:45:00Z").toISOString()
    },
    {
      id: "vehicle-3",
      clientId: "client-3",
      brand: "Ford",
      model: "Ka Hatch",
      plate: "QWE-5555",
      year: 2020,
      color: "Preto Ninja",
      mileage: 31050,
      vin: "9BFCCCCCCZZZZZZZZ",
      createdAt: new Date("2026-07-01T09:30:00Z").toISOString()
    }
  ],
  mechanics: [
    {
      id: "mech-1",
      name: "Anderson Lima",
      role: "Mecânico",
      specialty: "Motor e Transmissão",
      commissionRate: 10,
      status: "Ativo"
    },
    {
      id: "mech-2",
      name: "Bruno Souza",
      role: "Eletricista",
      specialty: "Injeção Eletrônica e Ar Condicionado",
      commissionRate: 12,
      status: "Ativo"
    },
    {
      id: "mech-3",
      name: "Carla Dias",
      role: "Mecânico",
      specialty: "Suspensão e Freios",
      commissionRate: 10,
      status: "Ativo"
    }
  ],
  inventory: [
    {
      id: "part-1",
      name: "Pastilha de Freio Dianteira (Jogo)",
      sku: "PE-001",
      category: "Freios",
      stock: 14,
      minStock: 5,
      costPrice: 65.0,
      sellPrice: 120.0,
      supplier: "Bosch Peças Ltda.",
      updatedAt: new Date("2026-07-01T10:00:00Z").toISOString()
    },
    {
      id: "part-2",
      name: "Filtro de Óleo Motor",
      sku: "PE-002",
      category: "Revisão",
      stock: 29,
      minStock: 10,
      costPrice: 15.0,
      sellPrice: 35.0,
      supplier: "Fram Componentes",
      updatedAt: new Date("2026-07-01T10:00:00Z").toISOString()
    },
    {
      id: "part-3",
      name: "Óleo de Motor Sintético 5W30 (Litro)",
      sku: "PE-003",
      category: "Lubrificantes",
      stock: 4, // Low stock on purpose to trigger indicator
      minStock: 12,
      costPrice: 22.0,
      sellPrice: 45.0,
      supplier: "Castrol Distribuição",
      updatedAt: new Date("2026-07-05T16:00:00Z").toISOString()
    },
    {
      id: "part-4",
      name: "Amortecedor Dianteiro (Unidade)",
      sku: "PE-004",
      category: "Suspensão",
      stock: 6,
      minStock: 4,
      costPrice: 180.0,
      sellPrice: 320.0,
      supplier: "Cofap Amortecedores",
      updatedAt: new Date("2026-07-01T10:00:00Z").toISOString()
    },
    {
      id: "part-5",
      name: "Bateria Automotiva 60Ah 12V",
      sku: "PE-005",
      category: "Elétrica",
      stock: 11,
      minStock: 3,
      costPrice: 210.0,
      sellPrice: 390.0,
      supplier: "Moura Baterias S/A",
      updatedAt: new Date("2026-07-08T11:00:00Z").toISOString()
    }
  ],
  workOrders: [
    {
      id: "OS-1001",
      clientId: "client-1",
      vehicleId: "vehicle-1",
      mechanicId: "mech-3",
      entryDate: new Date("2026-07-01T08:00:00Z").toISOString(),
      exitDate: new Date("2026-07-02T17:00:00Z").toISOString(),
      status: "Concluído",
      symptoms: "Luz de injeção acesa no painel, barulho agudo e estridente vindo das rodas dianteiras ao acionar o pedal de freio.",
      diagnostic: "Substituição completa do jogo de pastilhas de freio dianteiras que estavam no osso, troca do óleo lubrificante de motor e filtro de óleo vencidos há 3.000km.",
      parts: [
        { partId: "part-1", name: "Pastilha de Freio Dianteira (Jogo)", quantity: 1, unitPrice: 120.0, total: 120.0 },
        { partId: "part-2", name: "Filtro de Óleo Motor", quantity: 1, unitPrice: 35.0, total: 35.0 },
        { partId: "part-3", name: "Óleo de Motor Sintético 5W30 (Litro)", quantity: 4, unitPrice: 45.0, total: 180.0 }
      ],
      labor: [
        { description: "Substituição de Pastilhas de Freio e Revisão de Discos", hours: 1, hourlyRate: 100.0, total: 100.0 },
        { description: "Troca de Óleo e Filtro de Óleo com higienização do cárter", hours: 0.5, hourlyRate: 100.0, total: 50.0 }
      ],
      totalParts: 335.0,
      totalLabor: 150.0,
      totalAmount: 485.0,
      paymentStatus: "Pago",
      paymentMethod: "Pix",
      checklist: [
        { item: "Luzes de Painel e Faróis", checked: true },
        { item: "Níveis de Fluido (Arrefecimento/Freio)", checked: true },
        { item: "Pressão e Estado de Desgaste dos Pneus", checked: true },
        { item: "Funcionamento do Ar Condicionado", checked: false },
        { item: "Estado das Palhetas do Para-brisa", checked: true }
      ],
      notes: "Cliente satisfeito. Autorizou todos os serviços recomendados. Pastilhas antigas entregues para verificação."
    },
    {
      id: "OS-1002",
      clientId: "client-2",
      vehicleId: "vehicle-2",
      mechanicId: "mech-2",
      entryDate: new Date("2026-07-08T09:30:00Z").toISOString(),
      exitDate: null,
      status: "Em Execução",
      symptoms: "Ar condicionado parou de esfriar repentinamente, barulho metálico persistente embaixo do capô, e partida pesada pela manhã.",
      diagnostic: "Identificada bateria de 60Ah descarregada sem capacidade de retenção de carga. Encontrado micro vazamento de gás refrigerante na válvula do condensador de ar condicionado.",
      parts: [
        { partId: "part-5", name: "Bateria Automotiva 60Ah 12V", quantity: 1, unitPrice: 390.0, total: 390.0 }
      ],
      labor: [
        { description: "Substituição e testes de carga da Bateria Automotiva", hours: 0.5, hourlyRate: 100.0, total: 50.0 },
        { description: "Vácuo, caça vazamento e recarga completa de Gás do Ar Condicionado", hours: 1.5, hourlyRate: 120.0, total: 180.0 }
      ],
      totalParts: 390.0,
      totalLabor: 230.0,
      totalAmount: 620.0,
      paymentStatus: "Pendente",
      paymentMethod: null,
      checklist: [
        { item: "Luzes de Painel e Faróis", checked: true },
        { item: "Níveis de Fluido (Arrefecimento/Freio)", checked: true },
        { item: "Pressão e Estado de Desgaste dos Pneus", checked: false },
        { item: "Funcionamento do Ar Condicionado", checked: false },
        { item: "Estado das Palhetas do Para-brisa", checked: false }
      ],
      notes: "Vazamento foi corrigido com a troca do o-ring. Recarga de gás realizada e ar agora está gelando perfeitamente."
    },
    {
      id: "OS-1003",
      clientId: "client-3",
      vehicleId: "vehicle-3",
      mechanicId: "mech-1",
      entryDate: new Date("2026-07-09T14:00:00Z").toISOString(),
      exitDate: null,
      status: "Aguardando Orçamento",
      symptoms: "Veículo puxando excessivamente para o lado direito ao trafegar em retas, estalos metálicos na suspensão dianteira ao passar por lombadas e asfalto irregular.",
      diagnostic: "Constatado amassamento severo na balança de suspensão inferior direita (bandeja) devido a impacto, com buchas estouradas e pivô com folga excessiva. Necessita alinhamento técnico e balanceamento após troca.",
      parts: [],
      labor: [],
      totalParts: 0,
      totalLabor: 0,
      totalAmount: 0,
      paymentStatus: "Pendente",
      paymentMethod: null,
      checklist: [
        { item: "Luzes de Painel e Faróis", checked: true },
        { item: "Níveis de Fluido (Arrefecimento/Freio)", checked: true },
        { item: "Pressão e Estado de Desgaste dos Pneus", checked: true },
        { item: "Funcionamento do Ar Condicionado", checked: true },
        { item: "Estado das Palhetas do Para-brisa", checked: true }
      ],
      notes: "Aguardando orçamento de peças de reposição de suspensão para repassar ao cliente e aprovação."
    }
  ],
  transactions: [
    {
      id: "trans-1",
      type: "income",
      category: "Serviço de OS",
      amount: 485.0,
      date: new Date("2026-07-02T17:15:00Z").toISOString(),
      description: "Pagamento da OS #1001 - Carlos Silva (Pix)",
      referenceId: "OS-1001"
    },
    {
      id: "trans-2",
      type: "expense",
      category: "Aluguel",
      amount: 1500.0,
      date: new Date("2026-07-05T10:00:00Z").toISOString(),
      description: "Aluguel mensal do galpão da oficina mecânica",
      referenceId: null
    },
    {
      id: "trans-3",
      type: "expense",
      category: "Compra de Peças",
      amount: 630.0,
      date: new Date("2026-07-07T14:00:00Z").toISOString(),
      description: "Compra de 3 baterias Moura 60Ah para reposição de estoque",
      referenceId: null
    },
    {
      id: "trans-4",
      type: "expense",
      category: "Energia",
      amount: 420.0,
      date: new Date("2026-07-08T09:00:00Z").toISOString(),
      description: "Conta de energia elétrica - Enel",
      referenceId: null
    }
  ],
  services: [
    {
      id: "serv-1",
      name: "Pintura de Para-choque",
      category: "Pintura",
      estimatedTime: "4 horas",
      price: 450.0,
      description: "Pintura localizada ou total do para-choque dianteiro ou traseiro, incluindo lixamento, aplicação de primer, tinta automotiva poliéster e verniz bicomponente de alta resistência."
    },
    {
      id: "serv-2",
      name: "Funilaria de Porta Amassada",
      category: "Funilaria",
      estimatedTime: "6 horas",
      price: 600.0,
      description: "Reparação de amassados médios e grandes na lataria da porta utilizando repuxadora spotter (martelinho elétrico), garantindo o alinhamento original sem alterar a integridade da peça."
    },
    {
      id: "serv-3",
      name: "Martelinho de Ouro - Amassado Pequeno",
      category: "Martelinho",
      estimatedTime: "2 horas",
      price: 250.0,
      description: "Técnica artesanal de funilaria rápida sem pintura. Ideal para pequenos amassados causados por chuva de granizo, portas de outros veículos ou pequenas pressões na lataria."
    },
    {
      id: "serv-4",
      name: "Polimento Técnico e Cristalização",
      category: "Estética",
      estimatedTime: "5 horas",
      price: 500.0,
      description: "Polimento em três etapas (corte, refino e lustro) para eliminação de riscos superficiais e imperfeições do verniz, seguido de aplicação de cera protetora cristalizadora."
    },
    {
      id: "serv-5",
      name: "Pintura Completa de Lateral",
      category: "Pintura",
      estimatedTime: "16 horas",
      price: 1800.0,
      description: "Pintura de toda a lateral esquerda ou direita do veículo, recomendada para casos de danos extensos ou desgaste severo da pintura original por exposição solar."
    }
  ],
  appointments: [
    {
      id: "app-1",
      clientName: "Carlos Silva",
      clientPhone: "(11) 98765-4321",
      clientEmail: "carlos.silva@email.com",
      cep: "01310-100",
      address: "Avenida Paulista, Bela Vista, São Paulo - SP",
      vehicleDetails: "Chevrolet Onix Cinza Metálico - ABC-1234",
      serviceId: "serv-1",
      appointmentDate: new Date("2026-07-10T09:00:00Z").toISOString(),
      status: "Confirmado",
      notes: "Cliente deseja que faça o retoque no canto esquerdo inferior também.",
      createdAt: new Date("2026-07-09T10:00:00Z").toISOString()
    },
    {
      id: "app-2",
      clientName: "Mariana Costa",
      clientPhone: "(11) 99888-7766",
      clientEmail: "mariana.costa@email.com",
      cep: "13010-000",
      address: "Rua das Flores, Centro, Campinas - SP",
      vehicleDetails: "Volkswagen Gol Branco Cristal - XYZ-9876",
      serviceId: "serv-3",
      appointmentDate: new Date("2026-07-11T14:30:00Z").toISOString(),
      status: "Pendente",
      notes: "Amassado pequeno na porta do motorista.",
      createdAt: new Date("2026-07-09T11:30:00Z").toISOString()
    }
  ]
};

// Database helper functions
function readDb() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_DATABASE, null, 2), "utf-8");
      return INITIAL_DATABASE;
    }
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    const db = JSON.parse(data);
    // Backward compatibility for new database collections
    if (!db.services) {
      db.services = INITIAL_DATABASE.services;
    }
    if (!db.appointments) {
      db.appointments = INITIAL_DATABASE.appointments;
    }
    return db;
  } catch (error) {
    console.error("Erro ao ler banco de dados JSON:", error);
    return INITIAL_DATABASE;
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Erro ao gravar banco de dados JSON:", error);
  }
}

// REST API Endpoints
app.get("/api/data", (req, res) => {
  const data = readDb();
  res.json(data);
});

app.post("/api/data/reset", (req, res) => {
  writeDb(INITIAL_DATABASE);
  res.json({ message: "Banco de dados resetado com sucesso!", data: INITIAL_DATABASE });
});

// Save client (creates if id is new, otherwise updates)
app.post("/api/clients", (req, res) => {
  const client = req.body;
  const db = readDb();
  const index = db.clients.findIndex((c: any) => c.id === client.id);

  if (index >= 0) {
    db.clients[index] = { ...db.clients[index], ...client };
  } else {
    client.id = client.id || `client-${Date.now()}`;
    client.createdAt = new Date().toISOString();
    db.clients.push(client);
  }

  writeDb(db);
  res.json({ message: "Cliente gravado com sucesso", client });
});

// Delete client (along with their vehicles and work orders if needed, or just standard delete)
app.delete("/api/clients/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.clients = db.clients.filter((c: any) => c.id !== id);
  db.vehicles = db.vehicles.filter((v: any) => v.clientId !== id);
  // Keep work orders for historical reporting but you could filter them
  writeDb(db);
  res.json({ message: "Cliente excluído" });
});

// Save vehicle
app.post("/api/vehicles", (req, res) => {
  const vehicle = req.body;
  const db = readDb();
  const index = db.vehicles.findIndex((v: any) => v.id === vehicle.id);

  if (index >= 0) {
    db.vehicles[index] = { ...db.vehicles[index], ...vehicle };
  } else {
    vehicle.id = vehicle.id || `vehicle-${Date.now()}`;
    vehicle.createdAt = new Date().toISOString();
    db.vehicles.push(vehicle);
  }

  writeDb(db);
  res.json({ message: "Veículo gravado com sucesso", vehicle });
});

app.delete("/api/vehicles/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.vehicles = db.vehicles.filter((v: any) => v.id !== id);
  writeDb(db);
  res.json({ message: "Veículo excluído" });
});

// Save work order
app.post("/api/work-orders", (req, res) => {
  const order = req.body;
  const db = readDb();
  const index = db.workOrders.findIndex((o: any) => o.id === order.id);

  const prevOrder = index >= 0 ? db.workOrders[index] : null;

  // Track stock reduction and financial creation
  if (index >= 0) {
    db.workOrders[index] = { ...db.workOrders[index], ...order };
  } else {
    order.id = order.id || `OS-${1000 + db.workOrders.length + 1}`;
    order.entryDate = order.entryDate || new Date().toISOString();
    db.workOrders.push(order);
  }

  // Stock deduction logic: if transition to 'Aprovado' or 'Em Execução' or 'Concluído'
  // and parts lists changed, deduct from stock. To keep it simple and robust,
  // we can adjust stock when a Work Order is updated with parts.
  if (order.parts && order.parts.length > 0) {
    // If transitioning to In Progress/Completed, let's deduct stock items if not done before
    const isApprovedOrCompleted = ['Aprovado', 'Em Execução', 'Concluído', 'Entregue'].includes(order.status);
    const wasApprovedOrCompleted = prevOrder && ['Aprovado', 'Em Execução', 'Concluído', 'Entregue'].includes(prevOrder.status);

    if (isApprovedOrCompleted && !wasApprovedOrCompleted) {
      // Deduct stock for parts used
      order.parts.forEach((p: any) => {
        const item = db.inventory.find((i: any) => i.id === p.partId);
        if (item) {
          item.stock = Math.max(0, item.stock - p.quantity);
          item.updatedAt = new Date().toISOString();
        }
      });
    }
  }

  // Automatic Financial Transaction:
  // If paymentStatus transitioned from Pendente/null to Pago, and totalAmount > 0, create an income transaction!
  const isPaidNow = order.paymentStatus === 'Pago';
  const wasPaidBefore = prevOrder && prevOrder.paymentStatus === 'Pago';

  if (isPaidNow && !wasPaidBefore && order.totalAmount > 0) {
    // Generate Pix, Cartão, Dinheiro text
    const methodStr = order.paymentMethod || "Não informado";
    const clientObj = db.clients.find((c: any) => c.id === order.clientId);
    const clientName = clientObj ? clientObj.name : "Cliente";

    const newTrans = {
      id: `trans-${Date.now()}`,
      type: "income",
      category: "Serviço de OS",
      amount: order.totalAmount,
      date: new Date().toISOString(),
      description: `Pagamento da OS #${order.id} - ${clientName} (${methodStr})`,
      referenceId: order.id
    };
    db.transactions.push(newTrans);
  }

  writeDb(db);
  res.json({ message: "Ordem de serviço gravada", order });
});

app.delete("/api/work-orders/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.workOrders = db.workOrders.filter((o: any) => o.id !== id);
  writeDb(db);
  res.json({ message: "Ordem de serviço excluída" });
});

// Save inventory part
app.post("/api/inventory", (req, res) => {
  const item = req.body;
  const db = readDb();
  const index = db.inventory.findIndex((i: any) => i.id === item.id);

  if (index >= 0) {
    db.inventory[index] = { ...db.inventory[index], ...item, updatedAt: new Date().toISOString() };
  } else {
    item.id = item.id || `part-${Date.now()}`;
    item.updatedAt = new Date().toISOString();
    db.inventory.push(item);
  }

  writeDb(db);
  res.json({ message: "Peça gravada com sucesso", item });
});

app.delete("/api/inventory/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.inventory = db.inventory.filter((i: any) => i.id !== id);
  writeDb(db);
  res.json({ message: "Peça excluída" });
});

// Save mechanic
app.post("/api/mechanics", (req, res) => {
  const mech = req.body;
  const db = readDb();
  const index = db.mechanics.findIndex((m: any) => m.id === mech.id);

  if (index >= 0) {
    db.mechanics[index] = { ...db.mechanics[index], ...mech };
  } else {
    mech.id = mech.id || `mech-${Date.now()}`;
    db.mechanics.push(mech);
  }

  writeDb(db);
  res.json({ message: "Membro da equipe gravado", mech });
});

// Save Financial Transaction
app.post("/api/transactions", (req, res) => {
  const trans = req.body;
  const db = readDb();
  trans.id = trans.id || `trans-${Date.now()}`;
  trans.date = trans.date || new Date().toISOString();
  db.transactions.push(trans);
  writeDb(db);
  res.json({ message: "Transação financeira gravada", trans });
});

app.delete("/api/transactions/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.transactions = db.transactions.filter((t: any) => t.id !== id);
  writeDb(db);
  res.json({ message: "Transação excluída" });
});

// Services (Serviços) CRUD
app.post("/api/services", (req, res) => {
  const service = req.body;
  const db = readDb();
  const index = db.services.findIndex((s: any) => s.id === service.id);

  if (index >= 0) {
    db.services[index] = { ...db.services[index], ...service };
  } else {
    service.id = service.id || `serv-${Date.now()}`;
    db.services.push(service);
  }

  writeDb(db);
  res.json({ message: "Serviço gravado com sucesso", service });
});

app.delete("/api/services/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.services = db.services.filter((s: any) => s.id !== id);
  writeDb(db);
  res.json({ message: "Serviço excluído" });
});

// Appointments (Agendamentos) CRUD
app.post("/api/appointments", (req, res) => {
  const appointment = req.body;
  const db = readDb();
  const index = db.appointments.findIndex((a: any) => a.id === appointment.id);

  if (index >= 0) {
    db.appointments[index] = { ...db.appointments[index], ...appointment };
  } else {
    appointment.id = appointment.id || `app-${Date.now()}`;
    appointment.createdAt = new Date().toISOString();
    db.appointments.push(appointment);
  }

  writeDb(db);
  res.json({ message: "Agendamento gravado com sucesso", appointment });
});

app.delete("/api/appointments/:id", (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.appointments = db.appointments.filter((a: any) => a.id !== id);
  writeDb(db);
  res.json({ message: "Agendamento excluído" });
});

// GEMINI AI INTEGRATION: Intelligent vehicle diagnostics and automatic quote suggestion
app.post("/api/gemini/diagnose", async (req, res) => {
  try {
    const { brand, model, year, symptoms } = req.body;

    if (!symptoms) {
      return res.status(400).json({ error: "Sintomas do veículo não informados." });
    }

    const ai = getGemini();

    const prompt = `Você é o sistema especialista de Inteligência Artificial da AutoRepair Master, um software SaaS avançado de gestão de oficinas mecânicas.
Sua tarefa é analisar os sintomas informados de um veículo e gerar um diagnóstico mecânico profissional estruturado em formato JSON.

Informações do veículo:
- Marca: ${brand || "Não especificado"}
- Modelo: ${model || "Não especificado"}
- Ano: ${year || "Não especificado"}

Sintomas informados pelo cliente:
"${symptoms}"

Gere uma resposta estritamente em formato JSON que obedeça exatamente ao seguinte esquema de dados:
{
  "diagnostic": "Uma explicação clara e detalhada do provável diagnóstico físico/mecânico (em português brasileiro), explicando o porquê dos sintomas e quais testes o mecânico deve realizar para confirmar.",
  "possibleCauses": [
    "Causa provável 1 (explicando o componente e problema)",
    "Causa provável 2",
    "Causa provável 3"
  ],
  "recommendedParts": [
    {
      "name": "Nome da peça necessária de reposição (ex: Pastilha de freio dianteira)",
      "estimatedCost": 150.00,
      "quantity": 1
    }
  ],
  "recommendedLabor": [
    {
      "description": "Descrição do serviço de mão de obra (ex: Substituição de pastilhas de freio e teste de rodagem)",
      "hours": 1.5,
      "estimatedCost": 150.00
    }
  ],
  "estimatedTimeHours": 2.5
}

Forneça APENAS o JSON de resposta válido, sem blocos de código markdown adicionais (como \`\`\`json) e sem explicações externas ao JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnostic: { type: Type.STRING },
            possibleCauses: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendedParts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  estimatedCost: { type: Type.NUMBER },
                  quantity: { type: Type.INTEGER }
                },
                required: ["name", "estimatedCost", "quantity"]
              }
            },
            recommendedLabor: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  hours: { type: Type.NUMBER },
                  estimatedCost: { type: Type.NUMBER }
                },
                required: ["description", "hours", "estimatedCost"]
              }
            },
            estimatedTimeHours: { type: Type.NUMBER }
          },
          required: ["diagnostic", "possibleCauses", "recommendedParts", "recommendedLabor", "estimatedTimeHours"]
        }
      }
    });

    const jsonText = response.text?.trim() || "{}";
    const result = JSON.parse(jsonText);
    res.json(result);
  } catch (error: any) {
    console.error("Erro na rota do Gemini:", error);
    res.status(500).json({ error: error.message || "Erro interno ao processar diagnóstico de IA." });
  }
});

// ROUTE: Gemini Bodywork & Paint Estimation
app.post("/api/gemini/bodywork-estimate", async (req, res) => {
  try {
    const { description, vehicleModel } = req.body;
    if (!description) {
      return res.status(400).json({ error: "A descrição do dano é obrigatória." });
    }

    const ai = getGemini();
    const prompt = `Você é um especialista e mestre orçamentista em Funilaria e Pintura Automotiva.
Analise a seguinte descrição de colisão/dano de um veículo ${vehicleModel || 'automóvel'}:
"${description}"

Estime as peças afetadas, grau de severidade (Leve, Médio, Grave), estimativa de consumo de tintas/insumos, horas de funilaria e pintura, e valor total sugerido em reais (BRL).

Responda em formato JSON estrito:
{
  "summary": "Resumo técnico do estrago e plano de reparação",
  "affectedParts": [
    {
      "partName": "Nome da peça (ex: Para-choque Dianteiro, Capô, Paralama Direiro)",
      "severity": "Leve | Médio | Grave",
      "action": "Reparar / Martelinho | Pintura Parcial | Substituição + Pintura Completa",
      "estimatedCost": 350.00
    }
  ],
  "paintMaterial": {
    "paintLiters": 0.5,
    "clearcoatLiters": 0.4,
    "primerLiters": 0.3,
    "materialCost": 280.00
  },
  "laborHours": {
    "bodyworkHours": 4.5,
    "paintPrepHours": 3.0,
    "polishingHours": 1.5,
    "laborCost": 600.00
  },
  "totalEstimated": 1230.00
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            affectedParts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  partName: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  action: { type: Type.STRING },
                  estimatedCost: { type: Type.NUMBER }
                },
                required: ["partName", "severity", "action", "estimatedCost"]
              }
            },
            paintMaterial: {
              type: Type.OBJECT,
              properties: {
                paintLiters: { type: Type.NUMBER },
                clearcoatLiters: { type: Type.NUMBER },
                primerLiters: { type: Type.NUMBER },
                materialCost: { type: Type.NUMBER }
              },
              required: ["paintLiters", "clearcoatLiters", "primerLiters", "materialCost"]
            },
            laborHours: {
              type: Type.OBJECT,
              properties: {
                bodyworkHours: { type: Type.NUMBER },
                paintPrepHours: { type: Type.NUMBER },
                polishingHours: { type: Type.NUMBER },
                laborCost: { type: Type.NUMBER }
              },
              required: ["bodyworkHours", "paintPrepHours", "polishingHours", "laborCost"]
            },
            totalEstimated: { type: Type.NUMBER }
          },
          required: ["summary", "affectedParts", "paintMaterial", "laborHours", "totalEstimated"]
        }
      }
    });

    const jsonText = response.text?.trim() || "{}";
    res.json(JSON.parse(jsonText));
  } catch (error: any) {
    console.error("Erro no Orçamentista IA:", error);
    res.status(500).json({ error: error.message || "Erro ao gerar orçamento por IA." });
  }
});

// Start full-stack server serving static assets and dynamic middleware
async function startServer() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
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
    console.log(`AutoRepair Master full-stack server running on port ${PORT}`);
  });
}

startServer();
