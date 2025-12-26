import { useEffect, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, RefreshCw, AlertCircle, Search, X } from 'lucide-react';
import TransactionList from './components/TransactionList';
import SummaryCard from './components/SummaryCard';
import NotFound from './components/NotFound';
import { Transaction, FinancialSummary } from './types';

const WEBHOOK_URL = 'https://n8.andisusanto.my.id/webhook/90a15bc4-cc1d-46fd-9e8a-ea66432261cb/';

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasReportSlug, setHasReportSlug] = useState(false);

  const getReportSlug = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('report');
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const reportSlug = getReportSlug();
      if (!reportSlug) {
        setHasReportSlug(false);
        setLoading(false);
        return;
      }

      setHasReportSlug(true);
      const response = await fetch(`${WEBHOOK_URL}?report=${reportSlug}`);
      if (!response.ok) throw new Error('Failed to fetch data');

      const data = await response.json();
      const transactionData = data[0]?.data || [];

      let totalIncome = 0;
      let totalExpense = 0;

      transactionData.forEach((item: Transaction) => {
        const income = Number(item['Pendapatan ']) || 0;
        const expense = Number(item['Total Pengeluaran ']) || 0;

        totalIncome += income;
        totalExpense += expense;
      });

      const sorted = [...transactionData].sort((a, b) => {
        const aAmount = Number(a['Pendapatan ']) || Number(a['Total Pengeluaran ']) || 0;
        const bAmount = Number(b['Pendapatan ']) || Number(b['Total Pengeluaran ']) || 0;
        return bAmount - aAmount;
      });

      setTransactions(sorted);
      setFilteredTransactions(sorted);
      setSummary({
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense
      });
    } catch (err) {
      setError('Gagal memuat halaman hubungi admin');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const filtered = transactions.filter((transaction) => {
      const searchLower = query.toLowerCase();
      const notes = transaction.Notes?.toLowerCase() || '';
      const user = transaction.USER?.toLowerCase() || '';
      return notes.includes(searchLower) || user.includes(searchLower);
    });
    setFilteredTransactions(filtered);
  };

  useEffect(() => {
    const reportSlug = getReportSlug();
    if (!reportSlug) {
      setHasReportSlug(false);
      setLoading(false);
    } else {
      setHasReportSlug(true);
      fetchData();
    }
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (!hasReportSlug) {
    return <NotFound />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600 text-lg">Loading financial data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 text-center mb-2">Error</h2>
          <p className="text-slate-600 text-center mb-6">{error}</p>
          <button
            onClick={fetchData}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-2">
              Financial Dashboard
            </h1>
            <p className="text-slate-600 text-sm sm:text-base">Track your income and expenses</p>
          </div>
          <button
            onClick={fetchData}
            className="bg-white hover:bg-slate-50 text-slate-700 font-semibold py-2 sm:py-3 px-4 sm:px-6 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 border border-slate-200 text-sm sm:text-base"
          >
            <RefreshCw className="w-5 h-5" />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <SummaryCard
            title="Current Balance"
            amount={formatCurrency(summary.balance)}
            icon={<Wallet className="w-8 h-8" />}
            trend={summary.balance >= 0 ? 'positive' : 'negative'}
            bgColor="from-blue-500 to-blue-600"
          />
          <SummaryCard
            title="Total Income"
            amount={formatCurrency(summary.totalIncome)}
            icon={<TrendingUp className="w-8 h-8" />}
            trend="positive"
            bgColor="from-green-500 to-green-600"
          />
          <SummaryCard
            title="Total Expenses"
            amount={formatCurrency(summary.totalExpense)}
            icon={<TrendingDown className="w-8 h-8" />}
            trend="negative"
            bgColor="from-red-500 to-red-600"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by notes or user..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 sm:py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearch('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <TransactionList transactions={filteredTransactions} formatCurrency={formatCurrency} />
      </div>
    </div>
  );
}

export default App;
