import { Component, ChangeDetectionStrategy, inject, signal, computed, effect } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { Transaction } from '../../models/types';

export const TRANSACTION_CATEGORIES = {
  INGRESO: ['Venta Directa', 'Abono Cliente', 'Otros Ingresos'],
  EGRESO: ['Proveedores', 'Nómina', 'Servicios Públicos', 'Arriendo', 'Marketing', 'Impuestos', 'Otros Gastos']
};

@Component({
  selector: 'app-finances',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, ReactiveFormsModule],
  templateUrl: './finances.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesComponent {
  private dataService = inject(DataService);
  private fb = inject(FormBuilder);

  allTransactions = this.dataService.allTransactions;
  addTransactionModalOpen = signal(false);

  // Filters
  filters = signal({
    startDate: '',
    endDate: '',
    type: '',
    category: '',
  });

  // Form
  transactionForm = this.fb.group({
    type: ['EGRESO', Validators.required],
    date: [new Date().toISOString().split('T')[0], Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    category: ['', Validators.required],
  });

  // Dynamic categories for the form dropdown
  availableCategories = computed(() => {
    const type = this.transactionForm.get('type')?.value;
    return type === 'INGRESO' ? TRANSACTION_CATEGORIES.INGRESO : TRANSACTION_CATEGORIES.EGRESO;
  });

  // Filtered transactions
  filteredTransactions = computed(() => {
    const { startDate, endDate, type, category } = this.filters();
    return this.allTransactions().filter(t => {
      const transactionDate = new Date(t.date);
      const start = startDate ? new Date(startDate) : null;
      const end = endDate ? new Date(endDate) : null;

      if (start && transactionDate < start) return false;
      if (end) {
        end.setHours(23, 59, 59, 999); // Include the whole end day
        if (transactionDate > end) return false;
      }
      if (type && t.type !== type) return false;
      if (category && t.category !== category) return false;

      return true;
    });
  });
  
  // KPIs
  kpis = computed(() => {
    const transactions = this.filteredTransactions();
    const totalIngresos = transactions
      .filter(t => t.type === 'INGRESO')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalEgresos = transactions
      .filter(t => t.type === 'EGRESO')
      .reduce((sum, t) => sum + t.amount, 0);
    const balanceNeto = totalIngresos - totalEgresos;
    return { totalIngresos, totalEgresos, balanceNeto };
  });

  // Unique categories for the filter dropdown
  allCategories = computed(() => {
    const all = this.allTransactions().map(t => t.category);
    return [...new Set(all)];
  });

  // Chart Data for monthly income (unaffected by filters)
  monthlyIncomeChartData = computed(() => {
    const incomeTransactions = this.allTransactions().filter(t => t.type === 'INGRESO');
    const monthlyData: { [key: string]: number } = {};
    const monthLabels: string[] = [];
    
    const today = new Date();
    today.setDate(1);
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
        const monthLabel = d.toLocaleString('es-CO', { month: 'short' });
        monthlyData[monthKey] = 0;
        monthLabels.push(monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1).replace('.', ''));
    }

    incomeTransactions.forEach(t => {
        const transactionDate = new Date(t.date);
        const monthKey = `${transactionDate.getFullYear()}-${transactionDate.getMonth()}`;
        if (monthlyData[monthKey] !== undefined) {
            monthlyData[monthKey] += t.amount;
        }
    });
    
    const incomes = Object.values(monthlyData);
    const maxIncome = Math.max(...incomes);
    const maxForCalculation = maxIncome > 0 ? maxIncome : 1;

    const chartBars = Object.keys(monthlyData).map((key, index) => ({
        month: monthLabels[index],
        income: monthlyData[key],
        height: (monthlyData[key] / maxForCalculation) * 100
    }));

    return { bars: chartBars };
  });

  constructor() {
    // Reset category when type changes in the form
    this.transactionForm.get('type')?.valueChanges.subscribe(() => {
      this.transactionForm.get('category')?.setValue('');
    });
  }

  handleFilterChange(field: keyof typeof this.filters.prototype, event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.filters.update(f => ({ ...f, [field]: value }));
  }

  openAddTransactionModal() {
    this.transactionForm.reset({
        type: 'EGRESO',
        date: new Date().toISOString().split('T')[0],
        amount: 0
    });
    this.addTransactionModalOpen.set(true);
  }

  closeAddTransactionModal() {
    this.addTransactionModalOpen.set(false);
  }

  onSaveTransaction() {
    if (this.transactionForm.valid) {
      this.dataService.addManualTransaction(this.transactionForm.value as Omit<Transaction, 'id'>);
      this.closeAddTransactionModal();
    } else {
      this.transactionForm.markAllAsTouched();
    }
  }

  viewInvoice(invoiceId?: string) {
    if (invoiceId) {
      this.dataService.selectedInvoiceId.set(invoiceId);
    }
  }
}