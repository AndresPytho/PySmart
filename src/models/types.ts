export interface User {
  name: string;
  email: string;
  role: string;
  avatar: string;
  memberSince: string; // ISO string
}

export interface Client {
  id: string;
  name: string;
  nit: string;
  email: string;
  phone: string;
  address: string;
  attachments?: Attachment[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
}

export interface InvoiceItem {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number; // in bytes
  content: string; // Base64 or mock content
}

export interface HistoryEvent {
  date: string; // ISO string
  user: string;
  action: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  documentNumber: string;
  clientId: string;
  issueDate: string; // ISO string
  dueDate: string; // ISO string
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentStatus: 'PAGADA' | 'PENDIENTE' | 'VENCIDA';
  fiscalStatus: 'EMITIDA' | 'PENDIENTE' | 'RECHAZADA' | 'CONVERTIDA';
  cufe?: string;
  type: 'FACTURA' | 'COTIZACION' | 'NOTA_CREDITO';
  attachments?: Attachment[];
  history?: HistoryEvent[];
}

export interface Notification {
  id: string;
  message: string;
  date: string; // ISO string
  read: boolean;
  link?: {
    view: 'invoices';
    id: string;
  };
}

export interface Transaction {
  id: string;
  date: string; // ISO string
  description: string;
  amount: number;
  type: 'INGRESO' | 'EGRESO';
  category: string;
  invoiceId?: string; // Link to an invoice if it's an income from a paid invoice
}
