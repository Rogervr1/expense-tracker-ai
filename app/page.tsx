import { Dashboard } from './components/Dashboard';

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of your spending activity</p>
      </div>
      <Dashboard />
    </div>
  );
}
