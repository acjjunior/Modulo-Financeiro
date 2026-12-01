export type TransactionType = 'income' | 'expense' | 'transfer';
export type TransactionStatus = 'paid' | 'pending';
export type AccountType = 'checking' | 'savings' | 'investment' | 'wallet';

export interface Account {
  id: string;
  name: string;
  bank: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
}

export interface CreditCard {
  id: string;
  name: string;
  lastDigits: string;
  limit: number;
  closingDay: number;
  dueDay: number;
  color: string;
  brand: 'mastercard' | 'visa' | 'elo' | 'amex' | 'other';
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  monthlyBudget?: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  accountId?: string; // used for cash/bank payments
  creditCardId?: string; // used for credit card expenses
  date: string; // YYYY-MM-DD
  status: TransactionStatus;
  isRecurring?: boolean;
  recurrenceFrequency?: 'monthly' | 'weekly' | 'yearly';
  installmentCurrent?: number;
  installmentTotal?: number;
  installmentGroupId?: string;
  notes?: string;
  destinationAccountId?: string; // for transfer
}

export interface MonthSummary {
  monthKey: string; // YYYY-MM
  label: string;
  initialBalance: number;
  totalIncome: number;
  totalExpense: number;
  creditCardInvoices: number;
  netResult: number;
  finalProjectedBalance: number;
  isSafe: boolean; // if finalProjectedBalance >= 0
}

export interface PurchaseSimulation {
  description: string;
  totalAmount: number;
  installments: number;
  firstDueMonth: string; // YYYY-MM
  paymentMethod: 'card' | 'cash';
  creditCardId?: string;
}
