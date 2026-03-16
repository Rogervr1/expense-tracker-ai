'use client';

import { useState, useEffect } from 'react';
import { Expense, Category } from '../types';
import { CATEGORIES } from '../lib/constants';
import { getTodayString } from '../lib/utils';
import { useExpenses } from '../context/ExpenseContext';

interface Props {
  expense?: Expense;
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface FormState {
  amount: string;
  category: Category;
  description: string;
  date: string;
}

interface FormErrors {
  amount?: string;
  description?: string;
  date?: string;
}

export function ExpenseForm({ expense, onSuccess, onCancel }: Props) {
  const { addExpense, updateExpense } = useExpenses();
  const isEditing = !!expense;

  const [form, setForm] = useState<FormState>({
    amount: expense ? String(expense.amount) : '',
    category: expense?.category ?? 'Food',
    description: expense?.description ?? '',
    date: expense?.date ?? getTodayString(),
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (expense) {
      setForm({
        amount: String(expense.amount),
        category: expense.category,
        description: expense.description,
        date: expense.date,
      });
    }
  }, [expense]);

  function validate(): FormErrors {
    const errs: FormErrors = {};
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) {
      errs.amount = 'Enter a valid amount greater than 0';
    }
    if (!form.description.trim()) {
      errs.description = 'Description is required';
    } else if (form.description.trim().length < 3) {
      errs.description = 'Description must be at least 3 characters';
    }
    if (!form.date) {
      errs.date = 'Date is required';
    }
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const data = {
      amount: parseFloat(parseFloat(form.amount).toFixed(2)),
      category: form.category,
      description: form.description.trim(),
      date: form.date,
    };

    if (isEditing) {
      updateExpense(expense!.id, data);
    } else {
      addExpense(data);
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      if (!isEditing) {
        setForm({ amount: '', category: 'Food', description: '', date: getTodayString() });
      }
      onSuccess?.();
    }, 800);
  }

  const inputCls = (err?: string) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm text-gray-900 bg-white transition focus:outline-none focus:ring-2 ${
      err
        ? 'border-red-400 focus:ring-red-300'
        : 'border-gray-300 focus:ring-indigo-400 focus:border-indigo-400'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Amount */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Amount <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">$</span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            className={`${inputCls(errors.amount)} pl-7`}
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => setForm((f) => ({ ...f, category: cat.label }))}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                form.category === cat.label
                  ? `${cat.bgColor} ${cat.textColor} border-current`
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="What did you spend on?"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className={inputCls(errors.description)}
        />
        {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
      </div>

      {/* Date */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date <span className="text-red-500">*</span>
        </label>
        <input
          type="date"
          value={form.date}
          max={getTodayString()}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          className={inputCls(errors.date)}
        />
        {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitted}
          className={`flex-1 px-4 py-2.5 text-sm font-medium text-white rounded-lg transition ${
            submitted
              ? 'bg-green-500 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
          }`}
        >
          {submitted ? '✓ Saved!' : isEditing ? 'Save Changes' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
