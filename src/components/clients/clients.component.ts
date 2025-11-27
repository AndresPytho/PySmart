import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Attachment } from '../../models/types';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './clients.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientsComponent {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);
  
  clients = this.dataService.clients;
  addClientModalOpen = signal(false);
  searchTerm = signal('');

  filteredClients = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) {
      return this.clients();
    }
    return this.clients().filter(client => 
      client.name.toLowerCase().includes(term)
    );
  });

  clientForm = this.fb.group({
    name: ['', Validators.required],
    nit: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required]
  });

  handleSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  openAddClientModal() {
    this.clientForm.reset();
    this.addClientModalOpen.set(true);
  }

  closeAddClientModal() {
    this.addClientModalOpen.set(false);
  }

  saveNewClient() {
    if (this.clientForm.valid) {
      this.dataService.addClient(this.clientForm.value as any);
      this.closeAddClientModal();
    } else {
      this.clientForm.markAllAsTouched();
    }
  }

  downloadAttachment(file: Attachment) {
    this.dataService.downloadFile(file);
  }
}