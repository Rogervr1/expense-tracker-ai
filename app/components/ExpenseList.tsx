'use client';

import { useState, useMemo } from 'react';
import { Expense, ExpenseFilters, Category } from '../types';
import { useExpenses } from '../context/ExpenseContext';
import { CATEGORIES } from '../lib/constants';
import { formatCurrency, formatDate, exportToCSV } from '../lib/utils';
import { CategoryBadge } from './CategoryBadge';
import { ExpenseForm } from './ExpenseForm';

export function ExpenseList() {
  const { expenses, deleteExpense, isLoaded } = useExpenses();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>({
    search: '',
    category: 'All',
    dateFrom: '',
    dateTo: '',
  });

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (filters.search && !e.description.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.category !== 'All' && e.category !== filters.category) return false;
      if (filters.dateFrom && e.date < filters.dateFrom) return false;
      if (filters.dateTo && e.date > filters.dateTo) return false;
      return true;
    });
  }, [expenses, filters]);

  function confirmDelete(id: string) {
    setDeletingId(id);
  }

  function handleDelete() {
    if (deletingId) {
      deleteExpense(deletingId);
      setDeletingId(null);
    }
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400"
            />
          </div>

          {/* Category filter */}
          <select
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value as Category | 'All' }))}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.label} value={c.label}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>

          {/* Date from */}
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="From"
          />

          {/* Date to */}
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="To"
          />
        </div>

        {/* Filter summary & actions */}
        <div className="flex items-center justify-between mt-3">
          <p className="text-sm text-gray-500">
            Showing <span className="font-medium text-gray-700">{filtered.length}</span> of{' '}
            <span className="font-medium text-gray-700">{expenses.length}</span> expenses
          </p>
          <div className="flex gap-2">
            {(filters.search || filters.category !== 'All' || filters.dateFrom || filters.dateTo) && (
              <button
                onClick={() => setFilters({ search: '', category: 'All', dateFrom: '', dateTo: '' })}
                className="text-xs px-3 py-1.5 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Clear filters
              </button>
            )}
            <button
              onClick={() => exportToCSV(filtered)}
              className="text-xs px-3 py-1.5 text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition font-medium"
            >
              ↓ Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <p className="text-4xl mb-3">💸</p>
          <p className="text-gray-500 font-medium">No expenses found</p>
          <p className="text-sm text-gray-400 mt-1">
            {expenses.length === 0 ? 'Add your first expense to get started' : 'Try adjusting your filters'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((expense) =>
            editingId === expense.id ? (
              <div key={expense.id} className="bg-white rounded-xl border border-indigo-200 p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 mb-4">Edit Expense</h3>
                <ExpenseForm
                  expense={expense}
                  onSuccess={() => setEditingId(null)}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                onEdit={() => setEditingId(expense.id)}
                onDelete={() => confirmDelete(expense.id)}
              />
            )
          )}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <div className="text-center mb-4">
              <span className="text-4xl">🗑️</span>
              <h3 className="mt-2 text-lg font-semibold text-gray-900">Delete expense?</h3>
              <p className="text-sm text-gray-500 mt-1">This action cannot be undone.</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExpenseRow({
  expense,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group bg-white rounded-xl border border-gray-200 px-4 py-3.5 flex items-center gap-4 hover:border-indigo-200 hover:shadow-sm transition">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-gray-900 truncate">{expense.description}</p>
          <CategoryBadge category={expense.category} />
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(expense.date)}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-base font-semibold text-gray-900 whitespace-nowrap">
          {formatCurrency(expense.amount)}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
          <button
            onClick={onEdit}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}
