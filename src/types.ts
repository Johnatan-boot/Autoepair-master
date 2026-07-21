/**
 * Types and interfaces for AutoRepair Master SaaS
 */

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  document: string; // CPF or CNPJ
  address: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  clientId: string;
  brand: string;
  model: string;
  plate: string;
  year: number;
  color: string;
  mileage: number;
  vin: string; // Chassis/VIN
  createdAt: string;
}

export type WorkOrderStatus =
  | 'Aguardando Orçamento'
  | 'Aprovado'
  | 'Em Execução'
  | 'Concluído'
  | 'Entregue'
  | 'Cancelado';

export interface WorkOrderPart {
  partId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface WorkOrderLabor {
  description: string;
  hours: number;
  hourlyRate: number;
  total: number;
}

export interface ChecklistItem {
  item: string;
  checked: boolean;
}

export interface WorkOrder {
  id: string;
  clientId: string;
  vehicleId: string;
  mechanicId: string;
  entryDate: string;
  exitDate: string | null;
  status: WorkOrderStatus;
  symptoms: string;
  diagnostic: string;
  parts: WorkOrderPart[];
  labor: WorkOrderLabor[];
  totalParts: number;
  totalLabor: number;
  totalAmount: number;
  paymentStatus: 'Pendente' | 'Pago' | 'Parcelado';
  paymentMethod: 'Pix' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro' | 'Boleto' | null;
  checklist: ChecklistItem[];
  notes?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  minStock: number;
  costPrice: number;
  sellPrice: number;
  supplier: string;
  updatedAt: string;
}

export interface Mechanic {
  id: string;
  name: string;
  role: 'Mecânico' | 'Eletricista' | 'Gerente' | 'Atendente' | 'Auxiliar';
  specialty: string;
  commissionRate: number; // e.g. 10 for 10%
  status: 'Ativo' | 'Inativo';
}

export interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  category: string; // e.g. "Serviço de OS", "Compra de Peças", "Aluguel", "Salários", "Energia", "Outros"
  amount: number;
  date: string;
  description: string;
  referenceId: string | null; // Work Order ID or Parts purchase ID
}

export interface Service {
  id: string;
  name: string;
  category: 'Funilaria' | 'Pintura' | 'Martelinho' | 'Estética' | 'Outros';
  estimatedTime: string; // e.g., "4 horas", "2 dias"
  price: number;
  description: string;
}

export interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  cep?: string;
  address?: string; // Filled via ViaCEP
  vehicleDetails: string; // e.g. "Onix Prata - ABC1234"
  serviceId: string;
  appointmentDate: string; // ISO String
  status: 'Pendente' | 'Confirmado' | 'Em Atendimento' | 'Concluído' | 'Cancelado';
  notes?: string;
  createdAt: string;
}

