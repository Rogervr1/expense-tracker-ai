import Link from 'next/link';
import { ExpenseList } from '../components/ExpenseList';

export default function ExpensesPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500 mt-1">Browse, search, and manage your expenses</p>
        </div>
        <Link
          href="/expenses/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition"
        >
          <span>➕</span> Add Expense
        </Link>
      </div>
      <ExpenseList />
    </div>
  );
}
