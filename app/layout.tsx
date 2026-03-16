import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ExpenseProvider } from './context/ExpenseContext';
import { Navbar } from './components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ExpenseTracker – Manage Your Finances',
  description: 'A modern expense tracking app to help you manage your personal finances.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 min-h-screen`}>
        <ExpenseProvider>
          <Navbar />
          <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6">{children}</main>
        </ExpenseProvider>
      </body>
    </html>
  );
}
