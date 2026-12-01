import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Account, Category, CreditCard, MonthSummary, Transaction, TransactionType } from '../types';
import { INITIAL_ACCOUNTS, INITIAL_CARDS, INITIAL_CATEGORIES, INITIAL_TRANSACTIONS } from '../data/initialData';
import { getCurrentMonthKey, shiftMonthKey, getUpcomingMonths } from '../utils/formatters';

interface FinanceContextType {
  accounts: Account[];
  cards: CreditCard[];
  categories: Category[];
  transactions: Transaction[];
  selectedMonth: string;
  selectedView: 'overview' | 'transactions' | 'accounts' | 'cards' | 'projections' | 'categories' | 'simulator';
  isNewTxModalOpen: boolean;
  editingTx: Transaction | null;
  
  // Setters
  setSelectedMonth: (month: string) => void;
  setSelectedView: (view: 'overview' | 'transactions' | 'accounts' | 'cards' | 'projections' | 'categories' | 'simulator') => void;
  setIsNewTxModalOpen: (open: boolean) => void;
  setEditingTx: (tx: Transaction | null) => void;
  
  // Operations
  addTransaction: (tx: Omit<Transaction, 'id'>, installmentsCount?: number) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string, deleteAllInstallments?: boolean) => void;
  toggleTransactionStatus: (id: string) => void;
  
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (account: Account) => void;
  deleteAccount: (id: string) => void;
  
  addCard: (card: Omit<CreditCard, 'id'>) => void;
  updateCard: (card: CreditCard) => void;
  deleteCard: (id: string) => void;
  
  updateCategoryBudget: (categoryId: string, budget: number) => void;
  resetToDemoData: () => void;
  exportDataJSON: () => string;
  importDataJSON: (jsonStr: string) => boolean;
  exportTransactionsCSV: () => void;

  // Computed Values
  consolidatedBalance: number;
  monthTransactions: Transaction[];
  monthIncome: number;
  monthIncomeReceived: number;
  monthExpense: number;
  monthExpensePaid: number;
  monthCardTotal: number;
  sobraDoMes: number; // The golden metric: Current Balance + Pending Income - Pending Expenses - Card Bills
  monthSummary: MonthSummary;
  getMultiMonthProjections: (count?: number) => MonthSummary[];
}

const STORAGE_KEYS = {
  ACCOUNTS: 'nort_accounts_v1',
  CARDS: 'nort_cards_v1',
  CATEGORIES: 'nort_categories_v1',
  TRANSACTIONS: 'nort_transactions_v1',
};

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [selectedView, setSelectedView] = useState<'overview' | 'transactions' | 'accounts' | 'cards' | 'projections' | 'categories' | 'simulator'>('overview');
  const [isNewTxModalOpen, setIsNewTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Initialize from LocalStorage or Fallback to Initial Data
  const [accounts, setAccounts] = useState<Account[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  const [cards, setCards] = useState<CreditCard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CARDS);
      return saved ? JSON.parse(saved) : INITIAL_CARDS;
    } catch {
      return INITIAL_CARDS;
    }
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  // Sync to LocalStorage on updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch (e) {
      console.error(e);
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
    } catch (e) {
      console.error(e);
    }
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error(e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (e) {
      console.error(e);
    }
  }, [transactions]);

  // Consolidated Balance (Liquid money in bank accounts)
  const consolidatedBalance = useMemo(() => {
    return accounts.reduce((acc, curr) => acc + curr.balance, 0);
  }, [accounts]);

  // Transactions for current active month view
  const monthTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  // Financial Metrics for the Selected Month
  const { monthIncome, monthIncomeReceived, monthExpense, monthExpensePaid, monthCardTotal } = useMemo(() => {
    let income = 0;
    let incomeReceived = 0;
    let expense = 0;
    let expensePaid = 0;
    let cardTotal = 0;

    monthTransactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
        if (t.status === 'paid') incomeReceived += t.amount;
      } else if (t.type === 'expense') {
        if (t.creditCardId) {
          // It's a credit card expense
          cardTotal += t.amount;
        } else {
          // Direct cash or bank expense
          expense += t.amount;
          if (t.status === 'paid') expensePaid += t.amount;
        }
      }
    });

    return {
      monthIncome: income,
      monthIncomeReceived: incomeReceived,
      monthExpense: expense,
      monthExpensePaid: expensePaid,
      monthCardTotal: cardTotal,
    };
  }, [monthTransactions]);

  // "O que sobra no mês" (Nort Principle)
  // Projected Remaining: Consolidated Bank Balance + (Pending Incomes) - (Pending Direct Expenses) - (Card Invoices to pay)
  const sobraDoMes = useMemo(() => {
    const pendingIncome = monthIncome - monthIncomeReceived;
    const pendingDirectExpense = monthExpense - monthExpensePaid;
    return consolidatedBalance + pendingIncome - pendingDirectExpense - monthCardTotal;
  }, [consolidatedBalance, monthIncome, monthIncomeReceived, monthExpense, monthExpensePaid, monthCardTotal]);

  const monthSummary = useMemo<MonthSummary>(() => {
    const net = monthIncome - (monthExpense + monthCardTotal);
    return {
      monthKey: selectedMonth,
      label: selectedMonth,
      initialBalance: consolidatedBalance,
      totalIncome: monthIncome,
      totalExpense: monthExpense,
      creditCardInvoices: monthCardTotal,
      netResult: net,
      finalProjectedBalance: sobraDoMes,
      isSafe: sobraDoMes >= 0,
    };
  }, [selectedMonth, consolidatedBalance, monthIncome, monthExpense, monthCardTotal, sobraDoMes]);

  // Multi-Month Future Projection Generator
  const getMultiMonthProjections = (count: number = 6): MonthSummary[] => {
    const upcomingMonthKeys = getUpcomingMonths(selectedMonth, count);
    const result: MonthSummary[] = [];
    let rollingBalance = consolidatedBalance;

    upcomingMonthKeys.forEach((mKey, index) => {
      const txs = transactions.filter(t => t.date.startsWith(mKey));
      let mIncome = 0;
      let mExpense = 0;
      let mCard = 0;

      txs.forEach(t => {
        if (t.type === 'income') {
          mIncome += t.amount;
        } else if (t.type === 'expense') {
          if (t.creditCardId) {
            mCard += t.amount;
          } else {
            mExpense += t.amount;
          }
        }
      });

      // If month is the first one (selected month), we know part might already be paid
      let netForPeriod = 0;
      if (index === 0) {
        // Pending income minus pending expenses minus card invoice
        const pIncome = txs.filter(t => t.type === 'income' && t.status === 'pending').reduce((s, t) => s + t.amount, 0);
        const pExpense = txs.filter(t => t.type === 'expense' && !t.creditCardId && t.status === 'pending').reduce((s, t) => s + t.amount, 0);
        rollingBalance = consolidatedBalance + pIncome - pExpense - mCard;
        netForPeriod = mIncome - (mExpense + mCard);
      } else {
        netForPeriod = mIncome - (mExpense + mCard);
        rollingBalance += netForPeriod;
      }

      result.push({
        monthKey: mKey,
        label: mKey,
        initialBalance: index === 0 ? consolidatedBalance : result[index - 1].finalProjectedBalance,
        totalIncome: mIncome,
        totalExpense: mExpense,
        creditCardInvoices: mCard,
        netResult: netForPeriod,
        finalProjectedBalance: rollingBalance,
        isSafe: rollingBalance >= 0,
      });
    });

    return result;
  };

  // Transaction Operations
  const addTransaction = (txData: Omit<Transaction, 'id'>, installmentsCount: number = 1) => {
    const newTransactions: Transaction[] = [];

    if (installmentsCount <= 1) {
      const newTx: Transaction = {
        ...txData,
        id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      };
      newTransactions.push(newTx);
    } else {
      // Split into installments across months
      const installmentGroupId = `inst-group-${Date.now()}`;
      const installmentAmount = Number((txData.amount / installmentsCount).toFixed(2));
      const [year, month, day] = txData.date.split('-').map(Number);

      for (let i = 0; i < installmentsCount; i++) {
        const nextDate = new Date(year, month - 1 + i, day || 10);
        const yStr = nextDate.getFullYear();
        const mStr = String(nextDate.getMonth() + 1).padStart(2, '0');
        const dStr = String(nextDate.getDate()).padStart(2, '0');
        const formattedDate = `${yStr}-${mStr}-${dStr}`;

        newTransactions.push({
          ...txData,
          id: `tx-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 5)}`,
          description: `${txData.description} (${i + 1}/${installmentsCount})`,
          amount: installmentAmount,
          date: formattedDate,
          status: i === 0 && txData.status === 'paid' ? 'paid' : 'pending',
          installmentCurrent: i + 1,
          installmentTotal: installmentsCount,
          installmentGroupId,
        });
      }
    }

    setTransactions(prev => [...newTransactions, ...prev]);

    // If transaction was paid immediately via an account, adjust that account's balance
    if (txData.status === 'paid' && txData.accountId && !txData.creditCardId) {
      setAccounts(prev => prev.map(acc => {
        if (acc.id === txData.accountId) {
          const delta = txData.type === 'income' ? txData.amount : -txData.amount;
          return { ...acc, balance: Number((acc.balance + delta).toFixed(2)) };
        }
        return acc;
      }));
    }
  };

  const updateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
  };

  const deleteTransaction = (id: string, deleteAllInstallments: boolean = false) => {
    const target = transactions.find(t => t.id === id);
    if (!target) return;

    if (deleteAllInstallments && target.installmentGroupId) {
      setTransactions(prev => prev.filter(t => t.installmentGroupId !== target.installmentGroupId));
    } else {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const toggleTransactionStatus = (id: string) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        const newStatus = t.status === 'paid' ? 'pending' : 'paid';
        
        // Also update account balance accordingly if direct account transaction
        if (t.accountId && !t.creditCardId) {
          const multiplier = newStatus === 'paid' ? 1 : -1;
          const delta = t.type === 'income' ? (t.amount * multiplier) : -(t.amount * multiplier);
          setAccounts(accList => accList.map(acc => {
            if (acc.id === t.accountId) {
              return { ...acc, balance: Number((acc.balance + delta).toFixed(2)) };
            }
            return acc;
          }));
        }

        return { ...t, status: newStatus };
      }
      return t;
    }));
  };

  // Account Operations
  const addAccount = (accData: Omit<Account, 'id'>) => {
    const newAcc: Account = {
      ...accData,
      id: `acc-${Date.now()}`,
    };
    setAccounts(prev => [...prev, newAcc]);
  };

  const updateAccount = (acc: Account) => {
    setAccounts(prev => prev.map(a => a.id === acc.id ? acc : a));
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  // Card Operations
  const addCard = (cardData: Omit<CreditCard, 'id'>) => {
    const newCard: CreditCard = {
      ...cardData,
      id: `card-${Date.now()}`,
    };
    setCards(prev => [...prev, newCard]);
  };

  const updateCard = (card: CreditCard) => {
    setCards(prev => prev.map(c => c.id === card.id ? card : c));
  };

  const deleteCard = (id: string) => {
    setCards(prev => prev.filter(c => c.id !== id));
  };

  // Category Budget
  const updateCategoryBudget = (categoryId: string, budget: number) => {
    setCategories(prev => prev.map(c => c.id === categoryId ? { ...c, monthlyBudget: budget } : c));
  };

  // Demo Reset
  const resetToDemoData = () => {
    setAccounts(INITIAL_ACCOUNTS);
    setCards(INITIAL_CARDS);
    setCategories(INITIAL_CATEGORIES);
    setTransactions(INITIAL_TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.ACCOUNTS);
    localStorage.removeItem(STORAGE_KEYS.CARDS);
    localStorage.removeItem(STORAGE_KEYS.CATEGORIES);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
  };

  // Export & Import
  const exportDataJSON = () => {
    const data = { accounts, cards, categories, transactions, exportDate: new Date().toISOString() };
    return JSON.stringify(data, null, 2);
  };

  const importDataJSON = (jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.accounts && parsed.cards && parsed.categories && parsed.transactions) {
        setAccounts(parsed.accounts);
        setCards(parsed.cards);
        setCategories(parsed.categories);
        setTransactions(parsed.transactions);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const exportTransactionsCSV = () => {
    const headers = ['ID', 'Data', 'Descrição', 'Tipo', 'Valor (R$)', 'Status', 'Categoria', 'Conta/Cartão', 'Parcela'];
    const rows = transactions.map(t => {
      const cat = categories.find(c => c.id === t.categoryId)?.name || 'Sem categoria';
      let sourceName = '—';
      if (t.accountId) {
        sourceName = accounts.find(a => a.id === t.accountId)?.name || 'Conta';
      } else if (t.creditCardId) {
        sourceName = cards.find(c => c.id === t.creditCardId)?.name || 'Cartão';
      }
      const installment = t.installmentCurrent && t.installmentTotal ? `${t.installmentCurrent}/${t.installmentTotal}` : 'À vista';
      return [
        t.id,
        t.date,
        `"${t.description.replace(/"/g, '""')}"`,
        t.type,
        t.amount.toFixed(2),
        t.status,
        `"${cat}"`,
        `"${sourceName}"`,
        installment,
      ].join(';');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nort_financeiro_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <FinanceContext.Provider
      value={{
        accounts,
        cards,
        categories,
        transactions,
        selectedMonth,
        selectedView,
        isNewTxModalOpen,
        editingTx,
        setSelectedMonth,
        setSelectedView,
        setIsNewTxModalOpen,
        setEditingTx,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        toggleTransactionStatus,
        addAccount,
        updateAccount,
        deleteAccount,
        addCard,
        updateCard,
        deleteCard,
        updateCategoryBudget,
        resetToDemoData,
        exportDataJSON,
        importDataJSON,
        exportTransactionsCSV,
        consolidatedBalance,
        monthTransactions,
        monthIncome,
        monthIncomeReceived,
        monthExpense,
        monthExpensePaid,
        monthCardTotal,
        sobraDoMes,
        monthSummary,
        getMultiMonthProjections,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
