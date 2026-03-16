'use client';

import { useRouter } from 'next/navigation';
import { ExpenseForm } from '../../components/ExpenseForm';

export default function NewExpensePage() {
  const router = useRouter();

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-4 transition"
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Add Expense</h1>
        <p className="text-sm text-gray-500 mt-1">Record a new expense to track your spending</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <ExpenseForm onSuccess={() => router.push('/expenses')} />
      </div>
    </div>
  );
}
