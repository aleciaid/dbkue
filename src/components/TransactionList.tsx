import { useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle, FileText, ArrowUp, ArrowDown } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  formatCurrency: (amount: number) => string;
}

type SortField = 'amount' | 'type' | 'notes' | null;
type SortOrder = 'asc' | 'desc';

export default function TransactionList({ transactions, formatCurrency }: TransactionListProps) {
  const [sortField, setSortField] = useState<SortField>('amount');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getSortedTransactions = () => {
    const sorted = [...transactions];

    sorted.sort((a, b) => {
      let aVal: number | string = 0;
      let bVal: number | string = 0;

      if (sortField === 'amount') {
        aVal = Number(a['Pendapatan ']) || Number(a['Total Pengeluaran ']) || 0;
        bVal = Number(b['Pendapatan ']) || Number(b['Total Pengeluaran ']) || 0;
      } else if (sortField === 'type') {
        const aIncome = (Number(a['Pendapatan ']) || 0) > 0;
        const bIncome = (Number(b['Pendapatan ']) || 0) > 0;
        aVal = aIncome ? 1 : 0;
        bVal = bIncome ? 1 : 0;
      } else if (sortField === 'notes') {
        aVal = a.Notes?.toLowerCase() || '';
        bVal = b.Notes?.toLowerCase() || '';
      }

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }

      return sortOrder === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });

    return sorted;
  };

  const sortedTransactions = getSortedTransactions();

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <div className="w-4 h-4" />;
    return sortOrder === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200 bg-slate-50">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="w-6 h-6" />
          Transaction History
        </h2>
        <p className="text-slate-600 text-sm sm:text-base mt-1">All your financial transactions</p>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full align-middle">
          <div className="overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    #
                  </th>
                  <th
                    onClick={() => handleSort('type')}
                    className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Type
                      <SortIcon field="type" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('amount')}
                    className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Amount
                      <SortIcon field="amount" />
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('notes')}
                    className="px-4 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      Notes
                      <SortIcon field="notes" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {sortedTransactions.map((transaction, index) => {
                  const income = Number(transaction['Pendapatan ']) || 0;
                  const expense = Number(transaction['Total Pengeluaran ']) || 0;
                  const isIncome = income > 0;
                  const amount = isIncome ? income : expense;

                  return (
                    <tr
                      key={transaction.row_number}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-slate-500">
                        {index + 1}
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {isIncome ? (
                            <>
                              <div className="bg-green-100 p-2 rounded-lg hidden sm:block">
                                <ArrowUpCircle className="w-5 h-5 text-green-600" />
                              </div>
                              <span className="text-xs sm:text-sm font-medium text-green-700">Income</span>
                            </>
                          ) : (
                            <>
                              <div className="bg-red-100 p-2 rounded-lg hidden sm:block">
                                <ArrowDownCircle className="w-5 h-5 text-red-600" />
                              </div>
                              <span className="text-xs sm:text-sm font-medium text-red-700">Expense</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span
                          className={`text-sm sm:text-base font-semibold ${
                            isIncome ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {isIncome ? '+' : '-'} {formatCurrency(amount)}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4">
                        <span className="text-xs sm:text-sm text-slate-700">
                          {transaction.Notes || '-'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {sortedTransactions.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">No transactions found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
