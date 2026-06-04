import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BorrowRecord } from '../types';
import { History, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export const BorrowHistory: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<BorrowRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`/api/borrow/user/${user?.id}`);
      setHistory(res.data || []);
    } catch (e) {
      setHistory([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">Borrow History</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Review all your checkout records and book returns</p>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-brand-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      ) : history.length === 0 ? (
        <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          No borrowing transactions logged.
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 overflow-hidden backdrop-blur-md text-left"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0c14]/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-5 py-4 text-left">Book Title</th>
                  <th className="px-5 py-4 text-left">Borrow Date</th>
                  <th className="px-5 py-4 text-left">Due Date</th>
                  <th className="px-5 py-4 text-left">Return Date</th>
                  <th className="px-5 py-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{record.book.title}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">ISBN: {record.book.isbn}</div>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {new Date(record.borrowDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {new Date(record.dueDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {record.returnDate ? new Date(record.returnDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold rounded px-2 py-0.5 border ${record.status === 'RETURNED' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : record.status === 'OVERDUE' ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' : 'bg-brand-500/10 border-brand-500/30 text-brand-500'}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};
