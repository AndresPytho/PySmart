import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, ReactiveFormsModule],
  templateUrl: './inventory.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventoryComponent {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);

  products = this.dataService.products;
  addProductModalOpen = signal(false);

  productForm = this.fb.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    cost: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    minStock: [0, [Validators.required, Validators.min(0)]],
  });

  openAddProductModal() {
    this.productForm.reset({ price: 0, cost: 0, stock: 0, minStock: 0 });
    this.addProductModalOpen.set(true);
  }

  closeAddProductModal() {
    this.addProductModalOpen.set(false);
  }

  saveNewProduct() {
    if (this.productForm.valid) {
      this.dataService.addProduct(this.productForm.value as any);
      this.closeAddProductModal();
    } else {
      this.productForm.markAllAsTouched();
    }
  }
}
