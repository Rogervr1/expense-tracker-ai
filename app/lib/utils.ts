import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Expense, Category } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
}

export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getMonthlyExpenses(expenses: Expense[], date: Date = new Date()): Expense[] {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return expenses.filter((e) => {
    try {
      return isWithinInterval(parseISO(e.date), { start, end });
    } catch {
      return false;
    }
  });
}

export function groupByCategory(expenses: Expense[]): Record<Category, number> {
  const result: Partial<Record<Category, number>> = {};
  for (const e of expenses) {
    result[e.category] = (result[e.category] ?? 0) + e.amount;
  }
  return result as Record<Category, number>;
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ['Date', 'Description', 'Category', 'Amount'];
  const rows = expenses.map((e) => [
    e.date,
    `"${e.description.replace(/"/g, '""')}"`,
    e.category,
    e.amount.toFixed(2),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
