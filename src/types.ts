export interface Transaction {
  row_number: number;
  UUID: string;
  USER: string;
  'Total Saldo': string | number;
  'Total Pengeluaran ': string | number;
  'Pendapatan ': string | number;
  'Pengeluaran ': string | number;
  Notes: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}
