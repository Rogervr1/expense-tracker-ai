'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense } from '../types';
import { loadExpenses, saveExpenses } from '../lib/storage';
import { getTodayString } from '../lib/utils';

interface ExpenseContextValue {
  expenses: Expense[];
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, data: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  isLoaded: boolean;
}

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

// Seed data for a fresh install
const SEED_EXPENSES: Omit<Expense, 'id' | 'createdAt'>[] = [
  { amount: 42.5, category: 'Food', description: 'Grocery run – weekly shop', date: getTodayString() },
  { amount: 15.0, category: 'Transportation', description: 'Uber to downtown', date: getTodayString() },
  { amount: 120.0, category: 'Bills', description: 'Electric bill', date: getTodayString() },
  { amount: 35.99, category: 'Entertainment', description: 'Netflix & Spotify subscriptions', date: getTodayString() },
  { amount: 89.95, category: 'Shopping', description: 'New running shoes', date: getTodayString() },
];

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = loadExpenses();
    if (stored.length === 0) {
      // Seed with demo data
      const seeded = SEED_EXPENSES.map((e) => ({
        ...e,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
      }));
      setExpenses(seeded);
      saveExpenses(seeded);
    } else {
      setExpenses(stored);
    }
    setIsLoaded(true);
  }, []);

  const addExpense = useCallback((data: Omit<Expense, 'id' | 'createdAt'>) => {
    setExpenses((prev) => {
      const next = [
        { ...data, id: uuidv4(), createdAt: new Date().toISOString() },
        ...prev,
      ];
      saveExpenses(next);
      return next;
    });
  }, []);

  const updateExpense = useCallback((id: string, data: Omit<Expense, 'id' | 'createdAt'>) => {
    setExpenses((prev) => {
      const next = prev.map((e) =>
        e.id === id ? { ...e, ...data } : e
      );
      saveExpenses(next);
      return next;
    });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveExpenses(next);
      return next;
    });
  }, []);

  return (
    <ExpenseContext.Provider value={{ expenses, addExpense, updateExpense, deleteExpense, isLoaded }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used within ExpenseProvider');
  return ctx;
}
