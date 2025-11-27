import { Injectable, signal, computed } from '@angular/core';
import { User, Client, Product, Invoice, InvoiceItem, Attachment, HistoryEvent, Notification, Transaction } from '../models/types';

const MOCK_USER: User = {
  name: 'Admin User',
  email: 'admin@pysmart.co',
  role: 'Administrador',
  avatar: 'https://picsum.photos/seed/admin/100',
  memberSince: '2023-01-15T09:00:00Z'
};

const MOCK_CLIENTS: Client[] = [
  { id: 'C001', name: 'Innovatec SAS', nit: '900.123.456-7', email: 'contacto@innovatec.com', phone: '3101234567', address: 'Cra 7 # 71-21, Bogotá', attachments: [
      { id: 'ATT-C01', name: 'Contrato_Innovatec.pdf', type: 'application/pdf', size: 256000, content: 'Mock PDF content for client contract' },
      { id: 'ATT-C02', name: 'RUT_Innovatec.pdf', type: 'application/pdf', size: 128000, content: 'Mock PDF content for client RUT' }
    ] },
  { id: 'C002', name: 'Soluciones Creativas LTDA', nit: '800.987.654-3', email: 'info@soluciones.co', phone: '3209876543', address: 'Cl 100 # 19-54, Bogotá' },
  { id: 'C003', name: 'Logística Total', nit: '901.234.567-8', email: 'operaciones@logistica.com', phone: '3158765432', address: 'Av El Dorado # 68-70, Bogotá' },
];

const MOCK_PRODUCTS: Product[] = [
  { id: 'P001', name: 'Consultoría TI (Hora)', description: 'Servicio de consultoría especializada en TI.', price: 250000, cost: 80000, stock: 1000, minStock: 0 },
  { id: 'P002', name: 'Licencia Software CRM', description: 'Licencia anual para software CRM.', price: 1500000, cost: 450000, stock: 50, minStock: 10 },
  { id: 'P003', name: 'Soporte Técnico Mensual', description: 'Plan de soporte técnico remoto.', price: 800000, cost: 200000, stock: 100, minStock: 0 },
  { id: 'P004', name: 'Laptop Pro', description: 'Laptop de alta gama para desarrollo.', price: 5500000, cost: 4200000, stock: 8, minStock: 5 },
];

const MOCK_INVOICES: Invoice[] = [
  { id: 'INV-001', documentNumber: 'FV-001', clientId: 'C001', issueDate: '2024-07-15T10:00:00Z', dueDate: '2024-08-14T10:00:00Z', items: [{ productId: 'P001', quantity: 10, unitPrice: 250000 }], subtotal: 2500000, tax: 475000, total: 2975000, paymentStatus: 'PAGADA', fiscalStatus: 'EMITIDA', cufe: 'abc123xyz', type: 'FACTURA', history: [{ date: '2024-07-15T10:00:00Z', user: 'Admin', action: 'Factura Creada'}, { date: '2024-07-20T14:30:00Z', user: 'Admin', action: 'Marcada como Pagada'}]},
  { id: 'INV-002', documentNumber: 'FV-002', clientId: 'C002', issueDate: '2024-06-20T10:00:00Z', dueDate: '2024-07-20T10:00:00Z', items: [{ productId: 'P002', quantity: 2, unitPrice: 1500000 }], subtotal: 3000000, tax: 570000, total: 3570000, paymentStatus: 'PAGADA', fiscalStatus: 'EMITIDA', cufe: 'def456uvw', type: 'FACTURA', history: [{ date: '2024-06-20T10:00:00Z', user: 'Admin', action: 'Factura Creada'}, { date: '2024-06-28T11:00:00Z', user: 'Admin', action: 'Marcada como Pagada'}]},
  { id: 'INV-003', documentNumber: 'FV-003', clientId: 'C001', issueDate: '2024-05-10T10:00:00Z', dueDate: '2024-06-09T10:00:00Z', items: [{ productId: 'P003', quantity: 1, unitPrice: 800000 }], subtotal: 800000, tax: 152000, total: 952000, paymentStatus: 'VENCIDA', fiscalStatus: 'EMITIDA', cufe: 'ghi789rst', type: 'FACTURA', history: [{ date: '2024-05-10T10:00:00Z', user: 'Admin', action: 'Factura Creada'}, { date: '2024-06-10T09:00:00Z', user: 'Sistema', action: 'Marcada como Vencida'}]},
  { id: 'INV-004', documentNumber: 'COT-001', clientId: 'C003', issueDate: '2024-07-22T10:00:00Z', dueDate: '2024-08-21T10:00:00Z', items: [{ productId: 'P004', quantity: 5, unitPrice: 5500000 }], subtotal: 27500000, tax: 5225000, total: 32725000, paymentStatus: 'PENDIENTE', fiscalStatus: 'PENDIENTE', type: 'COTIZACION', attachments: [{id: 'ATT-01', name: 'Propuesta_Tecnica.pdf', type: 'application/pdf', size: 123456, content: 'Mock PDF content'}], history: [{ date: '2024-07-22T10:00:00Z', user: 'Admin', action: 'Cotización Creada'}]},
  { id: 'INV-005', documentNumber: 'FV-004', clientId: 'C002', issueDate: '2024-04-15T10:00:00Z', dueDate: '2024-05-15T10:00:00Z', items: [{ productId: 'P001', quantity: 5, unitPrice: 250000 }], subtotal: 1250000, tax: 237500, total: 1487500, paymentStatus: 'PAGADA', fiscalStatus: 'EMITIDA', type: 'FACTURA', history: [{ date: '2024-04-15T10:00:00Z', user: 'Admin', action: 'Factura Creada'}, { date: '2024-04-25T14:30:00Z', user: 'Admin', action: 'Marcada como Pagada'}]},
  { id: 'INV-006', documentNumber: 'FV-005', clientId: 'C003', issueDate: '2024-03-05T10:00:00Z', dueDate: '2024-04-04T10:00:00Z', items: [{ productId: 'P002', quantity: 1, unitPrice: 1500000 }], subtotal: 1500000, tax: 285000, total: 1785000, paymentStatus: 'PAGADA', fiscalStatus: 'EMITIDA', type: 'FACTURA', history: [{ date: '2024-03-05T10:00:00Z', user: 'Admin', action: 'Factura Creada'}, { date: '2024-03-10T14:30:00Z', user: 'Admin', action: 'Marcada como Pagada'}]},
];

const MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'N001', message: 'La factura FV-003 para Innovatec SAS ha vencido.', date: '2024-06-10T09:00:00Z', read: true, link: { view: 'invoices', id: 'INV-003'} },
    { id: 'N002', message: 'Bienvenido a PySmart. Explora el dashboard para empezar.', date: '2024-07-01T08:00:00Z', read: true },
    { id: 'N003', message: 'La factura FV-001 ha sido marcada como PAGADA.', date: '2024-07-20T14:30:00Z', read: false, link: { view: 'invoices', id: 'INV-001'} },
    { id: 'N004', message: 'Nueva cotización COT-001 creada para Logística Total.', date: '2024-07-22T10:00:00Z', read: false, link: { view: 'invoices', id: 'INV-004'} }
];

const MOCK_MANUAL_TRANSACTIONS: Transaction[] = [
    { id: 'TR-001', date: '2024-07-01T10:00:00Z', description: 'Pago de arriendo oficina', amount: 2500000, type: 'EGRESO', category: 'Arriendo' },
    { id: 'TR-002', date: '2024-07-05T11:00:00Z', description: 'Compra de papelería', amount: 150000, type: 'EGRESO', category: 'Proveedores' },
    { id: 'TR-003', date: '2024-07-15T12:00:00Z', description: 'Pago nómina', amount: 8000000, type: 'EGRESO', category: 'Nómina' },
    { id: 'TR-004', date: '2024-07-20T13:00:00Z', description: 'Abono cliente XYZ', amount: 500000, type: 'INGRESO', category: 'Venta Directa' },
];

@Injectable({ providedIn: 'root' })
export class DataService {
  user = signal<User>(MOCK_USER);
  clients = signal<Client[]>(MOCK_CLIENTS);
  products = signal<Product[]>(MOCK_PRODUCTS);
  invoices = signal<Invoice[]>(MOCK_INVOICES);
  notifications = signal<Notification[]>(MOCK_NOTIFICATIONS);
  manualTransactions = signal<Transaction[]>(MOCK_MANUAL_TRANSACTIONS);

  selectedInvoiceId = signal<string | null>(null);
  selectedInvoice = computed(() => this.invoices().find(inv => inv.id === this.selectedInvoiceId()));
  
  unreadNotificationsCount = computed(() => this.notifications().filter(n => !n.read).length);
  
  // Financials
  paidInvoicesAsTransactions = computed(() => 
    this.invoices()
      .filter(i => i.paymentStatus === 'PAGADA')
      .map(i => ({
        id: `inc-inv-${i.id}`,
        date: i.issueDate,
        description: `Ingreso Factura ${i.documentNumber}`,
        amount: i.total,
        type: 'INGRESO',
        category: 'Venta de Producto/Servicio',
        invoiceId: i.id
      } as Transaction))
  );

  allTransactions = computed(() => 
    [...this.paidInvoicesAsTransactions(), ...this.manualTransactions()]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  );

  activityFeed = computed(() => {
    return this.invoices()
      .flatMap(invoice => 
        (invoice.history || []).map(event => ({
          ...event,
          documentNumber: invoice.documentNumber,
          clientId: invoice.clientId
        }))
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  });

  constructor() {
    this.checkOverdueInvoices();
  }

  // User Management
  updateUser(updatedUser: { name: string, email: string }) {
    this.user.update(user => ({ ...user, ...updatedUser }));
  }

  updatePassword(newPassword: string): Promise<boolean> {
    // Simulate API call
    console.log(`Password changed to: ${newPassword}`);
    return Promise.resolve(true);
  }

  // Client Management
  addClient(client: Omit<Client, 'id'>) {
    const newClient: Client = {
      id: `C${(this.clients().length + 1).toString().padStart(3, '0')}`,
      ...client
    };
    this.clients.update(clients => [...clients, newClient]);
  }

  // Product Management
  addProduct(product: Omit<Product, 'id'>) {
    const newProduct: Product = {
      id: `P${(this.products().length + 1).toString().padStart(3, '0')}`,
      ...product
    };
    this.products.update(products => [...products, newProduct]);
  }
  
  // Invoice Management
  addInvoice(invoiceData: {clientId: string, items: InvoiceItem[]}) {
    const nextInvoiceNumber = 'FV-' + (this.invoices().filter(i => i.type === 'FACTURA').length + 1).toString().padStart(3, '0');
    const subtotal = invoiceData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const tax = subtotal * 0.19;
    const total = subtotal + tax;

    const newInvoice: Invoice = {
      id: `INV-${Date.now()}`,
      documentNumber: nextInvoiceNumber,
      clientId: invoiceData.clientId,
      issueDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      items: invoiceData.items,
      subtotal,
      tax,
      total,
      paymentStatus: 'PENDIENTE',
      fiscalStatus: 'EMITIDA',
      cufe: `cufe-${Date.now()}`,
      type: 'FACTURA',
      history: [{ date: new Date().toISOString(), user: this.user().name, action: 'Factura Creada' }]
    };
    
    this.invoices.update(invoices => [newInvoice, ...invoices]);
    this.addNotification(`Nueva factura ${newInvoice.documentNumber} creada para ${this.getClientById(newInvoice.clientId)?.name}.`, { view: 'invoices', id: newInvoice.id });
  }

  checkOverdueInvoices() {
    const today = new Date();
    const updatedInvoices = this.invoices().map(invoice => {
      if (invoice.paymentStatus === 'PENDIENTE' && new Date(invoice.dueDate) < today) {
        // Check if it was already marked overdue to avoid duplicate history/notifications
        const alreadyOverdue = invoice.history?.some(h => h.action.includes('Vencida'));
        if (alreadyOverdue) return invoice;

        const newHistory = [...(invoice.history || []), {
          date: new Date().toISOString(),
          user: 'Sistema',
          action: 'Marcada como Vencida'
        }];
        
        this.addNotification(`La factura ${invoice.documentNumber} para ${this.getClientById(invoice.clientId)?.name} ha vencido.`, { view: 'invoices', id: invoice.id });
        
        return { ...invoice, paymentStatus: 'VENCIDA', history: newHistory } as Invoice;
      }
      return invoice;
    });
    this.invoices.set(updatedInvoices);
  }

  getClientById(id: string): Client | undefined {
    return this.clients().find(c => c.id === id);
  }

  getProductById(id: string): Product | undefined {
    return this.products().find(p => p.id === id);
  }

  updateInvoiceStatus(invoiceId: string, status: 'PAGADA' | 'PENDIENTE' | 'VENCIDA', action: string) {
    this.invoices.update(invoices => 
      invoices.map(invoice => {
        if (invoice.id === invoiceId) {
           const newHistory = [...(invoice.history || []), {
            date: new Date().toISOString(),
            user: this.user().name,
            action: action
          }];
          this.addNotification(`La factura ${invoice.documentNumber} fue ${action.toLowerCase()}.`, { view: 'invoices', id: invoice.id });
          return { ...invoice, paymentStatus: status, history: newHistory };
        }
        return invoice;
      })
    );
  }
  
  convertCotizacionToFactura(invoiceId: string) {
     this.invoices.update(invoices => 
      invoices.map(invoice => {
        if (invoice.id === invoiceId && invoice.type === 'COTIZACION') {
           const newHistory = [...(invoice.history || []), {
            date: new Date().toISOString(),
            user: this.user().name,
            action: 'Cotización convertida a Factura'
          }];
          const nextInvoiceNumber = 'FV-' + (this.invoices().filter(i => i.type === 'FACTURA').length + 1).toString().padStart(3, '0');
          
          this.addNotification(`La cotización ${invoice.documentNumber} se convirtió en la factura ${nextInvoiceNumber}.`, { view: 'invoices', id: invoice.id });

          return { 
            ...invoice, 
            type: 'FACTURA',
            documentNumber: nextInvoiceNumber,
            fiscalStatus: 'EMITIDA',
            cufe: `cufe-${Date.now()}`,
            history: newHistory 
          };
        }
        return invoice;
      })
    );
  }
  
  // Transaction Management
  addManualTransaction(transaction: Omit<Transaction, 'id'>) {
    const newTransaction: Transaction = {
      id: `TR-${Date.now()}`,
      ...transaction
    };
    this.manualTransactions.update(transactions => [newTransaction, ...transactions]);
  }
  
  // Notification Management
  private addNotification(message: string, link?: { view: 'invoices', id: string }) {
    const newNotification: Notification = {
      id: `N${Date.now()}`,
      message,
      date: new Date().toISOString(),
      read: false,
      link,
    };
    this.notifications.update(notifications => [newNotification, ...notifications]);
  }

  markAllAsRead() {
    this.notifications.update(notifications => 
      notifications.map(n => ({ ...n, read: true }))
    );
  }

  // File & Export Helpers
  downloadFile(file: Attachment) {
    const blob = new Blob([file.content], { type: file.type });
    this.triggerDownload(blob, file.name);
  }

  downloadInvoicePDF(invoice: Invoice) {
    const client = this.getClientById(invoice.clientId);
    let content = `
      FACTURA ${invoice.documentNumber}\n
      -------------------------\n
      Cliente: ${client?.name}\n
      NIT: ${client?.nit}\n
      Fecha Emisión: ${new Date(invoice.issueDate).toLocaleDateString()}\n
      Fecha Vencimiento: ${new Date(invoice.dueDate).toLocaleDateString()}\n
      -------------------------\n
      Items:\n
    `;
    invoice.items.forEach(item => {
      const product = this.getProductById(item.productId);
      content += `- ${product?.name} | ${item.quantity} x ${item.unitPrice.toLocaleString()} = ${(item.quantity * item.unitPrice).toLocaleString()}\n`;
    });
    content += `
      -------------------------\n
      Subtotal: ${invoice.subtotal.toLocaleString()}\n
      IVA (19%): ${invoice.tax.toLocaleString()}\n
      Total: ${invoice.total.toLocaleString()}\n
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    this.triggerDownload(blob, `${invoice.documentNumber}.txt`);
    alert(`Descargando un TXT simulado de la factura: ${invoice.documentNumber}`);
  }
  
  exportToCSV(data: any[], filename: string) {
    if (data.length === 0) {
      alert('No hay datos para exportar.');
      return;
    }
    const replacer = (_key: any, value: any) => (value === null ? '' : value);
    const header = Object.keys(data[0]);
    const csv = [
      header.join(','),
      ...data.map((row) =>
        header
          .map((fieldName) => JSON.stringify(row[fieldName], replacer))
          .join(',')
      ),
    ].join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    this.triggerDownload(blob, `${filename}.csv`);
  }

  private triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
