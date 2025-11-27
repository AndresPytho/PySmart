import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { DataService } from '../../services/data.service';
import { Attachment } from '../../models/types';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './invoice-detail.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceDetailComponent {
  dataService = inject(DataService);

  invoice = this.dataService.selectedInvoice;
  client = computed(() => this.dataService.getClientById(this.invoice()?.clientId ?? ''));

  goBack() {
    this.dataService.selectedInvoiceId.set(null);
  }

  markAsPaid() {
    const inv = this.invoice();
    if (inv) {
      this.dataService.updateInvoiceStatus(inv.id, 'PAGADA', 'Marcada como Pagada');
    }
  }
  
  convertToInvoice() {
    const inv = this.invoice();
    if (inv && inv.type === 'COTIZACION') {
        this.dataService.convertCotizacionToFactura(inv.id);
    }
  }

  downloadAttachment(attachment: Attachment) {
    this.dataService.downloadFile(attachment);
  }

  downloadPDF() {
    const inv = this.invoice();
    if (inv) {
      this.dataService.downloadInvoicePDF(inv);
    }
  }

  getProduct(productId: string) {
    return this.dataService.getProductById(productId);
  }

  getActionIcon(action: string): { path: string; color: string; } {
    const actionLower = action.toLowerCase();
    if (actionLower.includes('creada')) {
      return { path: 'M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-blue-500' };
    }
    if (actionLower.includes('pagada')) {
      return { path: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-green-500' };
    }
    if (actionLower.includes('convertida')) {
      return { path: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4', color: 'text-purple-500' };
    }
    if (actionLower.includes('vencida')) {
      return { path: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-red-500' };
    }
    return { path: 'M8.25 6.75h7.5M8.25 12h7.5m-7.5 5.25h7.5M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z', color: 'text-slate-500' };
  }

}