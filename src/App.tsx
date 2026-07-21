import React, { useState, useEffect } from 'react';
import {
  Gauge,
  Users,
  FileText,
  Package,
  DollarSign,
  Wrench,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  CheckSquare,
  AlertTriangle,
  RefreshCw,
  Search,
  X,
  Calendar,
  TrendingUp,
  TrendingDown,
  ChevronRight,
  ShieldAlert,
  Clock,
  Eye,
  Check,
  User,
  Car,
  Home,
  Briefcase,
  Globe,
  MapPin,
  HelpCircle,
  ArrowRight,
  BarChart3,
  Star,
  Award,
  Building,
  Compass,
  Calculator,
  Palette,
  Layers,
  Activity,
  Copy,
  Sliders,
  Share2
} from 'lucide-react';
import { Client, Vehicle, WorkOrder, InventoryItem, Mechanic, FinancialTransaction, WorkOrderStatus, Service, Appointment } from './types';

export default function App() {
  // Navigation State - defaults to Landing Page
  const [activeTab, setActiveTab] = useState<'landing' | 'services' | 'appointments' | 'calculator' | 'tracking' | 'paint-mixer' | 'market-intelligence' | 'dashboard' | 'clients' | 'work-orders' | 'inventory' | 'financial' | 'team'>('landing');

  // Application Data States
  const [clients, setClients] = useState<Client[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [osStatusFilter, setOsStatusFilter] = useState<string>('Todas');
  const [landingCep, setLandingCep] = useState<string>('');
  const [landingAddress, setLandingAddress] = useState<any>(null);
  const [landingCepLoading, setLandingCepLoading] = useState<boolean>(false);
  const [marketCep, setMarketCep] = useState<string>('');
  const [marketAddress, setMarketAddress] = useState<any>(null);
  const [marketCepLoading, setMarketCepLoading] = useState<boolean>(false);
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState<string>('Todas');
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState<string>('Todos');

  // Calculator & IA Estimator States
  const [calcSelectedParts, setCalcSelectedParts] = useState<string[]>(['Para-choque Dianteiro']);
  const [calcSeverities, setCalcSeverities] = useState<Record<string, 'Leve' | 'Médio' | 'Grave'>>({ 'Para-choque Dianteiro': 'Leve' });
  const [calcVehicleModel, setCalcVehicleModel] = useState<string>('Chevrolet Onix 2022');
  const [calcDamagePrompt, setCalcDamagePrompt] = useState<string>('');
  const [calcAiLoading, setCalcAiLoading] = useState<boolean>(false);
  const [calcAiResult, setCalcAiResult] = useState<any>(null);

  // Vehicle Tracking States
  const [trackingQuery, setTrackingQuery] = useState<string>('');
  const [trackingResult, setTrackingResult] = useState<WorkOrder | null>(null);
  const [trackingSearched, setTrackingSearched] = useState<boolean>(false);

  // Paint Mixer States
  const [paintColorName, setPaintColorName] = useState<string>('Branco Summit (Chevrolet)');
  const [paintPartsCount, setPaintPartsCount] = useState<number>(2);

  // Modals & Active Form States
  const [activeClientModal, setActiveClientModal] = useState<{ show: boolean; client: Client | null }>({ show: false, client: null });
  const [activeVehicleModal, setActiveVehicleModal] = useState<{ show: boolean; vehicle: Vehicle | null; preselectedClientId?: string }>({ show: false, vehicle: null });
  const [activeWorkOrderModal, setActiveWorkOrderModal] = useState<{ show: boolean; order: WorkOrder | null }>({ show: false, order: null });
  const [activeInventoryModal, setActiveInventoryModal] = useState<{ show: boolean; item: InventoryItem | null }>({ show: false, item: null });
  const [activeServiceModal, setActiveServiceModal] = useState<{ show: boolean; service: Service | null }>({ show: false, service: null });
  const [activeAppointmentModal, setActiveAppointmentModal] = useState<{ show: boolean; appointment: Appointment | null }>({ show: false, appointment: null });
  const [activeTransactionModal, setActiveTransactionModal] = useState<boolean>(false);
  const [activeMechanicModal, setActiveMechanicModal] = useState<boolean>(false);

  // AI Diagnostic State
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiDiagnosticResult, setAiDiagnosticResult] = useState<any>(null);
  const [aiSymptomsInput, setAiSymptomsInput] = useState<string>('');

  // Notifications
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load all initial data from our custom full-stack backend
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error('Falha ao conectar com o servidor.');
      const data = await res.json();
      setClients(data.clients || []);
      setVehicles(data.vehicles || []);
      setWorkOrders(data.workOrders || []);
      setInventory(data.inventory || []);
      setMechanics(data.mechanics || []);
      setTransactions(data.transactions || []);
      setServices(data.services || []);
      setAppointments(data.appointments || []);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao carregar dados do servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Database Reset helper
  const handleResetDatabase = async () => {
    if (!window.confirm('Tem certeza que deseja restaurar o banco de dados para os valores originais de demonstração? Todas as alterações manuais serão perdidas.')) return;
    try {
      setLoading(true);
      const res = await fetch('/api/data/reset', { method: 'POST' });
      if (!res.ok) throw new Error('Falha ao resetar banco de dados.');
      const data = await res.json();
      setClients(data.data.clients || []);
      setVehicles(data.data.vehicles || []);
      setWorkOrders(data.data.workOrders || []);
      setInventory(data.data.inventory || []);
      setMechanics(data.data.mechanics || []);
      setTransactions(data.data.transactions || []);
      setServices(data.data.services || []);
      setAppointments(data.data.appointments || []);
      showNotification('success', 'Banco de dados restaurado com sucesso para demonstração comercial.');
    } catch (err: any) {
      showNotification('error', err.message || 'Erro ao resetar dados.');
    } finally {
      setLoading(false);
    }
  };

  // SERVICE CRUD FUNCTIONS
  const handleSaveService = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const serviceData = {
      id: activeServiceModal.service?.id || undefined,
      name: formData.get('name') as string,
      category: formData.get('category') as any,
      estimatedTime: formData.get('estimatedTime') as string,
      price: parseFloat(formData.get('price') as string) || 0,
      description: formData.get('description') as string,
    };

    if (!serviceData.name || !serviceData.category || !serviceData.price) {
      showNotification('error', 'Nome, Categoria e Preço são obrigatórios.');
      return;
    }

    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData),
      });
      if (!res.ok) throw new Error('Falha ao salvar serviço.');
      await fetchData();
      setActiveServiceModal({ show: false, service: null });
      showNotification('success', 'Serviço salvo com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja remover este serviço?')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover serviço.');
      await fetchData();
      showNotification('success', 'Serviço removido.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // APPOINTMENT CRUD FUNCTIONS
  const handleSaveAppointment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const appData = {
      id: activeAppointmentModal.appointment?.id || undefined,
      clientName: formData.get('clientName') as string,
      clientPhone: formData.get('clientPhone') as string,
      clientEmail: formData.get('clientEmail') as string,
      cep: formData.get('cep') as string,
      address: formData.get('address') as string,
      vehicleDetails: formData.get('vehicleDetails') as string,
      serviceId: formData.get('serviceId') as string,
      appointmentDate: new Date(formData.get('appointmentDate') as string).toISOString(),
      status: formData.get('status') as any,
      notes: formData.get('notes') as string,
    };

    if (!appData.clientName || !appData.clientPhone || !appData.vehicleDetails || !appData.serviceId || !formData.get('appointmentDate')) {
      showNotification('error', 'Nome, Telefone, Veículo, Serviço e Data são obrigatórios.');
      return;
    }

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appData),
      });
      if (!res.ok) throw new Error('Falha ao salvar agendamento.');
      await fetchData();
      setActiveAppointmentModal({ show: false, appointment: null });
      showNotification('success', 'Agendamento salvo com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja cancelar/remover este agendamento?')) return;
    try {
      const res = await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao cancelar agendamento.');
      await fetchData();
      showNotification('success', 'Agendamento removido.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // CLIENT CRUD FUNCTIONS
  const handleSaveClient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const clientData: Partial<Client> = {
      id: activeClientModal.client?.id || undefined,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      document: formData.get('document') as string,
      address: formData.get('address') as string,
    };

    if (!clientData.name || !clientData.phone) {
      showNotification('error', 'Nome e Telefone são campos obrigatórios.');
      return;
    }

    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData),
      });
      if (!res.ok) throw new Error('Falha ao salvar cliente.');
      await fetchData();
      setActiveClientModal({ show: false, client: null });
      showNotification('success', 'Cliente gravado com sucesso no CRM.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!window.confirm('Deseja realmente remover este cliente? Seus veículos associados também serão desvinculados.')) return;
    try {
      const res = await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover cliente.');
      await fetchData();
      showNotification('success', 'Cliente e seus veículos foram removidos.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // VEHICLE CRUD FUNCTIONS
  const handleSaveVehicle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const vehicleData: Partial<Vehicle> = {
      id: activeVehicleModal.vehicle?.id || undefined,
      clientId: formData.get('clientId') as string,
      brand: formData.get('brand') as string,
      model: formData.get('model') as string,
      plate: (formData.get('plate') as string).toUpperCase(),
      year: parseInt(formData.get('year') as string) || new Date().getFullYear(),
      color: formData.get('color') as string,
      mileage: parseInt(formData.get('mileage') as string) || 0,
      vin: (formData.get('vin') as string).toUpperCase(),
    };

    if (!vehicleData.clientId || !vehicleData.brand || !vehicleData.model || !vehicleData.plate) {
      showNotification('error', 'Preencha Proprietário, Marca, Modelo e Placa.');
      return;
    }

    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehicleData),
      });
      if (!res.ok) throw new Error('Falha ao salvar veículo.');
      await fetchData();
      setActiveVehicleModal({ show: false, vehicle: null });
      showNotification('success', 'Veículo vinculado com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!window.confirm('Deseja realmente excluir este veículo?')) return;
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao deletar veículo.');
      await fetchData();
      showNotification('success', 'Veículo removido com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // INVENTORY CRUD FUNCTIONS
  const handleSaveInventoryItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const itemData: Partial<InventoryItem> = {
      id: activeInventoryModal.item?.id || undefined,
      name: formData.get('name') as string,
      sku: formData.get('sku') as string,
      category: formData.get('category') as string,
      stock: parseInt(formData.get('stock') as string) || 0,
      minStock: parseInt(formData.get('minStock') as string) || 0,
      costPrice: parseFloat(formData.get('costPrice') as string) || 0,
      sellPrice: parseFloat(formData.get('sellPrice') as string) || 0,
      supplier: formData.get('supplier') as string,
    };

    if (!itemData.name || !itemData.sku || !itemData.sellPrice) {
      showNotification('error', 'Nome, SKU e Preço de Venda são obrigatórios.');
      return;
    }

    try {
      const res = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      if (!res.ok) throw new Error('Falha ao salvar item de estoque.');
      await fetchData();
      setActiveInventoryModal({ show: false, item: null });
      showNotification('success', 'Item de estoque atualizado com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteInventoryItem = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta peça do estoque?')) return;
    try {
      const res = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover item.');
      await fetchData();
      showNotification('success', 'Peça removida do inventário.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // MECHANIC CRUD FUNCTIONS
  const handleSaveMechanic = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const mechData = {
      name: formData.get('name') as string,
      role: formData.get('role') as any,
      specialty: formData.get('specialty') as string,
      commissionRate: parseFloat(formData.get('commissionRate') as string) || 10,
      status: formData.get('status') as 'Ativo' | 'Inativo' || 'Ativo',
    };

    if (!mechData.name || !mechData.specialty) {
      showNotification('error', 'Nome e Especialidade são obrigatórios.');
      return;
    }

    try {
      const res = await fetch('/api/mechanics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mechData),
      });
      if (!res.ok) throw new Error('Falha ao cadastrar técnico.');
      await fetchData();
      setActiveMechanicModal(false);
      showNotification('success', 'Novo técnico cadastrado com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // MANUAL TRANSACTION FUNCTION
  const handleSaveTransaction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const transData = {
      type: formData.get('type') as 'income' | 'expense',
      category: formData.get('category') as string,
      amount: parseFloat(formData.get('amount') as string) || 0,
      description: formData.get('description') as string,
      date: new Date().toISOString(),
      referenceId: null,
    };

    if (!transData.category || transData.amount <= 0 || !transData.description) {
      showNotification('error', 'Preencha a descrição, categoria e um valor positivo.');
      return;
    }

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transData),
      });
      if (!res.ok) throw new Error('Falha ao gravar transação.');
      await fetchData();
      setActiveTransactionModal(false);
      showNotification('success', 'Lançamento financeiro realizado com sucesso.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta transação financeira?')) return;
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Falha ao remover transação.');
      await fetchData();
      showNotification('success', 'Transação financeira removida.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // WORK ORDER FORM CONTROLLERS (Reactive states inside Modal)
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedMechanicId, setSelectedMechanicId] = useState<string>('');
  const [woStatus, setWoStatus] = useState<WorkOrderStatus>('Aguardando Orçamento');
  const [woSymptoms, setWoSymptoms] = useState<string>('');
  const [woDiagnostic, setWoDiagnostic] = useState<string>('');
  const [woNotes, setWoNotes] = useState<string>('');
  const [woPaymentStatus, setWoPaymentStatus] = useState<'Pendente' | 'Pago' | 'Parcelado'>('Pendente');
  const [woPaymentMethod, setWoPaymentMethod] = useState<'Pix' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro' | 'Boleto' | null>(null);
  
  // Dynamic arrays for Parts & Labor in active OS
  const [woParts, setWoParts] = useState<any[]>([]);
  const [woLabor, setWoLabor] = useState<any[]>([]);
  const [woChecklist, setWoChecklist] = useState<any[]>([
    { item: 'Luzes de Painel e Faróis', checked: false },
    { item: 'Níveis de Fluido (Arrefecimento/Freio)', checked: false },
    { item: 'Pressão e Estado de Desgaste dos Pneus', checked: false },
    { item: 'Funcionamento do Ar Condicionado', checked: false },
    { item: 'Estado das Palhetas do Para-brisa', checked: false }
  ]);

  // Open OS Modal for creation/editing
  const openWorkOrderModal = (order: WorkOrder | null) => {
    setAiDiagnosticResult(null);
    setAiSymptomsInput('');
    if (order) {
      setSelectedClientId(order.clientId);
      setSelectedVehicleId(order.vehicleId);
      setSelectedMechanicId(order.mechanicId);
      setWoStatus(order.status);
      setWoSymptoms(order.symptoms);
      setWoDiagnostic(order.diagnostic);
      setWoNotes(order.notes || '');
      setWoPaymentStatus(order.paymentStatus);
      setWoPaymentMethod(order.paymentMethod);
      setWoParts(order.parts);
      setWoLabor(order.labor);
      setWoChecklist(order.checklist);
      setAiSymptomsInput(order.symptoms);
      setActiveWorkOrderModal({ show: true, order });
    } else {
      setSelectedClientId(clients[0]?.id || '');
      // Automatically select first vehicle of selected client if possible
      const clientVehicles = vehicles.filter(v => v.clientId === (clients[0]?.id || ''));
      setSelectedVehicleId(clientVehicles[0]?.id || '');
      setSelectedMechanicId(mechanics[0]?.id || '');
      setWoStatus('Aguardando Orçamento');
      setWoSymptoms('');
      setWoDiagnostic('');
      setWoNotes('');
      setWoPaymentStatus('Pendente');
      setWoPaymentMethod(null);
      setWoParts([]);
      setWoLabor([]);
      setWoChecklist([
        { item: 'Luzes de Painel e Faróis', checked: false },
        { item: 'Níveis de Fluido (Arrefecimento/Freio)', checked: false },
        { item: 'Pressão e Estado de Desgaste dos Pneus', checked: false },
        { item: 'Funcionamento do Ar Condicionado', checked: false },
        { item: 'Estado das Palhetas do Para-brisa', checked: false }
      ]);
      setActiveWorkOrderModal({ show: true, order: null });
    }
  };

  // Add parts/labor manually inside the OS
  const addPartToWo = (partId: string) => {
    const part = inventory.find(i => i.id === partId);
    if (!part) return;

    // Check if already exists in active list, increment
    const existingIndex = woParts.findIndex(p => p.partId === partId);
    if (existingIndex >= 0) {
      const updated = [...woParts];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].total = updated[existingIndex].quantity * updated[existingIndex].unitPrice;
      setWoParts(updated);
    } else {
      setWoParts([...woParts, {
        partId: part.id,
        name: part.name,
        quantity: 1,
        unitPrice: part.sellPrice,
        total: part.sellPrice
      }]);
    }
  };

  const updateWoPartQty = (index: number, qty: number) => {
    const updated = [...woParts];
    updated[index].quantity = Math.max(1, qty);
    updated[index].total = updated[index].quantity * updated[index].unitPrice;
    setWoParts(updated);
  };

  const removeWoPart = (index: number) => {
    setWoParts(woParts.filter((_, i) => i !== index));
  };

  const addLaborToWo = () => {
    setWoLabor([...woLabor, {
      description: 'Mão de Obra Mecânica',
      hours: 1,
      hourlyRate: 100,
      total: 100
    }]);
  };

  const updateWoLabor = (index: number, field: string, value: any) => {
    const updated = [...woLabor];
    updated[index][field] = value;
    if (field === 'hours' || field === 'hourlyRate') {
      const h = field === 'hours' ? parseFloat(value) || 0 : updated[index].hours;
      const rate = field === 'hourlyRate' ? parseFloat(value) || 0 : updated[index].hourlyRate;
      updated[index].total = h * rate;
    }
    setWoLabor(updated);
  };

  const removeWoLabor = (index: number) => {
    setWoLabor(woLabor.filter((_, i) => i !== index));
  };

  const toggleChecklistItem = (index: number) => {
    const updated = [...woChecklist];
    updated[index].checked = !updated[index].checked;
    setWoChecklist(updated);
  };

  // Dynamic calculations for Active OS
  const activeTotalParts = woParts.reduce((acc, p) => acc + p.total, 0);
  const activeTotalLabor = woLabor.reduce((acc, l) => acc + l.total, 0);
  const activeTotalAmount = activeTotalParts + activeTotalLabor;

  // Run Gemini AI Diagnostics Call
  const handleAiDiagnose = async () => {
    const activeVehicle = vehicles.find(v => v.id === selectedVehicleId);
    if (!aiSymptomsInput.trim()) {
      alert('Por favor, descreva os sintomas ou ruídos do veículo para a IA.');
      return;
    }

    setAiLoading(true);
    setAiDiagnosticResult(null);

    try {
      const res = await fetch('/api/gemini/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: activeVehicle?.brand || '',
          model: activeVehicle?.model || '',
          year: activeVehicle?.year || 0,
          symptoms: aiSymptomsInput
        })
      });

      if (!res.ok) throw new Error('Não foi possível obter diagnóstico do robô.');
      const result = await res.json();
      setAiDiagnosticResult(result);
    } catch (err: any) {
      alert(err.message || 'Erro ao consultar o assistente de IA.');
    } finally {
      setAiLoading(false);
    }
  };

  // Apply AI findings directly to Form
  const applyAiDiagnostic = () => {
    if (!aiDiagnosticResult) return;

    setWoDiagnostic(aiDiagnosticResult.diagnostic || '');
    setWoSymptoms(aiSymptomsInput);

    // Apply Recommended Parts if matches SKU or search name
    if (aiDiagnosticResult.recommendedParts && aiDiagnosticResult.recommendedParts.length > 0) {
      const partsToAdd = aiDiagnosticResult.recommendedParts.map((p: any) => {
        // Try to match a part from our inventory by name (case insensitive match)
        const match = inventory.find(i => i.name.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(i.name.toLowerCase()));
        return {
          partId: match ? match.id : `new-ai-part-${Date.now()}-${Math.random()}`,
          name: p.name,
          quantity: p.quantity || 1,
          unitPrice: match ? match.sellPrice : (p.estimatedCost || 100),
          total: (p.quantity || 1) * (match ? match.sellPrice : (p.estimatedCost || 100))
        };
      });
      setWoParts(partsToAdd);
    }

    // Apply Recommended Labor
    if (aiDiagnosticResult.recommendedLabor && aiDiagnosticResult.recommendedLabor.length > 0) {
      const laborToAdd = aiDiagnosticResult.recommendedLabor.map((l: any) => ({
        description: l.description,
        hours: l.hours || 1,
        hourlyRate: l.estimatedCost ? Math.round(l.estimatedCost / (l.hours || 1)) : 100,
        total: l.estimatedCost || 100
      }));
      setWoLabor(laborToAdd);
    }

    showNotification('success', 'Diagnóstico inteligente e sugestão de orçamento injetados na OS!');
    setAiDiagnosticResult(null);
  };

  // Save full Work Order
  const handleSaveWorkOrder = async () => {
    if (!selectedClientId || !selectedVehicleId || !selectedMechanicId) {
      alert('Cliente, Veículo e Mecânico são obrigatórios.');
      return;
    }

    const orderData: Partial<WorkOrder> = {
      id: activeWorkOrderModal.order?.id || undefined,
      clientId: selectedClientId,
      vehicleId: selectedVehicleId,
      mechanicId: selectedMechanicId,
      entryDate: activeWorkOrderModal.order?.entryDate || new Date().toISOString(),
      exitDate: woStatus === 'Entregue' || woStatus === 'Concluído' ? new Date().toISOString() : null,
      status: woStatus,
      symptoms: woSymptoms,
      diagnostic: woDiagnostic,
      parts: woParts,
      labor: woLabor,
      totalParts: activeTotalParts,
      totalLabor: activeTotalLabor,
      totalAmount: activeTotalAmount,
      paymentStatus: woPaymentStatus,
      paymentMethod: woPaymentMethod,
      checklist: woChecklist,
      notes: woNotes
    };

    try {
      const res = await fetch('/api/work-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      if (!res.ok) throw new Error('Falha ao salvar ordem de serviço.');
      await fetchData();
      setActiveWorkOrderModal({ show: false, order: null });
      showNotification('success', `Ordem de Serviço #${activeWorkOrderModal.order?.id || 'Nova'} gravada com sucesso!`);
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  const handleDeleteWorkOrder = async (id: string) => {
    if (!window.confirm('Excluir permanentemente esta OS? Esta ação é irreversível.')) return;
    try {
      const res = await fetch(`/api/work-orders/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erro ao deletar.');
      await fetchData();
      showNotification('success', 'Ordem de serviço excluída.');
    } catch (err: any) {
      showNotification('error', err.message);
    }
  };

  // Helper getters
  const getClientName = (id: string) => clients.find(c => c.id === id)?.name || 'Cliente Desconhecido';
  const getVehicleDetails = (id: string) => {
    const v = vehicles.find(veh => veh.id === id);
    return v ? `${v.brand} ${v.model} (${v.plate})` : 'Veículo Desconhecido';
  };
  const getMechanicName = (id: string) => mechanics.find(m => m.id === id)?.name || 'Não assinalado';

  // Financial Metrics
  const totalIncomes = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalIncomes - totalExpenses;

  // Stock low items
  const lowStockParts = inventory.filter(p => p.stock <= p.minStock);

  // Filtered lists
  const filteredWorkOrders = workOrders.filter(wo => {
    const clientName = getClientName(wo.clientId).toLowerCase();
    const vehicleText = getVehicleDetails(wo.vehicleId).toLowerCase();
    const diagnosticText = wo.diagnostic.toLowerCase();
    const idText = wo.id.toLowerCase();
    const matchesSearch = clientName.includes(searchQuery.toLowerCase()) ||
                          vehicleText.includes(searchQuery.toLowerCase()) ||
                          diagnosticText.includes(searchQuery.toLowerCase()) ||
                          idText.includes(searchQuery.toLowerCase());
    
    if (osStatusFilter === 'Todas') return matchesSearch;
    return matchesSearch && wo.status === osStatusFilter;
  });

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.document.includes(searchQuery) ||
    c.phone.includes(searchQuery)
  );

  const filteredInventory = inventory.filter(i => 
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    i.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredServices = services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    if (serviceCategoryFilter === 'Todas') return matchesSearch;
    return matchesSearch && s.category === serviceCategoryFilter;
  });

  const filteredAppointments = appointments.filter(a => {
    const matchesSearch = a.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          a.vehicleDetails.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (a.notes || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (appointmentStatusFilter === 'Todos') return matchesSearch;
    return matchesSearch && a.status === appointmentStatusFilter;
  });

  const handleLandingCepLookup = async () => {
    if (!landingCep || landingCep.replace(/\D/g, '').length < 8) {
      alert('Por favor, informe um CEP válido com 8 dígitos.');
      return;
    }
    setLandingCepLoading(true);
    setLandingAddress(null);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${landingCep.replace(/\D/g, '')}/json/`);
      const data = await res.json();
      if (data.erro) {
        alert('CEP não localizado.');
      } else {
        setLandingAddress(data);
      }
    } catch (err) {
      alert('Erro ao buscar CEP. Verifique sua conexão.');
    } finally {
      setLandingCepLoading(false);
    }
  };

  const handleMarketCepLookup = async () => {
    if (!marketCep || marketCep.replace(/\D/g, '').length < 8) {
      alert('Por favor, informe um CEP válido com 8 dígitos.');
      return;
    }
    setMarketCepLoading(true);
    setMarketAddress(null);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${marketCep.replace(/\D/g, '')}/json/`);
      const data = await res.json();
      if (data.erro) {
        alert('CEP não localizado.');
      } else {
        setMarketAddress(data);
      }
    } catch (err) {
      alert('Erro ao buscar CEP. Verifique sua conexão.');
    } finally {
      setMarketCepLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-[#E5E5E5] flex flex-col font-sans p-4 sm:p-6 md:p-8 xl:p-12">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 p-4 border ${notification.type === 'success' ? 'border-primary bg-[#111] text-white' : 'border-red-600 bg-[#111] text-red-500'} flex items-center gap-3 shadow-2xl animate-bounce`}>
          <div className={`w-2 h-2 rounded-full ${notification.type === 'success' ? 'bg-primary' : 'bg-red-600'}`}></div>
          <span className="text-sm font-medium">{notification.message}</span>
        </div>
      )}

      {/* HEADER SECTION - Editorial Aesthetic */}
      <header className="flex flex-col md:flex-row justify-between items-start border-b border-[#222] pb-6 sm:pb-8 gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-white">
            AUTOREPAIR <span className="text-primary">MASTER</span>
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#666]">SaaS Enterprise V1.0</span>
            <span className="hidden sm:inline h-[1px] w-8 bg-[#333]"></span>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-primary">Diagnóstico IA Ativo</span>
            <span className="hidden sm:inline h-[1px] w-8 bg-[#333]"></span>
            <button 
              onClick={handleResetDatabase}
              className="text-[10px] uppercase tracking-[0.2em] font-bold text-yellow-500 hover:text-yellow-400 flex items-center gap-1 transition-colors cursor-pointer"
              title="Restaura banco de dados para os valores padrão do demo"
            >
              <RefreshCw className="w-3 h-3" /> Restaurar Demo
            </button>
          </div>
        </div>
        <div className="text-left md:text-right">
          <div className="text-3xl sm:text-4xl font-serif italic text-white/20 select-none">2026</div>
          <div className="text-[10px] uppercase tracking-widest text-[#666] mt-1">SaaS de Gestão de Alta Performance</div>
        </div>
      </header>

      {/* OVERALL PERFORMANCE METRICS HUD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 border-b border-[#222] pb-8">
        <div className="bg-[#111] p-4 sm:p-5 border border-[#222]">
          <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Faturamento Bruto</span>
          <div className="text-xl sm:text-2xl font-mono text-white flex items-center gap-1">
            R$ {totalIncomes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[9px] text-[#444] block mt-1">Gerado automaticamente por OSs Pagas</span>
        </div>
        <div className="bg-[#111] p-4 sm:p-5 border border-[#222]">
          <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Resultado Líquido</span>
          <div className={`text-xl sm:text-2xl font-mono flex items-center gap-1 ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[9px] text-[#444] block mt-1">Margem operacional real</span>
        </div>
        <div className="bg-[#111] p-4 sm:p-5 border border-[#222]">
          <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Ordens de Serviço</span>
          <div className="text-xl sm:text-2xl font-mono text-primary">{workOrders.length}</div>
          <span className="text-[9px] text-[#444] block mt-1">{workOrders.filter(o => o.status !== 'Concluído' && o.status !== 'Entregue').length} em andamento</span>
        </div>
        <div className="bg-[#111] p-4 sm:p-5 border border-[#222] relative">
          <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Avisos de Peças</span>
          <div className="text-xl sm:text-2xl font-mono flex items-center gap-2">
            <span className={lowStockParts.length > 0 ? 'text-yellow-500' : 'text-white'}>
              {lowStockParts.length}
            </span>
            {lowStockParts.length > 0 && <AlertTriangle className="w-5 h-5 text-yellow-500 animate-pulse" />}
          </div>
          <span className="text-[9px] text-[#444] block mt-1">Abaixo do estoque mínimo</span>
        </div>
      </div>

      {/* MAIN LAYOUT - Sidebar Nav + Content */}
      <div className="flex-1 grid grid-cols-12 gap-6 lg:gap-10 mt-8 items-start">
        
        {/* SIDEBAR NAVIGATION - Grouped & Clean */}
        <nav className="col-span-12 md:col-span-3 xl:col-span-2 flex flex-col gap-2">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#666] mb-2 mt-1 flex items-center gap-2 px-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span> AutoRepair MVP
          </div>

          <button
            onClick={() => { setActiveTab('landing'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'landing'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Home className={`w-4 h-4 ${activeTab === 'landing' ? 'text-primary' : ''}`} />
            Landing Page
          </button>

          <button
            onClick={() => { setActiveTab('services'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'services'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Briefcase className={`w-4 h-4 ${activeTab === 'services' ? 'text-primary' : ''}`} />
            Cadastro de Serviços
          </button>

          <button
            onClick={() => { setActiveTab('appointments'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'appointments'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Calendar className={`w-4 h-4 ${activeTab === 'appointments' ? 'text-primary' : ''}`} />
            Agendamentos
          </button>

          <button
            onClick={() => { setActiveTab('calculator'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'calculator'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Calculator className={`w-4 h-4 ${activeTab === 'calculator' ? 'text-primary' : ''}`} />
            Orçamentista IA
          </button>

          <button
            onClick={() => { setActiveTab('tracking'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'tracking'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Activity className={`w-4 h-4 ${activeTab === 'tracking' ? 'text-primary' : ''}`} />
            Status do Veículo (Cliente)
          </button>

          <button
            onClick={() => { setActiveTab('paint-mixer'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'paint-mixer'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Palette className={`w-4 h-4 ${activeTab === 'paint-mixer' ? 'text-primary' : ''}`} />
            Misturador de Tinta
          </button>

          <button
            onClick={() => { setActiveTab('market-intelligence'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'market-intelligence'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Compass className={`w-4 h-4 ${activeTab === 'market-intelligence' ? 'text-primary' : ''}`} />
            Inteligência Regional
          </button>

          <div className="text-[11px] uppercase tracking-[0.2em] text-[#666] mb-2 mt-6 flex items-center gap-2 px-2 font-bold">
            <span className="w-2 h-2 rounded-full bg-[#555]"></span> Gestão Avançada
          </div>

          <button
            onClick={() => { setActiveTab('dashboard'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'dashboard'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Gauge className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-primary' : ''}`} />
            Painel Geral
          </button>

          <button
            onClick={() => { setActiveTab('work-orders'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'work-orders'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <FileText className={`w-4 h-4 ${activeTab === 'work-orders' ? 'text-primary' : ''}`} />
            Ordens de Serviço
          </button>

          <button
            onClick={() => { setActiveTab('clients'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'clients'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Users className={`w-4 h-4 ${activeTab === 'clients' ? 'text-primary' : ''}`} />
            Clientes & CRM
          </button>

          <button
            onClick={() => { setActiveTab('inventory'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'inventory'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Package className={`w-4 h-4 ${activeTab === 'inventory' ? 'text-primary' : ''}`} />
            Estoque de Peças
          </button>

          <button
            onClick={() => { setActiveTab('financial'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'financial'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <DollarSign className={`w-4 h-4 ${activeTab === 'financial' ? 'text-primary' : ''}`} />
            Fluxo Financeiro
          </button>

          <button
            onClick={() => { setActiveTab('team'); setSearchQuery(''); }}
            className={`flex items-center gap-3 p-3 text-left transition-all font-medium border text-sm ${
              activeTab === 'team'
                ? 'bg-primary/10 border-primary text-white pl-4'
                : 'bg-transparent border-[#222] text-[#888] hover:text-white hover:border-[#444]'
            }`}
          >
            <Wrench className={`w-4 h-4 ${activeTab === 'team' ? 'text-primary' : ''}`} />
            Equipe Técnica
          </button>

          <div className="p-4 bg-[#111] border-l-2 border-primary mt-6">
            <h3 className="text-[10px] uppercase font-bold tracking-widest text-[#888] mb-1">Status Pipeline</h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
              <span className="text-xs font-mono text-white">Criptografado / Ativo</span>
            </div>
          </div>
        </nav>

        {/* WORKSPACE AREA */}
        <main className="col-span-12 md:col-span-9 xl:col-span-10">

          {/* SEARCH & FILTERS BAR (For tables views) */}
          {activeTab !== 'landing' && activeTab !== 'market-intelligence' && activeTab !== 'dashboard' && activeTab !== 'team' && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#555]" />
                <input
                  type="text"
                  placeholder={
                    activeTab === 'work-orders' ? 'Pesquisar ordens por cliente, veículo ou diagnóstico...' :
                    activeTab === 'clients' ? 'Pesquisar cliente por nome, documento ou telefone...' :
                    activeTab === 'inventory' ? 'Pesquisar por peça, código SKU ou categoria...' :
                    activeTab === 'services' ? 'Pesquisar serviços por nome, categoria ou descrição...' :
                    activeTab === 'appointments' ? 'Pesquisar agendamentos por cliente ou veículo...' :
                    'Pesquisar...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#111] border border-[#222] text-sm text-white"
                />
              </div>

              {activeTab === 'work-orders' && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <select
                    value={osStatusFilter}
                    onChange={(e) => setOsStatusFilter(e.target.value)}
                    className="w-full sm:w-auto text-sm px-4 py-2 bg-[#111] border border-[#222] text-white"
                  >
                    <option value="Todas">Todos os Status</option>
                    <option value="Aguardando Orçamento">Aguardando Orçamento</option>
                    <option value="Aprovado">Aprovado</option>
                    <option value="Em Execução">Em Execução</option>
                    <option value="Concluído">Concluído</option>
                    <option value="Entregue">Entregue</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
              )}

              {activeTab === 'services' && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <select
                    value={serviceCategoryFilter}
                    onChange={(e) => setServiceCategoryFilter(e.target.value)}
                    className="w-full sm:w-auto text-sm px-4 py-2 bg-[#111] border border-[#222] text-white"
                  >
                    <option value="Todas">Todas as Categorias</option>
                    <option value="Funilaria">Funilaria</option>
                    <option value="Pintura">Pintura</option>
                    <option value="Martelinho">Martelinho de Ouro</option>
                    <option value="Estética">Estética Automotiva</option>
                    <option value="Outros">Outros Serviços</option>
                  </select>
                  <button
                    onClick={() => setActiveServiceModal({ show: true, service: null })}
                    className="bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-2 border border-primary whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Novo Serviço
                  </button>
                </div>
              )}

              {activeTab === 'appointments' && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <select
                    value={appointmentStatusFilter}
                    onChange={(e) => setAppointmentStatusFilter(e.target.value)}
                    className="w-full sm:w-auto text-sm px-4 py-2 bg-[#111] border border-[#222] text-white"
                  >
                    <option value="Todos">Todos os Status</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Confirmado">Confirmado</option>
                    <option value="Em Atendimento">Em Atendimento</option>
                    <option value="Concluído">Concluído</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                  <button
                    onClick={() => setActiveAppointmentModal({ show: true, appointment: null })}
                    className="bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-2 border border-primary whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Novo Agendamento
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: LANDING PAGE */}
          {activeTab === 'landing' && (
            <div className="space-y-12 animate-fade-in">
              {/* HERO SECTION */}
              <div className="p-8 md:p-12 bg-gradient-to-br from-[#141414] via-[#111] to-[#0A0A0A] border border-[#222] relative overflow-hidden">
                <div className="absolute -right-12 -bottom-12 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="max-w-3xl space-y-6 relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-xs font-bold uppercase tracking-widest rounded-full">
                    <Sparkles className="w-3.5 h-3.5" /> AutoRepair SaaS v1.0.0 — Capítulo 02
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-light text-white leading-tight">
                    Gestão Especializada para Oficinas de <span className="font-serif italic text-primary">Funilaria & Pintura</span>
                  </h1>
                  <p className="text-sm sm:text-base text-[#999] leading-relaxed">
                    A plataforma moderna criada para substituir cadernos, planilhas e processos manuais por uma gestão centralizada, ágil e inteligente. Da recepção ao orçamento, impulsione a produtividade da sua oficina.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      onClick={() => setActiveTab('appointments')}
                      className="bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 border border-primary transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-primary/20"
                    >
                      <Calendar className="w-4 h-4" /> Ver Agendamentos
                    </button>
                    <button
                      onClick={() => setActiveTab('services')}
                      className="bg-transparent hover:bg-[#222] text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 border border-[#333] transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Briefcase className="w-4 h-4" /> Catálogo de Serviços
                    </button>
                    <button
                      onClick={() => setActiveTab('market-intelligence')}
                      className="bg-transparent hover:bg-[#222] text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 border border-[#333] transition-all flex items-center gap-2 cursor-pointer text-primary"
                    >
                      <Compass className="w-4 h-4" /> Comparador Regional
                    </button>
                  </div>
                </div>
              </div>

              {/* METRICS & VALUE PROP */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-medium text-white">100% Especializado</h3>
                  <p className="text-xs text-[#888] leading-relaxed">
                    Focado exclusivamente em funilaria, pintura automotiva, martelinho e estética. Diferente dos ERPs genéricos de mecânica.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-medium text-white">Produtividade Operacional</h3>
                  <p className="text-xs text-[#888] leading-relaxed">
                    Acompanhamento por etapas de reparo, histórico dos veículos por placa e redução drástica de retornos por erros no orçamento.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-medium text-white">Consulta ViaCEP Integrada</h3>
                  <p className="text-xs text-[#888] leading-relaxed">
                    Autocompletar de endereços em tempo real para agendamentos e clientes através de integração direta com a API ViaCEP.
                  </p>
                </div>
              </div>

              {/* INTERACTIVE VIACEP DEMO BOX */}
              <div className="p-8 bg-[#111] border border-[#222] space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222] pb-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-primary block">Demonstrativo da API ViaCEP</span>
                    <h3 className="text-xl font-light text-white">Consulta Rápida de Endereço por CEP</h3>
                  </div>
                  <span className="text-xs text-[#666]">Integração nativa sem necessidade de digitação manual</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5 space-y-1">
                    <label className="text-[10px] uppercase text-[#777] block font-bold">Informe o CEP do Cliente</label>
                    <input
                      type="text"
                      placeholder="Ex: 01310-100 ou 13010000"
                      value={landingCep}
                      onChange={(e) => setLandingCep(e.target.value)}
                      className="w-full px-4 py-3 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <button
                      onClick={handleLandingCepLookup}
                      disabled={landingCepLoading}
                      className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest py-3.5 px-4 border border-primary transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {landingCepLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                      Consultar ViaCEP
                    </button>
                  </div>
                </div>

                {landingAddress && (
                  <div className="p-4 bg-[#161616] border border-primary/30 text-xs space-y-2 animate-fade-in">
                    <div className="flex items-center gap-2 text-primary font-bold uppercase text-[10px] tracking-widest">
                      <Check className="w-4 h-4" /> Endereço Localizado pela API
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-white">
                      <div><strong className="text-[#888]">Logradouro:</strong> {landingAddress.logradouro || 'N/A'}</div>
                      <div><strong className="text-[#888]">Bairro:</strong> {landingAddress.bairro || 'N/A'}</div>
                      <div><strong className="text-[#888]">Cidade/UF:</strong> {landingAddress.localidade} - {landingAddress.uf}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* PERSONAS TARGETING */}
              <div className="space-y-6">
                <div className="border-b border-[#222] pb-3">
                  <h3 className="text-xl font-light text-white">Desenhado para Toda a Equipe da Oficina</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 bg-[#111] border border-[#222] space-y-2">
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Persona 01</span>
                    <h4 className="text-base font-medium text-white">Proprietário</h4>
                    <p className="text-xs text-[#888]">Visão financeira, indicadores de margem, controle de fluxo e previsibilidade de caixa.</p>
                  </div>
                  <div className="p-5 bg-[#111] border border-[#222] space-y-2">
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Persona 02</span>
                    <h4 className="text-base font-medium text-white">Recepcionista</h4>
                    <p className="text-xs text-[#888]">Rapidez para agendar serviços, consultar histórico por placa e cadastrar clientes.</p>
                  </div>
                  <div className="p-5 bg-[#111] border border-[#222] space-y-2">
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Persona 03</span>
                    <h4 className="text-base font-medium text-white">Consultor Técnico</h4>
                    <p className="text-xs text-[#888]">Registro fotográfico, análise de peças/tintas e acompanhamento das etapas do reparo.</p>
                  </div>
                  <div className="p-5 bg-[#111] border border-[#222] space-y-2">
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Persona 04</span>
                    <h4 className="text-base font-medium text-white">Cliente</h4>
                    <p className="text-xs text-[#888]">Transparência com orçamento explicativo, prazos cumpridos e rastreabilidade do veículo.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: CADASTRO DE SERVIÇOS */}
          {activeTab === 'services' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111] border border-[#222] p-6">
                <div>
                  <h2 className="text-xl font-light text-white">Catálogo de Serviços de Reparação</h2>
                  <p className="text-xs text-[#888] mt-1">Gerencie a tabela de preços, tempo estimado de reparo e categorias operacionais.</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="px-3 py-1.5 bg-[#181818] border border-[#222] text-[#aaa]">
                    Total: <strong className="text-white font-mono">{filteredServices.length}</strong>
                  </div>
                </div>
              </div>

              {filteredServices.length === 0 ? (
                <div className="p-12 text-center bg-[#111] border border-[#222] text-[#666] space-y-3">
                  <Briefcase className="w-10 h-10 mx-auto opacity-30" />
                  <p className="text-sm">Nenhum serviço encontrado no catálogo com o filtro atual.</p>
                  <button
                    onClick={() => setActiveServiceModal({ show: true, service: null })}
                    className="text-xs text-primary hover:underline font-bold uppercase tracking-widest"
                  >
                    + Cadastrar Primeiro Serviço
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredServices.map((service) => (
                    <div key={service.id} className="p-6 bg-[#111] border border-[#222] hover:border-[#333] transition-all flex flex-col justify-between space-y-4 relative group">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] uppercase font-bold px-2.5 py-1 tracking-wider border ${
                            service.category === 'Pintura' ? 'bg-blue-950/40 text-blue-400 border-blue-900/50' :
                            service.category === 'Funilaria' ? 'bg-amber-950/40 text-amber-400 border-amber-900/50' :
                            service.category === 'Martelinho' ? 'bg-yellow-950/40 text-yellow-400 border-yellow-900/50' :
                            service.category === 'Estética' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50' :
                            'bg-gray-800 text-gray-300 border-gray-700'
                          }`}>
                            {service.category}
                          </span>
                          <span className="text-xs text-[#888] font-mono flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#666]" /> {service.estimatedTime}
                          </span>
                        </div>
                        <h3 className="text-lg font-medium text-white">{service.name}</h3>
                        <p className="text-xs text-[#888] line-clamp-3 leading-relaxed">{service.description}</p>
                      </div>

                      <div className="pt-4 border-t border-[#222] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] uppercase text-[#666] block font-bold">Valor Base</span>
                          <span className="text-lg font-bold font-mono text-primary">
                            R$ {service.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setActiveServiceModal({ show: true, service })}
                            className="p-2 bg-[#181818] border border-[#222] hover:border-[#444] text-white transition-all cursor-pointer"
                            title="Editar serviço"
                          >
                            <Edit3 className="w-4 h-4 text-gray-300" />
                          </button>
                          <button
                            onClick={() => handleDeleteService(service.id)}
                            className="p-2 bg-[#181818] border border-[#222] hover:border-red-900 text-red-400 transition-all cursor-pointer"
                            title="Excluir serviço"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: AGENDAMENTOS */}
          {activeTab === 'appointments' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111] border border-[#222] p-6">
                <div>
                  <h2 className="text-xl font-light text-white">Agendamentos da Oficina</h2>
                  <p className="text-xs text-[#888] mt-1">Gerencie solicitações de avaliação, vistoria e entrada de veículos para funilaria/pintura.</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <div className="px-3 py-1.5 bg-[#181818] border border-[#222] text-[#aaa]">
                    Total: <strong className="text-white">{appointments.length}</strong>
                  </div>
                  <div className="px-3 py-1.5 bg-amber-950/30 border border-amber-900/50 text-amber-400">
                    Pendentes: <strong>{appointments.filter(a => a.status === 'Pendente').length}</strong>
                  </div>
                </div>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center bg-[#111] border border-[#222] text-[#666] space-y-3">
                  <Calendar className="w-10 h-10 mx-auto opacity-30" />
                  <p className="text-sm">Nenhum agendamento cadastrado ou correspondente ao filtro.</p>
                  <button
                    onClick={() => setActiveAppointmentModal({ show: true, appointment: null })}
                    className="text-xs text-primary hover:underline font-bold uppercase tracking-widest"
                  >
                    + Criar Novo Agendamento
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAppointments.map((app) => {
                    const relatedService = services.find(s => s.id === app.serviceId);
                    return (
                      <div key={app.id} className="p-6 bg-[#111] border border-[#222] hover:border-[#333] transition-all space-y-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222] pb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
                              <User className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-base font-medium text-white">{app.clientName}</h3>
                              <p className="text-xs font-mono text-[#888]">{app.clientPhone} {app.clientEmail && `• ${app.clientEmail}`}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] uppercase font-bold px-3 py-1 tracking-wider border ${
                              app.status === 'Confirmado' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50' :
                              app.status === 'Pendente' ? 'bg-amber-950/40 text-amber-400 border-amber-900/50' :
                              app.status === 'Em Atendimento' ? 'bg-blue-950/40 text-blue-400 border-blue-900/50' :
                              app.status === 'Concluído' ? 'bg-purple-950/40 text-purple-400 border-purple-900/50' :
                              'bg-red-950/40 text-red-400 border-red-900/50'
                            }`}>
                              {app.status}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => setActiveAppointmentModal({ show: true, appointment: app })}
                                className="p-2 bg-[#181818] border border-[#222] hover:border-[#444] text-white transition-all cursor-pointer"
                                title="Editar Agendamento"
                              >
                                <Edit3 className="w-4 h-4 text-gray-300" />
                              </button>
                              <button
                                onClick={() => handleDeleteAppointment(app.id)}
                                className="p-2 bg-[#181818] border border-[#222] hover:border-red-900 text-red-400 transition-all cursor-pointer"
                                title="Cancelar / Remover"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="text-[10px] uppercase text-[#666] block font-bold">Veículo</span>
                            <span className="text-white font-medium flex items-center gap-1 mt-0.5">
                              <Car className="w-3.5 h-3.5 text-primary" /> {app.vehicleDetails}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-[#666] block font-bold">Serviço Solicitado</span>
                            <span className="text-white font-medium flex items-center gap-1 mt-0.5">
                              <Briefcase className="w-3.5 h-3.5 text-primary" /> {relatedService ? relatedService.name : 'Serviço Personalizado'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase text-[#666] block font-bold">Data & Horário</span>
                            <span className="text-white font-mono flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3.5 h-3.5 text-primary" /> {new Date(app.appointmentDate).toLocaleString('pt-BR')}
                            </span>
                          </div>
                        </div>

                        {(app.address || app.notes) && (
                          <div className="pt-3 border-t border-[#1a1a1a] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#888]">
                            {app.address && (
                              <div className="flex items-start gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                <span><strong className="text-[#aaa]">Endereço ViaCEP:</strong> {app.address} ({app.cep})</span>
                              </div>
                            )}
                            {app.notes && (
                              <div className="flex items-start gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                                <span><strong className="text-[#aaa]">Observações:</strong> {app.notes}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: INTELIGÊNCIA DE MERCADO */}
          {activeTab === 'market-intelligence' && (
            <div className="space-y-8 animate-fade-in">
              <div className="p-8 bg-[#111] border border-[#222] space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs tracking-widest">
                  <Compass className="w-4 h-4" /> Inteligência de Mercado Regional
                </div>
                <h2 className="text-2xl font-light text-white">Comparador de Preços por CEP & Zona Geográfica</h2>
                <p className="text-xs sm:text-sm text-[#888] leading-relaxed max-w-3xl">
                  Análise regional simulada para alinhamento de tabela tarifária. O sistema realiza busca por CEP via ViaCEP para determinar a zona comercial e apresenta médias regionais de mão de obra de pintura e funilaria.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4 items-end">
                  <div className="md:col-span-6 space-y-1">
                    <label className="text-[10px] uppercase text-[#777] block font-bold">Informe o CEP para Análise da Região</label>
                    <input
                      type="text"
                      placeholder="Ex: 01310-100"
                      value={marketCep}
                      onChange={(e) => setMarketCep(e.target.value)}
                      className="w-full px-4 py-3 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <button
                      onClick={handleMarketCepLookup}
                      disabled={marketCepLoading}
                      className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest py-3.5 px-4 border border-primary transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {marketCepLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                      Analisar Região
                    </button>
                  </div>
                </div>

                {marketAddress && (
                  <div className="p-4 bg-[#161616] border border-primary/30 text-xs space-y-2 animate-fade-in mt-4">
                    <div className="flex items-center gap-2 text-primary font-bold uppercase text-[10px] tracking-widest">
                      <MapPin className="w-4 h-4" /> Região Selecionada: {marketAddress.bairro}, {marketAddress.localidade} - {marketAddress.uf}
                    </div>
                  </div>
                )}
              </div>

              {/* COMPARISON CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest">Pintura por Peça</span>
                  <div className="text-2xl font-bold font-mono text-white">R$ 480,00 <span className="text-xs text-[#888] font-sans font-normal">/ média</span></div>
                  <p className="text-xs text-[#888]">
                    Sua oficina cobra em média R$ 450,00. Você está <strong className="text-emerald-400">6.2% mais competitivo</strong> do que a média regional.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-widest">Funilaria Leve / Média</span>
                  <div className="text-2xl font-bold font-mono text-white">R$ 580,00 <span className="text-xs text-[#888] font-sans font-normal">/ hora técnica</span></div>
                  <p className="text-xs text-[#888]">
                    Sua oficina cobra R$ 600,00. Tabela alinhada com padrão premium e garantia estendida.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-3">
                  <span className="text-[10px] uppercase font-bold text-yellow-400 tracking-widest">Martelinho de Ouro</span>
                  <div className="text-2xl font-bold font-mono text-white">R$ 260,00 <span className="text-xs text-[#888] font-sans font-normal">/ peça</span></div>
                  <p className="text-xs text-[#888]">
                    Sua oficina cobra R$ 250,00. Preço excelente para atração de novos clientes de pequeno reparo.
                  </p>
                </div>
              </div>

              {/* REGIONAL RANKING TABLE */}
              <div className="bg-[#111] border border-[#222] p-6 space-y-4">
                <h3 className="text-base font-medium text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" /> Benchmarking de Oficinas na Zona
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#aaa]">
                    <thead className="bg-[#181818] border-b border-[#222] uppercase font-bold text-[10px] text-[#777]">
                      <tr>
                        <th className="p-3">Oficina</th>
                        <th className="p-3">Especialidade</th>
                        <th className="p-3">Pintura (Peça)</th>
                        <th className="p-3">Prazo Médio</th>
                        <th className="p-3">Avaliação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1a1a1a]">
                      <tr className="bg-primary/5">
                        <td className="p-3 font-medium text-white flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-primary fill-primary" /> AutoRepair Master (Sua Oficina)
                        </td>
                        <td className="p-3">Funilaria & Pintura Avançada</td>
                        <td className="p-3 font-mono text-primary font-bold">R$ 450,00</td>
                        <td className="p-3">2 a 3 dias</td>
                        <td className="p-3 text-amber-400 font-bold">4.9 ★★★★★</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-white">Centro Automotivo Zona Sul</td>
                        <td className="p-3">Pintura Rápida & Estética</td>
                        <td className="p-3 font-mono">R$ 490,00</td>
                        <td className="p-3">3 a 4 dias</td>
                        <td className="p-3 text-amber-400 font-bold">4.7 ★★★★☆</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-white">Oficina Express Lataria</td>
                        <td className="p-3">Funilaria Tradicional</td>
                        <td className="p-3 font-mono">R$ 520,00</td>
                        <td className="p-3">4 a 5 dias</td>
                        <td className="p-3 text-amber-400 font-bold">4.5 ★★★★☆</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: CALCULADORA & ORÇAMENTISTA IA */}
          {activeTab === 'calculator' && (
            <div className="space-y-8 animate-fade-in">
              <div className="p-8 bg-[#111] border border-[#222] space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs tracking-widest">
                  <Calculator className="w-4 h-4" /> Calculadora & Orçamentista com Inteligência Artificial
                </div>
                <h2 className="text-2xl font-light text-white">Estimador de Danos & Orçamento Rápido</h2>
                <p className="text-xs sm:text-sm text-[#888] leading-relaxed max-w-3xl">
                  Selecione as partes danificadas do veículo ou descreva a colisão para a inteligência artificial gerar o orçamento com estimativa de tinta, insumos, horas de funilaria e custo total.
                </p>

                {/* IA GEMINI AUTOMATED GENERATOR */}
                <div className="p-6 bg-[#161616] border border-primary/30 space-y-4 mt-4">
                  <div className="flex items-center gap-2 text-primary text-xs uppercase font-bold tracking-widest">
                    <Sparkles className="w-4 h-4" /> Gerar Orçamento via Descrição Técnica (IA Gemini)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-[10px] uppercase text-[#777] block font-bold">Veículo / Modelo</label>
                      <input
                        type="text"
                        value={calcVehicleModel}
                        onChange={(e) => setCalcVehicleModel(e.target.value)}
                        placeholder="Ex: Chevrolet Onix 2022"
                        className="w-full px-3 py-2 bg-[#111] border border-[#222] text-xs text-white focus:border-primary outline-none"
                      />
                    </div>
                    <div className="md:col-span-8 space-y-1">
                      <label className="text-[10px] uppercase text-[#777] block font-bold">Descrição dos Estragos da Colisão</label>
                      <input
                        type="text"
                        value={calcDamagePrompt}
                        onChange={(e) => setCalcDamagePrompt(e.target.value)}
                        placeholder="Ex: Amassado severo na porta dianteira esquerda e risco profundo no para-choque traseiro"
                        className="w-full px-3 py-2 bg-[#111] border border-[#222] text-xs text-white focus:border-primary outline-none"
                      />
                    </div>
                  </div>

                  <button
                    onClick={async () => {
                      if (!calcDamagePrompt.trim()) return;
                      setCalcAiLoading(true);
                      try {
                        const res = await fetch('/api/gemini/bodywork-estimate', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ description: calcDamagePrompt, vehicleModel: calcVehicleModel })
                        });
                        const data = await res.json();
                        setCalcAiResult(data);
                      } catch (err) {
                        console.error("Erro ao gerar orçamento IA:", err);
                      } finally {
                        setCalcAiLoading(false);
                      }
                    }}
                    disabled={calcAiLoading || !calcDamagePrompt.trim()}
                    className="bg-primary hover:bg-primary/90 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest py-3 px-6 border border-primary transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary/20"
                  >
                    {calcAiLoading ? <Clock className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Analisar com IA & Calcular
                  </button>

                  {calcAiResult && (
                    <div className="p-6 bg-[#111] border border-primary/40 space-y-4 animate-fade-in mt-4">
                      <div className="flex items-center justify-between border-b border-[#222] pb-3">
                        <h3 className="text-sm uppercase font-bold text-white tracking-widest flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-400" /> Relatório de Orçamento Gerado por IA
                        </h3>
                        <span className="text-xs font-mono font-bold text-primary">
                          Total: R$ {calcAiResult.totalEstimated?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <p className="text-xs text-[#aaa] leading-relaxed italic">{calcAiResult.summary}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="p-4 bg-[#181818] border border-[#222] space-y-2">
                          <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Insumos de Pintura</span>
                          <div className="text-[#888] space-y-1">
                            <div>• Tinta Base: <strong>{calcAiResult.paintMaterial?.paintLiters} Litros</strong></div>
                            <div>• Verniz PU: <strong>{calcAiResult.paintMaterial?.clearcoatLiters} Litros</strong></div>
                            <div>• Primer Preparatório: <strong>{calcAiResult.paintMaterial?.primerLiters} Litros</strong></div>
                            <div className="pt-1 text-white font-mono">Custo Material: R$ {calcAiResult.paintMaterial?.materialCost?.toFixed(2)}</div>
                          </div>
                        </div>

                        <div className="p-4 bg-[#181818] border border-[#222] space-y-2">
                          <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Horas de Mão de Obra</span>
                          <div className="text-[#888] space-y-1">
                            <div>• Funilaria / Martelinho: <strong>{calcAiResult.laborHours?.bodyworkHours}h</strong></div>
                            <div>• Preparação / Lixamento: <strong>{calcAiResult.laborHours?.paintPrepHours}h</strong></div>
                            <div>• Polimento Final: <strong>{calcAiResult.laborHours?.polishingHours}h</strong></div>
                            <div className="pt-1 text-white font-mono">Custo Mão de Obra: R$ {calcAiResult.laborHours?.laborCost?.toFixed(2)}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* MANUAL INTERACTIVE CAR SELECTOR */}
              <div className="p-8 bg-[#111] border border-[#222] space-y-6">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-primary" /> Seletor de Peças & Severidade do Reparo
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {[
                    'Para-choque Dianteiro', 'Para-choque Traseiro', 'Capô Dianteiro',
                    'Paralama Dianteiro D', 'Paralama Dianteiro E', 'Porta Dianteira D',
                    'Porta Dianteira E', 'Porta Traseira D', 'Porta Traseira E',
                    'Teto', 'Tampa do Porta-Malas', 'Lateral Traseira D'
                  ].map((part) => {
                    const isSelected = calcSelectedParts.includes(part);
                    const severity = calcSeverities[part] || 'Leve';

                    return (
                      <div
                        key={part}
                        className={`p-4 border transition-all space-y-2 ${
                          isSelected ? 'bg-primary/10 border-primary text-white' : 'bg-[#161616] border-[#222] text-[#888]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">{part}</span>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setCalcSelectedParts([...calcSelectedParts, part]);
                                setCalcSeverities({ ...calcSeverities, [part]: 'Leve' });
                              } else {
                                setCalcSelectedParts(calcSelectedParts.filter(p => p !== part));
                              }
                            }}
                            className="accent-primary cursor-pointer"
                          />
                        </div>

                        {isSelected && (
                          <div className="pt-2 border-t border-[#333] space-y-1">
                            <span className="text-[9px] uppercase font-bold text-[#aaa] block">Severidade</span>
                            <select
                              value={severity}
                              onChange={(e: any) => setCalcSeverities({ ...calcSeverities, [part]: e.target.value })}
                              className="w-full text-[11px] px-2 py-1 bg-[#111] border border-[#333] text-white outline-none"
                            >
                              <option value="Leve">Leve (Pequeno Amassado)</option>
                              <option value="Médio">Médio (Martelinho + Pintura)</option>
                              <option value="Grave">Grave (Troca ou Reparo Estrutural)</option>
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* CALCULATED SUMMARY */}
                <div className="p-6 bg-[#161616] border border-[#222] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest block">Resumo do Orçamento Manual</span>
                    <div className="text-xl font-bold text-white mt-1">
                      {calcSelectedParts.length} {calcSelectedParts.length === 1 ? 'Peça Selecionada' : 'Peças Selecionadas'}
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-[#666] block font-bold">Valor Estimado</span>
                      <span className="text-2xl font-bold font-mono text-primary">
                        R$ {(calcSelectedParts.length * 450).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        const summaryText = `*ORÇAMENTO OFICINA AUTOREPAIR*\n\nVeículo: ${calcVehicleModel}\nPeças: ${calcSelectedParts.join(', ')}\nValor Estimado: R$ ${(calcSelectedParts.length * 450).toFixed(2)}\n\n_Validade: 10 dias_`;
                        navigator.clipboard.writeText(summaryText);
                        alert("Orçamento copiado para a área de transferência! Você pode colar no WhatsApp do cliente.");
                      }}
                      className="bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-5 py-3 border border-primary transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Copy className="w-4 h-4" /> Copiar para WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: STATUS DO VEÍCULO (RASTREAMENTO DO CLIENTE) */}
          {activeTab === 'tracking' && (
            <div className="space-y-8 animate-fade-in">
              <div className="p-8 bg-[#111] border border-[#222] space-y-4 text-center max-w-3xl mx-auto">
                <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center text-primary mx-auto">
                  <Activity className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-light text-white">Portal de Acompanhamento do Cliente</h2>
                <p className="text-xs text-[#888] leading-relaxed">
                  Digite a placa do veículo (Ex: <code className="text-primary font-mono">ABC-1234</code> ou <code className="text-primary font-mono">XYZ-9876</code>) para verificar o progresso em tempo real das etapas de funilaria, pintura e entrega.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <input
                    type="text"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    placeholder="Informe a Placa do Veículo (ex: ABC-1234)"
                    className="flex-1 px-4 py-3 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none font-mono uppercase"
                  />
                  <button
                    onClick={() => {
                      setTrackingSearched(true);
                      const foundOS = workOrders.find(os => {
                        const v = vehicles.find(veh => veh.id === os.vehicleId);
                        return v && v.plate.replace('-', '').toLowerCase() === trackingQuery.replace('-', '').toLowerCase();
                      });
                      setTrackingResult(foundOS || null);
                    }}
                    className="bg-primary hover:bg-primary/90 text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 border border-primary transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4" /> Rastrear Veículo
                  </button>
                </div>
              </div>

              {/* TIMELINE DISPLAY */}
              {trackingSearched && (
                <div className="space-y-6">
                  {!trackingResult ? (
                    <div className="p-8 bg-[#111] border border-[#222] text-center text-[#888] space-y-2">
                      <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                      <p className="text-sm text-white font-medium">Nenhuma Ordem de Serviço em andamento para a placa "{trackingQuery}".</p>
                      <p className="text-xs text-[#666]">Verifique se a placa foi digitada corretamente ou consulte a recepção da oficina.</p>
                    </div>
                  ) : (
                    <div className="p-8 bg-[#111] border border-[#222] space-y-8 animate-fade-in">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222] pb-6">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Ordem de Serviço #{trackingResult.id.slice(-6)}</span>
                          <h3 className="text-xl font-medium text-white mt-1">Status Atual: <span className="text-primary">{trackingResult.status}</span></h3>
                        </div>
                        <div className="text-xs text-[#888] font-mono">
                          Data de Entrada: <strong className="text-white">{new Date(trackingResult.entryDate).toLocaleDateString('pt-BR')}</strong>
                        </div>
                      </div>

                      {/* STEP BY STEP FLOW */}
                      <div className="space-y-6">
                        <h4 className="text-xs uppercase font-bold text-[#888] tracking-widest">Etapas do Reparo de Funilaria & Pintura</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { title: '1. Recepção & Vistoria', status: 'Concluído', icon: Check },
                            { title: '2. Desmontagem de Peças', status: 'Concluído', icon: Check },
                            { title: '3. Funilaria / Lataria', status: trackingResult.status === 'Em Execução' ? 'Em Andamento' : 'Pendente', icon: Clock },
                            { title: '4. Pintura & Estufa', status: trackingResult.status === 'Concluído' ? 'Concluído' : 'Pendente', icon: Clock },
                          ].map((step, idx) => (
                            <div key={idx} className={`p-4 border space-y-2 ${
                              step.status === 'Concluído' ? 'bg-emerald-950/20 border-emerald-900/50 text-emerald-400' :
                              step.status === 'Em Andamento' ? 'bg-primary/10 border-primary text-white animate-pulse' :
                              'bg-[#161616] border-[#222] text-[#666]'
                            }`}>
                              <span className="text-[10px] uppercase font-bold tracking-widest">{step.status}</span>
                              <h5 className="text-sm font-medium">{step.title}</h5>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: MISTURADOR DE TINTA AUTOMOTIVA */}
          {activeTab === 'paint-mixer' && (
            <div className="space-y-8 animate-fade-in">
              <div className="p-8 bg-[#111] border border-[#222] space-y-4">
                <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs tracking-widest">
                  <Palette className="w-4 h-4" /> Laboratório de Pintura & Dosagem de Insumos
                </div>
                <h2 className="text-2xl font-light text-white">Calculadora & Proporção de Tinta Automotiva</h2>
                <p className="text-xs sm:text-sm text-[#888] leading-relaxed max-w-3xl">
                  Calcule a dosagem técnica exata de pigmentos, catalisadores e vernizes por peça para evitar desperdício e garantir o tom de fábrica perfeito.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Código / Nome da Cor</label>
                    <select
                      value={paintColorName}
                      onChange={(e) => setPaintColorName(e.target.value)}
                      className="w-full px-4 py-3 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    >
                      <option value="Branco Summit (Chevrolet)">Branco Summit (Chevrolet - Tinta Poliéster)</option>
                      <option value="Cinza Grafite (VW)">Cinza Grafite Metálico (VW - Tinta Poliéster)</option>
                      <option value="Preto Ouro Negro (Ford)">Preto Ouro Negro Perolizado (Ford)</option>
                      <option value="Vermelho Vermilion (Fiat)">Vermelho Vermilion (Fiat)</option>
                      <option value="Azul Boreal (Hyundai)">Azul Boreal Metálico (Hyundai)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Quantidade de Peças a Pintar</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={paintPartsCount}
                      onChange={(e) => setPaintPartsCount(parseInt(e.target.value) || 1)}
                      className="w-full px-4 py-3 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* DOSAGE CALCULATED CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[10px] uppercase font-bold text-blue-400 tracking-widest">Tinta Base Poliéster</span>
                  <div className="text-2xl font-bold font-mono text-white">{(paintPartsCount * 180).toFixed(0)} g</div>
                  <p className="text-xs text-[#888]">
                    Proporção técnica: 180g por peça para cobertura completa em 2 demãos.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-widest">Verniz Alto Sólidos 2:1</span>
                  <div className="text-2xl font-bold font-mono text-white">{(paintPartsCount * 150).toFixed(0)} ml</div>
                  <p className="text-xs text-[#888]">
                    Brilho de fábrica e proteção UV com resina acrílica pura.
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest">Catalisador Rápido</span>
                  <div className="text-2xl font-bold font-mono text-white">{(paintPartsCount * 75).toFixed(0)} ml</div>
                  <p className="text-xs text-[#888]">
                    Proporção 2:1 (metade do volume do verniz PU).
                  </p>
                </div>

                <div className="p-6 bg-[#111] border border-[#222] space-y-2">
                  <span className="text-[10px] uppercase font-bold text-purple-400 tracking-widest">Diluente / Solvente PU</span>
                  <div className="text-2xl font-bold font-mono text-white">{(paintPartsCount * 45).toFixed(0)} ml</div>
                  <p className="text-xs text-[#888]">
                    Ajuste de viscosidade para aplicação uniforme com pistola HVLP.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 1. DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              <div className="p-8 bg-[#111] border border-[#222] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="absolute top-0 right-0 p-4 text-[70px] font-black text-white/5 pointer-events-none">IA</div>
                <div className="space-y-3 max-w-2xl">
                  <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary">SaaS Assistente Especialista</span>
                  <h2 className="text-2xl sm:text-3xl font-light text-white leading-tight">
                    Utilize <span className="font-serif italic text-primary">Diagnóstico Inteligente</span> integrado para prever falhas mecânicas.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#888] leading-relaxed">
                    O AutoRepair Master está conectado ao modelo Gemini de última geração. Ao abrir ou editar uma Ordem de Serviço, descreva os ruídos ou falhas apontadas pelo cliente e obtenha na hora possíveis causas, estimativas de tempo e sugestões de peças e mão de obra de reposição.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('work-orders');
                    openWorkOrderModal(null);
                  }}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-4.5 border border-primary transition-all flex items-center justify-center gap-2 cursor-pointer self-start md:self-center"
                >
                  <Sparkles className="w-4 h-4" /> Nova OS com IA
                </button>
              </div>

              {/* TWO COLUMN GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* RECENT WORK ORDERS (8 cols) */}
                <div className="lg:col-span-8 bg-[#111] border border-[#222] p-6 space-y-6">
                  <div className="flex justify-between items-center border-b border-[#222] pb-4">
                    <h3 className="text-xs uppercase font-bold tracking-widest text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" /> Ordens de Serviço Recentes
                    </h3>
                    <button
                      onClick={() => setActiveTab('work-orders')}
                      className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                    >
                      Ver todas <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {workOrders.length === 0 ? (
                      <p className="text-xs text-[#666] text-center py-6">Nenhuma ordem de serviço cadastrada.</p>
                    ) : (
                      workOrders.slice(0, 5).map((order) => {
                        const statusColorMap: Record<WorkOrderStatus, string> = {
                          'Aguardando Orçamento': 'border-yellow-500/30 text-yellow-500 bg-yellow-500/5',
                          'Aprovado': 'border-blue-500/30 text-blue-500 bg-blue-500/5',
                          'Em Execução': 'border-orange-500/30 text-orange-500 bg-orange-500/5',
                          'Concluído': 'border-green-500/30 text-green-500 bg-green-500/5',
                          'Entregue': 'border-purple-500/30 text-purple-500 bg-purple-500/5',
                          'Cancelado': 'border-red-500/30 text-red-500 bg-red-500/5'
                        };
                        return (
                          <div 
                            key={order.id}
                            onClick={() => openWorkOrderModal(order)}
                            className="p-4 bg-[#151515] border border-[#222] hover:border-[#333] transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-xs font-bold text-white">{order.id}</span>
                                <span className={`text-[10px] px-2 py-0.5 border font-mono ${statusColorMap[order.status]}`}>
                                  {order.status}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-[#E5E5E5]">{getClientName(order.clientId)}</p>
                              <p className="text-xs text-[#888] font-mono">{getVehicleDetails(order.vehicleId)}</p>
                            </div>
                            <div className="text-right flex flex-col items-end w-full sm:w-auto">
                              <span className="text-sm font-mono text-white font-semibold">
                                R$ {order.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[10px] text-[#666]">
                                Entrada: {new Date(order.entryDate).toLocaleDateString('pt-BR')}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* LOW STOCK & QUICK ACTIONS (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* LOW STOCK WARNING PANELS */}
                  <div className="bg-[#111] border border-[#222] p-6 space-y-4">
                    <h3 className="text-xs uppercase font-bold tracking-widest text-white flex items-center gap-2 border-b border-[#222] pb-4">
                      <ShieldAlert className="w-4 h-4 text-yellow-500" /> Alertas de Estoque Baixo
                    </h3>
                    <div className="space-y-3">
                      {lowStockParts.length === 0 ? (
                        <p className="text-xs text-green-500 flex items-center gap-2">
                          <Check className="w-4 h-4" /> Estoque regular e otimizado.
                        </p>
                      ) : (
                        lowStockParts.map(part => (
                          <div key={part.id} className="p-3 bg-yellow-500/5 border border-yellow-500/20 flex justify-between items-center">
                            <div>
                              <p className="text-xs font-bold text-white">{part.name}</p>
                              <p className="text-[10px] text-[#666] font-mono">SKU: {part.sku}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-mono font-bold text-yellow-500">{part.stock} un</span>
                              <p className="text-[9px] text-[#666]">mín: {part.minStock}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* QUICK STATS FINANCIAL GRAPH INSPIRED SVG */}
                  <div className="bg-[#111] border border-[#222] p-6 space-y-4">
                    <h3 className="text-xs uppercase font-bold tracking-widest text-white border-b border-[#222] pb-4">
                      Desempenho Comercial
                    </h3>
                    <div className="pt-2">
                      <div className="flex justify-between text-xs text-[#999] mb-2 font-mono">
                        <span>Entradas: R$ {totalIncomes.toFixed(0)}</span>
                        <span>Saídas: R$ {totalExpenses.toFixed(0)}</span>
                      </div>
                      
                      {/* GORGEOUS MINIMALIST SVG BAR CHART */}
                      <div className="h-28 bg-[#151515] border border-[#222] flex items-end justify-around p-2 relative">
                        <div className="absolute top-2 left-2 text-[9px] text-[#444] font-mono uppercase tracking-widest">Balancete Caixa</div>
                        {/* Income Bar */}
                        <div className="flex flex-col items-center w-12">
                          <div 
                            className="bg-primary/90 w-6 transition-all duration-500" 
                            style={{ height: `${totalIncomes > 0 ? Math.min(80, (totalIncomes / (totalIncomes + totalExpenses || 1)) * 80) : 10}px` }}
                          ></div>
                          <span className="text-[9px] text-[#666] mt-1 font-mono">Entradas</span>
                        </div>
                        {/* Expense Bar */}
                        <div className="flex flex-col items-center w-12">
                          <div 
                            className="bg-red-600/80 w-6 transition-all duration-500" 
                            style={{ height: `${totalExpenses > 0 ? Math.min(80, (totalExpenses / (totalIncomes + totalExpenses || 1)) * 80) : 10}px` }}
                          ></div>
                          <span className="text-[9px] text-[#666] mt-1 font-mono">Saídas</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 2. CLIENTS & CRM */}
          {activeTab === 'clients' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#222] pb-4">
                <div>
                  <h2 className="text-lg uppercase tracking-wider text-white">Clientes & CRM de Atendimento</h2>
                  <p className="text-xs text-[#666]">Cadastre novos clientes e vincule veículos correspondentes na frota.</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setActiveClientModal({ show: true, client: null })}
                    className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Novo Cliente
                  </button>
                  <button
                    onClick={() => setActiveVehicleModal({ show: true, vehicle: null })}
                    className="bg-transparent border border-[#222] hover:border-[#444] text-[#E5E5E5] text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Car className="w-4 h-4" /> Vincular Veículo
                  </button>
                </div>
              </div>

              {/* CLIENTS LIST CARDS GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredClients.length === 0 ? (
                  <div className="col-span-full bg-[#111] border border-[#222] p-12 text-center text-xs text-[#666]">
                    Nenhum cliente cadastrado correspondendo aos termos buscados.
                  </div>
                ) : (
                  filteredClients.map((client) => {
                    const clientVehicles = vehicles.filter(v => v.clientId === client.id);
                    return (
                      <div key={client.id} className="bg-[#111] border border-[#222] p-6 space-y-4 flex flex-col justify-between hover:border-[#333] transition-all">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div className="space-y-0.5">
                              <h3 className="text-base font-bold text-white uppercase">{client.name}</h3>
                              <p className="text-xs font-mono text-[#666]">{client.document}</p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setActiveClientModal({ show: true, client })}
                                className="p-1.5 hover:bg-[#222] text-[#999] hover:text-white transition-colors cursor-pointer"
                                title="Editar Cadastro"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteClient(client.id)}
                                className="p-1.5 hover:bg-red-500/10 text-[#999] hover:text-red-500 transition-colors cursor-pointer"
                                title="Excluir Cliente"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-[#222] text-[#999]">
                            <div>
                              <span className="text-[10px] text-[#444] uppercase block">Telefone</span>
                              <span className="font-mono text-white">{client.phone}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-[#444] uppercase block">E-mail</span>
                              <span className="text-white break-all">{client.email}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-[10px] text-[#444] uppercase block">Endereço Residencial</span>
                              <span className="text-white text-[11px] leading-tight block">{client.address}</span>
                            </div>
                          </div>
                        </div>

                        {/* CLIENT ASSOCIATED VEHICLES SUBGRID */}
                        <div className="pt-4 border-t border-[#1a1a1a]">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1">
                              <Car className="w-3 h-3" /> Veículos Vinculados ({clientVehicles.length})
                            </span>
                            <button
                              onClick={() => setActiveVehicleModal({ show: true, vehicle: null, preselectedClientId: client.id })}
                              className="text-[9px] uppercase font-bold text-[#888] hover:text-white transition-colors cursor-pointer"
                            >
                              + Adicionar veículo
                            </button>
                          </div>

                          {clientVehicles.length === 0 ? (
                            <p className="text-[10px] italic text-[#444]">Nenhum veículo cadastrado para este cliente.</p>
                          ) : (
                            <div className="space-y-2">
                              {clientVehicles.map(veh => (
                                <div key={veh.id} className="p-2.5 bg-[#151515] border border-[#222] flex justify-between items-center text-xs">
                                  <div>
                                    <span className="font-semibold text-white">{veh.brand} {veh.model}</span>
                                    <span className="text-[10px] font-mono text-[#888] block">Ano: {veh.year} | Cor: {veh.color}</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="font-mono bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-[10px] uppercase font-bold">
                                      {veh.plate}
                                    </span>
                                    <div className="flex gap-1">
                                      <button
                                        onClick={() => setActiveVehicleModal({ show: true, vehicle: veh })}
                                        className="p-1 hover:bg-[#222] text-[#666] hover:text-white cursor-pointer"
                                      >
                                        <Edit3 className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteVehicle(veh.id)}
                                        className="p-1 hover:bg-red-500/10 text-[#666] hover:text-red-500 cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: 3. WORK ORDERS MANAGER */}
          {activeTab === 'work-orders' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#222] pb-4">
                <div>
                  <h2 className="text-lg uppercase tracking-wider text-white">Ordens de Serviço</h2>
                  <p className="text-xs text-[#666]">Abra novos orçamentos, acompanhe a execução técnica e fature as ordens finalizadas.</p>
                </div>
                <button
                  onClick={() => openWorkOrderModal(null)}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Nova Ordem de Serviço
                </button>
              </div>

              {/* WO DATA GRID LIST */}
              <div className="space-y-4">
                {filteredWorkOrders.length === 0 ? (
                  <div className="bg-[#111] border border-[#222] p-12 text-center text-xs text-[#666]">
                    Nenhuma ordem de serviço encontrada com os critérios definidos.
                  </div>
                ) : (
                  filteredWorkOrders.map((order) => {
                    const statusColorMap: Record<WorkOrderStatus, string> = {
                      'Aguardando Orçamento': 'border-yellow-500 text-yellow-500 bg-yellow-500/5',
                      'Aprovado': 'border-blue-500 text-blue-500 bg-blue-500/5',
                      'Em Execução': 'border-orange-500 text-orange-500 bg-orange-500/5',
                      'Concluído': 'border-green-500 text-green-500 bg-green-500/5',
                      'Entregue': 'border-purple-500 text-purple-500 bg-purple-500/5',
                      'Cancelado': 'border-red-500 text-red-500 bg-red-500/5'
                    };
                    return (
                      <div key={order.id} className="bg-[#111] border border-[#222] hover:border-[#333] p-5 sm:p-6 transition-all relative">
                        {/* Status Marker Strip */}
                        <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                          order.status === 'Aguardando Orçamento' ? 'bg-yellow-500' :
                          order.status === 'Aprovado' ? 'bg-blue-500' :
                          order.status === 'Em Execução' ? 'bg-orange-500' :
                          order.status === 'Concluído' ? 'bg-green-500' :
                          order.status === 'Entregue' ? 'bg-purple-500' : 'bg-red-500'
                        }`}></div>

                        <div className="pl-2 sm:pl-4 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="font-mono text-sm font-bold text-white">{order.id}</span>
                                <span className={`text-[10px] px-2 py-0.5 border font-mono uppercase font-bold tracking-wider ${statusColorMap[order.status]}`}>
                                  {order.status}
                                </span>
                                <span className={`text-[10px] font-mono px-2 py-0.5 border ${
                                  order.paymentStatus === 'Pago' ? 'border-green-500/30 text-green-500 bg-green-500/5' : 'border-yellow-500/30 text-yellow-500 bg-yellow-500/5'
                                }`}>
                                  {order.paymentStatus}
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#E5E5E5]">{getClientName(order.clientId)}</p>
                            </div>
                            <div className="flex items-center gap-4 self-stretch sm:self-auto justify-between border-t border-[#222] sm:border-0 pt-3 sm:pt-0">
                              <div className="text-left sm:text-right">
                                <span className="text-xs text-[#666] uppercase block font-mono">Valor Total</span>
                                <span className="text-lg font-mono text-white font-bold">
                                  R$ {order.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => openWorkOrderModal(order)}
                                  className="p-2 hover:bg-[#222] text-[#999] hover:text-white border border-[#222] hover:border-[#444] transition-all cursor-pointer"
                                  title="Ver / Editar OS"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteWorkOrder(order.id)}
                                  className="p-2 hover:bg-red-500/10 text-[#999] hover:text-red-500 border border-[#222] hover:border-[#444] transition-all cursor-pointer"
                                  title="Excluir OS"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs border-t border-b border-[#222] py-4 my-2">
                            <div className="md:col-span-4">
                              <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Veículo</span>
                              <span className="text-white font-medium">{getVehicleDetails(order.vehicleId)}</span>
                            </div>
                            <div className="md:col-span-4">
                              <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Mecânico Assinalado</span>
                              <span className="text-white font-medium">{getMechanicName(order.mechanicId)}</span>
                            </div>
                            <div className="md:col-span-4">
                              <span className="text-[10px] uppercase text-[#666] tracking-wider block mb-1">Datas Administrativas</span>
                              <span className="text-white font-mono">
                                Entrada: {new Date(order.entryDate).toLocaleDateString('pt-BR')} 
                                {order.exitDate && ` | Entrega: ${new Date(order.exitDate).toLocaleDateString('pt-BR')}`}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <span className="text-[10px] uppercase text-primary font-bold block mb-1">Sintomas Descritos</span>
                              <p className="text-xs text-[#999] italic leading-relaxed">"{order.symptoms}"</p>
                            </div>
                            {order.diagnostic && (
                              <div>
                                <span className="text-[10px] uppercase text-[#888] font-bold block mb-1">Laudo e Solução Aplicada</span>
                                <p className="text-xs text-white leading-relaxed">{order.diagnostic}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: 4. INVENTORY MANAGEMENT */}
          {activeTab === 'inventory' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#222] pb-4">
                <div>
                  <h2 className="text-lg uppercase tracking-wider text-white">Inventário de Peças</h2>
                  <p className="text-xs text-[#666]">Gerencie o estoque, controle custos e visualize alertas de estoque mínimo para reposição.</p>
                </div>
                <button
                  onClick={() => setActiveInventoryModal({ show: true, item: null })}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Cadastrar Peça
                </button>
              </div>

              {/* INVENTORY TABLE */}
              <div className="bg-[#111] border border-[#222] overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#222] bg-[#151515] text-[#888] uppercase tracking-wider font-mono text-[10px]">
                      <th className="p-4">SKU / Peça</th>
                      <th className="p-4">Categoria</th>
                      <th className="p-4 text-center">Qtd Atual</th>
                      <th className="p-4 text-center">Qtd Mínima</th>
                      <th className="p-4 text-right">Custo</th>
                      <th className="p-4 text-right">Venda</th>
                      <th className="p-4">Fornecedor</th>
                      <th className="p-4 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInventory.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-12 text-center text-[#666]">Nenhuma peça localizada no catálogo.</td>
                      </tr>
                    ) : (
                      filteredInventory.map((item) => {
                        const isLowStock = item.stock <= item.minStock;
                        return (
                          <tr key={item.id} className="border-b border-[#222] hover:bg-[#151515] transition-all">
                            <td className="p-4">
                              <div className="font-bold text-white">{item.name}</div>
                              <div className="font-mono text-[10px] text-[#666]">{item.sku}</div>
                            </td>
                            <td className="p-4 text-[#999]">{item.category}</td>
                            <td className="p-4 text-center font-mono">
                              <span className={`px-2 py-0.5 font-bold ${isLowStock ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'text-white'}`}>
                                {item.stock} un
                              </span>
                            </td>
                            <td className="p-4 text-center font-mono text-[#666]">{item.minStock} un</td>
                            <td className="p-4 text-right font-mono text-[#999]">
                              R$ {item.costPrice.toFixed(2)}
                            </td>
                            <td className="p-4 text-right font-mono text-white font-semibold">
                              R$ {item.sellPrice.toFixed(2)}
                            </td>
                            <td className="p-4 text-[#888]">{item.supplier}</td>
                            <td className="p-4 text-center">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => setActiveInventoryModal({ show: true, item })}
                                  className="p-1.5 hover:bg-[#222] text-[#999] hover:text-white cursor-pointer"
                                  title="Editar"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteInventoryItem(item.id)}
                                  className="p-1.5 hover:bg-red-500/10 text-[#999] hover:text-red-500 cursor-pointer"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 5. FINANCIAL AUDIT */}
          {activeTab === 'financial' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#222] pb-4">
                <div>
                  <h2 className="text-lg uppercase tracking-wider text-white">Fluxo de Caixa & Transações</h2>
                  <p className="text-xs text-[#666]">Audite lançamentos de despesas e receitas. O faturamento de Ordens de Serviço é gerado automaticamente.</p>
                </div>
                <button
                  onClick={() => setActiveTransactionModal(true)}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Novo Lançamento
                </button>
              </div>

              {/* DYNAMIC FINANCIAL ANALYSIS BOX */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-[#111] p-6 border border-[#222] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-[#666] tracking-widest block mb-1">Total de Entradas</span>
                    <div className="text-2xl font-mono text-green-500 font-bold">R$ {totalIncomes.toFixed(2)}</div>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500/30" />
                </div>
                <div className="bg-[#111] p-6 border border-[#222] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-[#666] tracking-widest block mb-1">Total de Saídas</span>
                    <div className="text-2xl font-mono text-red-500 font-bold">R$ {totalExpenses.toFixed(2)}</div>
                  </div>
                  <TrendingDown className="w-8 h-8 text-red-500/30" />
                </div>
                <div className="bg-[#111] p-6 border border-[#222] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-[#666] tracking-widest block mb-1">Margem Operacional</span>
                    <div className={`text-2xl font-mono font-bold ${netProfit >= 0 ? 'text-white' : 'text-red-500'}`}>
                      {totalIncomes > 0 ? `${((netProfit / totalIncomes) * 100).toFixed(1)}%` : '0%'}
                    </div>
                  </div>
                  <div className="text-xs font-mono text-[#888]">Líquido: R$ {netProfit.toFixed(2)}</div>
                </div>
              </div>

              {/* TRANSACTIONS TABLE */}
              <div className="bg-[#111] border border-[#222]">
                <div className="p-4 bg-[#151515] border-b border-[#222] flex justify-between items-center">
                  <h3 className="text-xs uppercase font-bold tracking-widest text-white">Livro Diário / Razão</h3>
                  <span className="text-[10px] text-[#666] font-mono">{transactions.length} lançamentos contabilizados</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#222] text-[#888] uppercase tracking-wider font-mono text-[10px] bg-[#131313]">
                        <th className="p-4">Data</th>
                        <th className="p-4">Descrição</th>
                        <th className="p-4">Categoria</th>
                        <th className="p-4 text-right">Valor</th>
                        <th className="p-4">OS de Origem</th>
                        <th className="p-4 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-[#666]">Nenhum lançamento financeiro registrado.</td>
                        </tr>
                      ) : (
                        [...transactions].reverse().map((trans) => (
                          <tr key={trans.id} className="border-b border-[#222] hover:bg-[#151515] transition-all">
                            <td className="p-4 font-mono text-[#888]">{new Date(trans.date).toLocaleDateString('pt-BR')}</td>
                            <td className="p-4 text-white font-medium">{trans.description}</td>
                            <td className="p-4">
                              <span className="text-[10px] px-2.5 py-0.5 border border-[#333] bg-[#151515] text-[#999] rounded font-mono">
                                {trans.category}
                              </span>
                            </td>
                            <td className={`p-4 text-right font-mono font-bold ${trans.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                              {trans.type === 'income' ? '+' : '-'} R$ {trans.amount.toFixed(2)}
                            </td>
                            <td className="p-4 font-mono text-[#888]">
                              {trans.referenceId ? (
                                <button 
                                  onClick={() => {
                                    const os = workOrders.find(o => o.id === trans.referenceId);
                                    if (os) openWorkOrderModal(os);
                                  }}
                                  className="text-primary hover:underline cursor-pointer"
                                >
                                  {trans.referenceId}
                                </button>
                              ) : 'N/A'}
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteTransaction(trans.id)}
                                className="p-1.5 hover:bg-red-500/10 text-[#666] hover:text-red-500 rounded cursor-pointer"
                                title="Excluir Transação"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 6. TECHNICAL TEAM */}
          {activeTab === 'team' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#222] pb-4">
                <div>
                  <h2 className="text-lg uppercase tracking-wider text-white">Mecânicos & Equipe Técnica</h2>
                  <p className="text-xs text-[#666]">Gerencie o quadro de colaboradores, atribuições técnicas e taxas de comissionamento operacional.</p>
                </div>
                <button
                  onClick={() => setActiveMechanicModal(true)}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Cadastrar Colaborador
                </button>
              </div>

              {/* TEAM CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mechanics.map((mech) => {
                  const activeWoCount = workOrders.filter(wo => wo.mechanicId === mech.id && ['Aprovado', 'Em Execução'].includes(wo.status)).length;
                  return (
                    <div key={mech.id} className="bg-[#111] border border-[#222] p-6 space-y-4 relative">
                      <span className={`absolute top-4 right-4 text-[10px] px-2 py-0.5 border font-mono ${
                        mech.status === 'Ativo' ? 'border-green-500/30 text-green-500 bg-green-500/5' : 'border-red-500/30 text-red-500 bg-red-500/5'
                      }`}>
                        {mech.status}
                      </span>

                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-primary uppercase font-bold">{mech.role}</span>
                        <h3 className="text-base font-bold text-white uppercase">{mech.name}</h3>
                      </div>

                      <div className="pt-3 border-t border-[#222] space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#666] uppercase text-[10px]">Especialidade</span>
                          <span className="text-white font-medium">{mech.specialty}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#666] uppercase text-[10px]">Taxa de Comissão</span>
                          <span className="text-white font-mono font-semibold">{mech.commissionRate}% por OS</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#666] uppercase text-[10px]">Serviços Ativos</span>
                          <span className="text-white font-mono">{activeWoCount} ordens</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* FOOTER */}
      <footer className="mt-16 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] uppercase tracking-[0.5em] text-[#444] border-t border-[#222] pt-6">
        <span>Copyright © 2026 AutoRepair Master Systems</span>
        <span className="flex items-center gap-4">
          <span>SaaS Executable: AR-MP-7781</span>
          <span className="text-primary font-bold">Encrypted Pipeline Active</span>
        </span>
      </footer>

      {/* ======================================= */}
      {/* 1. MODAL: CLIENT FORM (CREATE / EDIT) */}
      {/* ======================================= */}
      {activeClientModal.show && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white">
                {activeClientModal.client ? 'Editar Cadastro de Cliente' : 'Cadastrar Novo Cliente'}
              </h3>
              <button 
                onClick={() => setActiveClientModal({ show: false, client: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Nome Completo</label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={activeClientModal.client?.name || ''}
                    placeholder="Ex: Carlos Augusto Silva"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">CPF ou CNPJ</label>
                  <input
                    type="text"
                    name="document"
                    defaultValue={activeClientModal.client?.document || ''}
                    placeholder="Ex: 123.456.789-00"
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Telefone Comercial</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    defaultValue={activeClientModal.client?.phone || ''}
                    placeholder="Ex: (11) 98765-4321"
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Endereço de E-mail</label>
                  <input
                    type="email"
                    name="email"
                    defaultValue={activeClientModal.client?.email || ''}
                    placeholder="Ex: carlos.silva@email.com"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Logradouro / Endereço</label>
                  <textarea
                    name="address"
                    rows={2}
                    defaultValue={activeClientModal.client?.address || ''}
                    placeholder="Ex: Av. Paulista, 1000 - Apto 42 - Bela Vista, São Paulo/SP"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveClientModal({ show: false, client: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* 2. MODAL: VEHICLE FORM (CREATE / EDIT) */}
      {/* ======================================= */}
      {activeVehicleModal.show && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white">
                {activeVehicleModal.vehicle ? 'Editar Cadastro de Veículo' : 'Cadastrar Novo Veículo'}
              </h3>
              <button 
                onClick={() => setActiveVehicleModal({ show: false, vehicle: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Proprietário (Cliente CRM)</label>
                  <select
                    name="clientId"
                    defaultValue={activeVehicleModal.vehicle?.clientId || activeVehicleModal.preselectedClientId || ''}
                    className="w-full px-3 py-2 text-sm text-white"
                  >
                    <option value="">Selecione o Cliente Proprietário...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.document})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Marca / Fabricante</label>
                  <input
                    type="text"
                    name="brand"
                    required
                    defaultValue={activeVehicleModal.vehicle?.brand || ''}
                    placeholder="Ex: Chevrolet"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Modelo do Veículo</label>
                  <input
                    type="text"
                    name="model"
                    required
                    defaultValue={activeVehicleModal.vehicle?.model || ''}
                    placeholder="Ex: Onix Hatch LTZ"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Placa</label>
                  <input
                    type="text"
                    name="plate"
                    required
                    defaultValue={activeVehicleModal.vehicle?.plate || ''}
                    placeholder="Ex: ABC1D23"
                    className="w-full px-3 py-2 text-sm font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Ano de Fabricação</label>
                  <input
                    type="number"
                    name="year"
                    defaultValue={activeVehicleModal.vehicle?.year || 2020}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Cor Predominante</label>
                  <input
                    type="text"
                    name="color"
                    defaultValue={activeVehicleModal.vehicle?.color || ''}
                    placeholder="Ex: Cinza Metálico"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Quilometragem Atual (km)</label>
                  <input
                    type="number"
                    name="mileage"
                    defaultValue={activeVehicleModal.vehicle?.mileage || 0}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] tracking-wider block">Número do Chassi (VIN)</label>
                  <input
                    type="text"
                    name="vin"
                    defaultValue={activeVehicleModal.vehicle?.vin || ''}
                    placeholder="Número de chassi completo para homologação..."
                    className="w-full px-3 py-2 text-sm font-mono uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveVehicleModal({ show: false, vehicle: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar Veículo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* 3. MODAL: WORK ORDER INTEGRATED PANEL (CRITICAL FEATURE WITH GEMINI IA) */}
      {/* ======================================= */}
      {activeWorkOrderModal.show && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#111] border border-[#222] w-full max-w-5xl my-8 p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-primary">Modulo de Orçamentos & Serviços</span>
                <h3 className="text-base font-bold text-white uppercase font-mono">
                  {activeWorkOrderModal.order ? `Editar OS #${activeWorkOrderModal.order.id}` : 'Criar Nova Ordem de Serviço'}
                </h3>
              </div>
              <button 
                onClick={() => setActiveWorkOrderModal({ show: false, order: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* THREE COLUMNS GRID: Core Info | Parts & Labor | AI Assistant */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* COL 1: CORE DATA FORM (5 columns) */}
              <div className="lg:col-span-5 space-y-5">
                <div className="space-y-1.5 p-4 bg-[#151515] border border-[#222]">
                  <h4 className="text-[11px] uppercase tracking-wider font-bold text-white mb-2 pb-1 border-b border-[#222]">Vínculos da OS</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] uppercase text-[#666] block">Cliente Proprietário</label>
                      <select
                        value={selectedClientId}
                        onChange={(e) => {
                          const cid = e.target.value;
                          setSelectedClientId(cid);
                          const clientVehs = vehicles.filter(v => v.clientId === cid);
                          setSelectedVehicleId(clientVehs[0]?.id || '');
                        }}
                        className="w-full px-3 py-1.5 text-xs text-white"
                      >
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-[#666] block">Veículo Associado</label>
                      <select
                        value={selectedVehicleId}
                        onChange={(e) => setSelectedVehicleId(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs text-white"
                      >
                        {vehicles.filter(v => v.clientId === selectedClientId).map(v => (
                          <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-[#666] block">Mecânico Responsável</label>
                      <select
                        value={selectedMechanicId}
                        onChange={(e) => setSelectedMechanicId(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs text-white"
                      >
                        {mechanics.map(m => (
                          <option key={m.id} value={m.id}>{m.name} ({m.specialty})</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* STATUS & PAYMENT CONTROLS */}
                <div className="space-y-3 p-4 bg-[#151515] border border-[#222]">
                  <h4 className="text-[11px] uppercase tracking-wider font-bold text-white mb-2 pb-1 border-b border-[#222]">Status & Faturamento</h4>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] uppercase text-[#666] block">Status da OS</label>
                      <select
                        value={woStatus}
                        onChange={(e) => setWoStatus(e.target.value as any)}
                        className="w-full px-2 py-1.5 text-xs text-white"
                      >
                        <option value="Aguardando Orçamento">Aguardando Orçamento</option>
                        <option value="Aprovado">Aprovado</option>
                        <option value="Em Execução">Em Execução</option>
                        <option value="Concluído">Concluído</option>
                        <option value="Entregue">Entregue</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-[#666] block">Situação Financeira</label>
                      <select
                        value={woPaymentStatus}
                        onChange={(e) => setWoPaymentStatus(e.target.value as any)}
                        className="w-full px-2 py-1.5 text-xs text-white"
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Pago">Pago (Faturar)</option>
                        <option value="Parcelado">Parcelado</option>
                      </select>
                    </div>

                    {woPaymentStatus === 'Pago' && (
                      <div className="col-span-2">
                        <label className="text-[10px] uppercase text-[#666] block">Método de Recebimento</label>
                        <select
                          value={woPaymentMethod || 'Pix'}
                          onChange={(e) => setWoPaymentMethod(e.target.value as any)}
                          className="w-full px-2 py-1.5 text-xs text-white"
                        >
                          <option value="Pix">Pix (Instantâneo)</option>
                          <option value="Cartão de Crédito">Cartão de Crédito</option>
                          <option value="Cartão de Débito">Cartão de Débito</option>
                          <option value="Dinheiro">Dinheiro em Espécie</option>
                          <option value="Boleto">Boleto Bancário</option>
                        </select>
                        <span className="text-[9px] text-primary/70 block mt-1">Ao salvar a OS como Pago, um faturamento será criado automaticamente no fluxo financeiro.</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* SYMPTOMS & DIAGNOSTICS FIELDS */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#666] tracking-wider block">Sintomas / Queixa do Cliente</label>
                    <textarea
                      value={woSymptoms}
                      onChange={(e) => {
                        setWoSymptoms(e.target.value);
                        setAiSymptomsInput(e.target.value);
                      }}
                      rows={2}
                      placeholder="Descreva detalhadamente o que o cliente está sentindo ou ouvindo no carro..."
                      className="w-full px-3 py-1.5 text-xs leading-normal"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#666] tracking-wider block">Laudo Técnico / Diagnóstico de Oficina</label>
                    <textarea
                      value={woDiagnostic}
                      onChange={(e) => setWoDiagnostic(e.target.value)}
                      rows={3}
                      placeholder="Resultado da investigação física ou do scanner de diagnóstico..."
                      className="w-full px-3 py-1.5 text-xs leading-normal"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase text-[#666] tracking-wider block">Observações Gerais</label>
                    <input
                      type="text"
                      value={woNotes}
                      onChange={(e) => setWoNotes(e.target.value)}
                      placeholder="Comentários internos ou recomendações futuras..."
                      className="w-full px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                {/* VEHICLE CHECKLIST CHECKBOXES */}
                <div className="p-4 bg-[#151515] border border-[#222] space-y-2">
                  <h4 className="text-[10px] uppercase font-bold tracking-widest text-white border-b border-[#222] pb-1">Checklist de Entrada</h4>
                  <div className="space-y-1.5 text-xs">
                    {woChecklist.map((item, index) => (
                      <label key={index} className="flex items-center gap-2.5 text-[#999] hover:text-white transition-colors cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleChecklistItem(index)}
                          className="rounded border-[#222] text-primary focus:ring-0 w-3.5 h-3.5 bg-transparent"
                        />
                        <span>{item.item}</span>
                      </label>
                    ))}
                  </div>
                </div>

              </div>

              {/* COL 2: PARTS & LABOR ESTIMATOR & GEMINI INTELLIGENCE (7 columns) */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* GEMINI ASSISTANT SUB-PANEL */}
                <div className="p-5 bg-gradient-to-br from-[#1a110a] to-[#111] border border-primary/20 relative">
                  <div className="absolute top-2 right-3 flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-[9px] font-mono text-primary font-bold uppercase tracking-widest">Model: Gemini 3.5 Flash</span>
                  </div>
                  <h4 className="text-xs uppercase font-bold tracking-widest text-white mb-2">Assistente Mecânico de Diagnóstico IA</h4>
                  <p className="text-[11px] text-[#999] mb-4">
                    Obtenha instantaneamente possíveis causas de ruídos, estalos ou falhas eletrônicas e uma sugestão de orçamento de peças e horas de serviço baseada nas especificações do veículo.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[9px] uppercase text-[#888] block mb-1">Queixas para a IA analisar</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={aiSymptomsInput}
                          onChange={(e) => setAiSymptomsInput(e.target.value)}
                          placeholder="Ex: luz de injeção piscando e motor falhando em marcha lenta"
                          className="flex-1 px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          disabled={aiLoading}
                          onClick={handleAiDiagnose}
                          className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-wider px-4 py-2 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          Diagnosticar
                        </button>
                      </div>
                    </div>

                    {/* AI Diagnosis Result Viewer */}
                    {aiDiagnosticResult && (
                      <div className="p-4 bg-[#0C0C0C] border border-primary/30 space-y-3 animate-fade-in text-xs text-[#999]">
                        <h5 className="font-bold text-white uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-primary" /> Diagnóstico Sugerido pela IA
                        </h5>
                        <p className="leading-relaxed text-white text-[11px]">{aiDiagnosticResult.diagnostic}</p>
                        
                        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#222]">
                          <div>
                            <span className="text-[9px] uppercase text-[#666] block">Prováveis Causas</span>
                            <ul className="list-disc list-inside space-y-1 text-[11px]">
                              {aiDiagnosticResult.possibleCauses?.map((cause: string, i: number) => (
                                <li key={i}>{cause}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase text-[#666] block">Peças & Serviços Estimados</span>
                            <div className="text-[10px] text-white space-y-0.5">
                              {aiDiagnosticResult.recommendedParts?.map((p: any, i: number) => (
                                <div key={i}>• {p.name} (x{p.quantity})</div>
                              ))}
                              {aiDiagnosticResult.recommendedLabor?.map((l: any, i: number) => (
                                <div key={i}>• {l.description} ({l.hours}h)</div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-3 border-t border-[#222]">
                          <span className="text-[9px] font-mono uppercase text-[#666]">Tempo estimado de reparo: {aiDiagnosticResult.estimatedTimeHours} horas</span>
                          <button
                            type="button"
                            onClick={applyAiDiagnostic}
                            className="bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Aplicar na Ordem de Serviço
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* PARTS PICKER & TABLE */}
                <div className="space-y-3 bg-[#111] p-4 border border-[#222]">
                  <div className="flex justify-between items-center border-b border-[#222] pb-2">
                    <span className="text-[11px] uppercase font-bold tracking-wider text-white">Peças e Reposição</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#666]">Adicionar do Estoque:</span>
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            addPartToWo(e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="px-2 py-1 text-xs bg-[#111] border border-[#222] text-[#999] rounded"
                      >
                        <option value="">Selecione para adicionar...</option>
                        {inventory.map(item => (
                          <option key={item.id} value={item.id}>{item.name} (Disp: {item.stock})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {woParts.length === 0 ? (
                    <p className="text-xs text-[#555] italic text-center py-4">Nenhuma peça adicionada a esta ordem.</p>
                  ) : (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {woParts.map((part, index) => (
                        <div key={index} className="flex justify-between items-center text-xs bg-[#151515] p-2 border border-[#222]">
                          <div className="font-medium text-white flex-1">{part.name}</div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-[#666]">Qtd:</span>
                              <input
                                type="number"
                                min="1"
                                value={part.quantity}
                                onChange={(e) => updateWoPartQty(index, parseInt(e.target.value) || 1)}
                                className="w-12 text-center p-0.5 bg-[#0C0C0C] border border-[#222] text-xs font-mono text-white"
                              />
                            </div>
                            <div className="font-mono text-right w-20 text-white font-medium">
                              R$ {part.total.toFixed(2)}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeWoPart(index)}
                              className="text-[#666] hover:text-red-500 cursor-pointer p-0.5"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* LABOR / MÃO DE OBRA MANAGER */}
                <div className="space-y-3 bg-[#111] p-4 border border-[#222]">
                  <div className="flex justify-between items-center border-b border-[#222] pb-2">
                    <span className="text-[11px] uppercase font-bold tracking-wider text-white">Serviços e Mão de Obra</span>
                    <button
                      type="button"
                      onClick={addLaborToWo}
                      className="text-[10px] text-primary hover:underline font-bold uppercase tracking-wider"
                    >
                      + Novo Serviço
                    </button>
                  </div>

                  {woLabor.length === 0 ? (
                    <p className="text-xs text-[#555] italic text-center py-4">Nenhum serviço de mão de obra assinalado.</p>
                  ) : (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {woLabor.map((labor, index) => (
                        <div key={index} className="space-y-2 bg-[#151515] p-3 border border-[#222] text-xs">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={labor.description}
                              onChange={(e) => updateWoLabor(index, 'description', e.target.value)}
                              placeholder="Descrição do serviço..."
                              className="flex-1 bg-[#0C0C0C] border border-[#222] p-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => removeWoLabor(index)}
                              className="text-[#666] hover:text-red-500 cursor-pointer p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex gap-4 items-center">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-[#666]">Horas:</span>
                              <input
                                type="number"
                                step="0.5"
                                min="0.5"
                                value={labor.hours}
                                onChange={(e) => updateWoLabor(index, 'hours', parseFloat(e.target.value) || 0.5)}
                                className="w-16 p-1 text-center bg-[#0C0C0C] border border-[#222] font-mono text-xs text-white"
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-[#666]">Valor/Hora:</span>
                              <input
                                type="number"
                                value={labor.hourlyRate}
                                onChange={(e) => updateWoLabor(index, 'hourlyRate', parseFloat(e.target.value) || 0)}
                                className="w-20 p-1 text-center bg-[#0C0C0C] border border-[#222] font-mono text-xs text-white"
                              />
                            </div>
                            <div className="flex-1 text-right font-mono text-white font-medium">
                              Total: R$ {labor.total.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* ORDER TOTALS PANEL */}
                <div className="p-4 bg-[#151515] border border-[#222] space-y-2 text-xs">
                  <div className="flex justify-between text-[#888]">
                    <span>Total em Peças Aplicadas</span>
                    <span className="font-mono text-white">R$ {activeTotalParts.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-[#888]">
                    <span>Total em Serviços e Atendimento</span>
                    <span className="font-mono text-white">R$ {activeTotalLabor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-bold text-white pt-2 border-t border-[#333]">
                    <span className="uppercase text-primary font-bold">Orçamento Final Estimado</span>
                    <span className="font-mono text-base text-primary">R$ {activeTotalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

              </div>

            </div>

            <div className="flex justify-between items-center pt-6 border-t border-[#222]">
              <span className="text-[10px] font-mono text-[#555] uppercase">Todos os cálculos de comissão de equipe são atualizados em lote</span>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setActiveWorkOrderModal({ show: false, order: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveWorkOrder}
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar Ordem de Serviço
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* 4. MODAL: INVENTORY FORM (CREATE / EDIT) */}
      {/* ======================================= */}
      {activeInventoryModal.show && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white">
                {activeInventoryModal.item ? 'Editar Registro de Estoque' : 'Cadastrar Peça de Reposição'}
              </h3>
              <button 
                onClick={() => setActiveInventoryModal({ show: false, item: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInventoryItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] block">Descrição / Nome da Peça</label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={activeInventoryModal.item?.name || ''}
                    placeholder="Ex: Pastilha de Freio Dianteira"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Código SKU (Identificador)</label>
                  <input
                    type="text"
                    name="sku"
                    required
                    defaultValue={activeInventoryModal.item?.sku || ''}
                    placeholder="Ex: PE-001"
                    className="w-full px-3 py-2 text-sm font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Categoria</label>
                  <input
                    type="text"
                    name="category"
                    defaultValue={activeInventoryModal.item?.category || ''}
                    placeholder="Ex: Freios, Revisão, Motor"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Qtd em Estoque</label>
                  <input
                    type="number"
                    name="stock"
                    required
                    defaultValue={activeInventoryModal.item?.stock || 10}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Estoque Mínimo de Alerta</label>
                  <input
                    type="number"
                    name="minStock"
                    defaultValue={activeInventoryModal.item?.minStock || 3}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Preço de Custo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="costPrice"
                    defaultValue={activeInventoryModal.item?.costPrice || 0}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Preço de Venda (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="sellPrice"
                    required
                    defaultValue={activeInventoryModal.item?.sellPrice || 0}
                    className="w-full px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] uppercase text-[#666] block">Fornecedor / Distribuidor</label>
                  <input
                    type="text"
                    name="supplier"
                    defaultValue={activeInventoryModal.item?.supplier || ''}
                    placeholder="Ex: Bosch Distribuidora S/A"
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveInventoryModal({ show: false, item: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar no Estoque
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* 5. MODAL: MANUAL TRANSACTION FORM */}
      {/* ======================================= */}
      {activeTransactionModal && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white">
                Registrar Lançamento de Caixa Manual
              </h3>
              <button 
                onClick={() => setActiveTransactionModal(false)}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="space-y-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Tipo de Lançamento</label>
                    <select
                      name="type"
                      className="w-full px-3 py-2 text-sm text-white"
                    >
                      <option value="expense">Despesa (Saída)</option>
                      <option value="income">Receita (Entrada)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Categoria de Lançamento</label>
                    <select
                      name="category"
                      className="w-full px-3 py-2 text-sm text-white"
                    >
                      <option value="Compra de Peças">Compra de Peças</option>
                      <option value="Aluguel">Aluguel do Galpão</option>
                      <option value="Salários">Salários e Comissões</option>
                      <option value="Energia">Energia / Água</option>
                      <option value="Ferramental">Ferramentas</option>
                      <option value="Marketing">Propaganda / Marketing</option>
                      <option value="Outros">Outros Lançamentos</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Valor Nominal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="amount"
                    required
                    placeholder="Ex: 1500.00"
                    className="w-full px-3 py-2 text-sm font-mono text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-[#666] block">Descrição da Transação</label>
                  <input
                    type="text"
                    name="description"
                    required
                    placeholder="Ex: Compra de chave de impacto pneumática..."
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveTransactionModal(false)}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Confirmar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* 6. MODAL: MECHANIC / TEAM MEMBER FORM */}
      {/* ======================================= */}
      {activeMechanicModal && (
        <div className="fixed inset-0 z-50 bg-[#0C0C0C]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 sm:p-8 space-y-6">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white">
                Cadastrar Colaborador / Técnico
              </h3>
              <button 
                onClick={() => setActiveMechanicModal(false)}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMechanic} className="space-y-4">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] uppercase text-[#666] block">Nome do Profissional</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Ex: Anderson Lima de Oliveira"
                      className="w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Função / Cargo</label>
                    <select
                      name="role"
                      className="w-full px-3 py-2 text-sm text-white"
                    >
                      <option value="Mecânico">Mecânico Sênior</option>
                      <option value="Eletricista">Eletricista / Diagnóstico</option>
                      <option value="Gerente">Gerente Geral</option>
                      <option value="Atendente">Atendente / Recepção</option>
                      <option value="Auxiliar">Auxiliar Técnico</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Especialidade Principal</label>
                    <input
                      type="text"
                      name="specialty"
                      required
                      placeholder="Ex: Motor e Câmbio"
                      className="w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Taxa de Comissão (%)</label>
                    <input
                      type="number"
                      name="commissionRate"
                      defaultValue={10}
                      className="w-full px-3 py-2 text-sm font-mono text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#666] block">Status de Atividade</label>
                    <select
                      name="status"
                      className="w-full px-3 py-2 text-sm text-white"
                    >
                      <option value="Ativo">Ativo no Quadro</option>
                      <option value="Inativo">Inativo / Desligado</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveMechanicModal(false)}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar Colaborador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SERVICE MODAL */}
      {activeServiceModal.show && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#111] border border-[#222] w-full max-w-lg p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" />
                {activeServiceModal.service ? 'Editar Serviço' : 'Cadastrar Novo Serviço'}
              </h3>
              <button 
                onClick={() => setActiveServiceModal({ show: false, service: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Nome do Serviço</label>
                  <input
                    type="text"
                    name="name"
                    required
                    defaultValue={activeServiceModal.service?.name || ''}
                    placeholder="Ex: Pintura de Para-choque Dianteiro"
                    className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Categoria</label>
                    <select
                      name="category"
                      defaultValue={activeServiceModal.service?.category || 'Funilaria'}
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    >
                      <option value="Funilaria">Funilaria</option>
                      <option value="Pintura">Pintura</option>
                      <option value="Martelinho">Martelinho de Ouro</option>
                      <option value="Estética">Estética Automotiva</option>
                      <option value="Outros">Outros Serviços</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Tempo Estimado</label>
                    <input
                      type="text"
                      name="estimatedTime"
                      required
                      defaultValue={activeServiceModal.service?.estimatedTime || '4 horas'}
                      placeholder="Ex: 4 horas ou 2 dias"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Preço Base (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    required
                    defaultValue={activeServiceModal.service?.price || ''}
                    placeholder="Ex: 450.00"
                    className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm font-mono text-white focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Descrição Detalhada</label>
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={activeServiceModal.service?.description || ''}
                    placeholder="Descreva as etapas técnicas do serviço, materiais incluídos..."
                    className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveServiceModal({ show: false, service: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Gravar Serviço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPOINTMENT MODAL */}
      {activeAppointmentModal.show && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-[#111] border border-[#222] w-full max-w-xl p-6 space-y-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-[#222] pb-4">
              <h3 className="text-sm uppercase font-bold tracking-widest text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                {activeAppointmentModal.appointment ? 'Editar Agendamento' : 'Novo Agendamento de Serviço'}
              </h3>
              <button 
                onClick={() => setActiveAppointmentModal({ show: false, appointment: null })}
                className="text-[#666] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment} className="space-y-4">
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Nome do Cliente</label>
                    <input
                      type="text"
                      name="clientName"
                      required
                      defaultValue={activeAppointmentModal.appointment?.clientName || ''}
                      placeholder="Ex: Carlos Silva"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Telefone / WhatsApp</label>
                    <input
                      type="text"
                      name="clientPhone"
                      required
                      defaultValue={activeAppointmentModal.appointment?.clientPhone || ''}
                      placeholder="(11) 98765-4321"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">E-mail (Opcional)</label>
                    <input
                      type="email"
                      name="clientEmail"
                      defaultValue={activeAppointmentModal.appointment?.clientEmail || ''}
                      placeholder="carlos@email.com"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">CEP para Endereço</label>
                    <input
                      type="text"
                      name="cep"
                      defaultValue={activeAppointmentModal.appointment?.cep || ''}
                      placeholder="01310-100"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Endereço Completo</label>
                  <input
                    type="text"
                    name="address"
                    defaultValue={activeAppointmentModal.appointment?.address || ''}
                    placeholder="Av. Paulista, Bela Vista, São Paulo - SP"
                    className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Veículo (Modelo / Cor / Placa)</label>
                    <input
                      type="text"
                      name="vehicleDetails"
                      required
                      defaultValue={activeAppointmentModal.appointment?.vehicleDetails || ''}
                      placeholder="Ex: Onix Cinza - ABC1234"
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Serviço Escolhido</label>
                    <select
                      name="serviceId"
                      required
                      defaultValue={activeAppointmentModal.appointment?.serviceId || services[0]?.id || ''}
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    >
                      {services.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.category} - R$ {s.price})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Data e Horário</label>
                    <input
                      type="datetime-local"
                      name="appointmentDate"
                      required
                      defaultValue={activeAppointmentModal.appointment?.appointmentDate ? new Date(activeAppointmentModal.appointment.appointmentDate).toISOString().slice(0, 16) : ''}
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Status do Agendamento</label>
                    <select
                      name="status"
                      defaultValue={activeAppointmentModal.appointment?.status || 'Pendente'}
                      className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                    >
                      <option value="Pendente">Pendente</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Em Atendimento">Em Atendimento</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase text-[#777] block font-bold mb-1">Observações do Atendimento</label>
                  <textarea
                    name="notes"
                    rows={2}
                    defaultValue={activeAppointmentModal.appointment?.notes || ''}
                    placeholder="Detalhes adicionais trazidos pelo cliente..."
                    className="w-full px-3 py-2 bg-[#181818] border border-[#222] text-sm text-white focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#222]">
                <button
                  type="button"
                  onClick={() => setActiveAppointmentModal({ show: false, appointment: null })}
                  className="bg-transparent border border-[#222] hover:border-[#444] text-xs font-bold uppercase tracking-widest px-4 py-2.5 cursor-pointer text-[#999]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-widest px-6 py-2.5 cursor-pointer"
                >
                  Salvar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
