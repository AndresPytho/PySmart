import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private dataService = inject(DataService);
  
  invoices = this.dataService.invoices;
  products = this.dataService.products;
  activityFeed = this.dataService.activityFeed;

  stats = computed(() => {
    const invoices = this.invoices();
    const transactions = this.dataService.allTransactions();
    const overdueInvoices = invoices.filter(inv => inv.paymentStatus === 'VENCIDA');
    
    const totalPending = invoices
      .filter(inv => inv.paymentStatus === 'PENDIENTE' || inv.paymentStatus === 'VENCIDA')
      .reduce((sum, inv) => sum + inv.total, 0);

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlyRevenue = transactions
      .filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear && t.type === 'INGRESO';
      })
      .reduce((sum, t) => sum + t.amount, 0);

    const criticalStockProducts = this.products().filter(p => p.stock > 0 && p.stock <= p.minStock).length;

    return {
      totalPending,
      overdueCount: overdueInvoices.length,
      monthlyRevenue,
      criticalStockProducts
    };
  });
  
  monthlyBalanceChartData = computed(() => {
    const transactions = this.dataService.allTransactions();
    const monthlyData: { [key: string]: { income: number; expense: number } } = {};
    const monthLabels: string[] = [];
    
    const today = new Date();
    today.setDate(1); 
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthKey = `${d.getFullYear()}-${d.getMonth()}`;
        const monthLabel = d.toLocaleString('es-CO', { month: 'short' });
        monthlyData[monthKey] = { income: 0, expense: 0 };
        monthLabels.push(monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1).replace('.', ''));
    }

    transactions.forEach(t => {
        const transactionDate = new Date(t.date);
        const monthKey = `${transactionDate.getFullYear()}-${transactionDate.getMonth()}`;
        if (monthlyData[monthKey] !== undefined) {
            if (t.type === 'INGRESO') {
                monthlyData[monthKey].income += t.amount;
            } else {
                monthlyData[monthKey].expense += t.amount;
            }
        }
    });
    
    const allValues = Object.values(monthlyData).flatMap(d => [d.income, d.expense]);
    const maxValue = Math.max(...allValues, 1);

    const chartBars = Object.keys(monthlyData).map((key, index) => {
        const { income, expense } = monthlyData[key];
        const balance = income - expense;
        return {
            month: monthLabels[index],
            income,
            expense,
            balance,
            incomeHeight: (income / maxValue) * 100,
            expenseHeight: (expense / maxValue) * 100,
        };
    });

    return { bars: chartBars };
  });


  getClientName(clientId: string): string {
    return this.dataService.getClientById(clientId)?.name || 'N/A';
  }

  getActionIcon(action: string): string {
    if (action.toLowerCase().includes('creada')) return 'M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z';
    if (action.toLowerCase().includes('pagada')) return 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z';
    if (action.toLowerCase().includes('convertida')) return 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4';
    if (action.toLowerCase().includes('vencida')) return 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z';
    return 'M8.25 6.75h7.5M8.25 12h7.5m-7.5 5.25h7.5M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z';
  }
}
