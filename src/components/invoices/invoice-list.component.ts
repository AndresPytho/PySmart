import { Component, ChangeDetectionStrategy, inject, signal, computed, effect } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormArray } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Invoice, Product, InvoiceItem } from '../../models/types';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './invoice-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceListComponent {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);

  invoices = this.dataService.invoices;
  clients = this.dataService.clients;
  products = this.dataService.products;

  // Modals
  addInvoiceModalOpen = signal(false);
  invoiceStep = signal(1);
  
  // Filters
  searchTerm = signal('');
  statusFilter = signal('');
  typeFilter = signal('');

  // New Invoice Form
  invoiceForm = this.fb.group({
    clientId: ['', Validators.required],
    items: this.fb.array([], [Validators.required, Validators.minLength(1)])
  });

  get itemsFormArray() {
    return this.invoiceForm.get('items') as FormArray;
  }

  // Computed values for invoice creation
  selectedClient = computed(() => this.dataService.getClientById(this.invoiceForm.value.clientId ?? ''));
  
  invoiceTotals = computed(() => {
    const items = this.itemsFormArray.value;
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.quantity * item.unitPrice), 0);
    const tax = subtotal * 0.19;
    const total = subtotal + tax;
    return { subtotal, tax, total };
  });

  filteredInvoices = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const status = this.statusFilter();
    const type = this.typeFilter();

    return this.invoices().filter(invoice => {
      const clientName = this.getClientName(invoice.clientId).toLowerCase();
      const documentNumber = invoice.documentNumber.toLowerCase();
      
      const termMatch = clientName.includes(term) || documentNumber.includes(term);
      const statusMatch = status ? invoice.paymentStatus === status : true;
      const typeMatch = type ? invoice.type === type : true;
      
      return termMatch && statusMatch && typeMatch;
    }).sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
  });

  constructor() {
    // When a product is added to the form array, patch its unit price
    this.itemsFormArray.valueChanges.subscribe(items => {
      items.forEach((item: any, index: number) => {
        const product = this.getProduct(item.productId);
        if (product && item.unitPrice !== product.price) {
          this.itemsFormArray.at(index).patchValue({ unitPrice: product.price }, { emitEvent: false });
        }
      });
    });
  }

  getClientName(clientId: string): string {
    return this.dataService.getClientById(clientId)?.name || 'N/A';
  }
  
  getProduct(productId: string): Product | undefined {
    return this.dataService.getProductById(productId);
  }

  // Filter handlers
  handleSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  handleStatusFilter(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.statusFilter.set(select.value);
  }

  handleTypeFilter(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.typeFilter.set(select.value);
  }

  // View navigation
  viewInvoice(invoiceId: string) {
    this.dataService.selectedInvoiceId.set(invoiceId);
  }

  // Modal and Form logic
  openAddInvoiceModal() {
    this.invoiceForm.reset();
    this.itemsFormArray.clear();
    this.invoiceStep.set(1);
    this.addInvoiceModalOpen.set(true);
  }

  closeAddInvoiceModal() {
    this.addInvoiceModalOpen.set(false);
  }

  nextStep() {
    if (this.invoiceStep() === 1 && this.invoiceForm.get('clientId')?.valid) {
      this.invoiceStep.update(s => s + 1);
    } else if (this.invoiceStep() === 2 && this.itemsFormArray.length > 0) {
      this.invoiceStep.update(s => s + 1);
    }
  }

  prevStep() {
    this.invoiceStep.update(s => s - 1);
  }
  
  addItem() {
    const product = this.products()[0]; // Default to first product
    if(product) {
       this.itemsFormArray.push(this.fb.group({
        productId: [product.id, Validators.required],
        quantity: [1, [Validators.required, Validators.min(1)]],
        unitPrice: [product.price]
      }));
    }
  }

  removeItem(index: number) {
    this.itemsFormArray.removeAt(index);
  }

  submitInvoice() {
    if (this.invoiceForm.valid) {
      const { clientId, items } = this.invoiceForm.value;
      if (clientId && items) {
         this.dataService.addInvoice({ clientId, items: items as InvoiceItem[] });
         this.closeAddInvoiceModal();
      }
    }
  }

  // Export
  exportData() {
    const dataToExport = this.filteredInvoices().map(inv => ({
      'Numero Documento': inv.documentNumber,
      'Cliente': this.getClientName(inv.clientId),
      'Fecha Emision': new Date(inv.issueDate).toLocaleDateString(),
      'Fecha Vencimiento': new Date(inv.dueDate).toLocaleDateString(),
      'Total': inv.total,
      'Estado Pago': inv.paymentStatus,
      'Estado Fiscal': inv.fiscalStatus,
      'Tipo': inv.type
    }));
    this.dataService.exportToCSV(dataToExport, 'reporte_facturas');
  }
}
