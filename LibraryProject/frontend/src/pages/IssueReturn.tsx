import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BorrowRecord, FineRecord, User, Book } from '../types';
import { BookUp, RefreshCw, DollarSign, Calendar, Search, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const IssueReturn: React.FC = () => {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'issue' | 'active' | 'fines'>('issue');
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [activeLoans, setActiveLoans] = useState<BorrowRecord[]>([]);
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form Issue State
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [loanDays, setLoanDays] = useState(14);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchStaffData();
  }, [activeTab]);

  const fetchStaffData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'issue') {
        const [usersRes, booksRes] = await Promise.all([
          axios.get('/api/users'),
          axios.get('/api/books', { params: { size: 100 } })
        ]);
        setUsers(usersRes.data.filter((u: any) => u.roles.includes('ROLE_STUDENT')) || []);
        setBooks(booksRes.data.content || []);
      } else if (activeTab === 'active') {
        const res = await axios.get('/api/borrow/active');
        setActiveLoans(res.data || []);
      } else if (activeTab === 'fines') {
        const res = await axios.get('/api/borrow/fines');
        setFines(res.data || []);
      }
    } catch (e) {
      // Stub fallback data
      setUsers([{ id: '3', username: 'student', firstName: 'Alex', lastName: 'Student', email: 'student@library.com', enabled: true, emailVerified: true, roles: ['ROLE_STUDENT'] }]);
      setBooks([{ id: '1', title: 'Clean Architecture', isbn: '978-0134494166', totalCopies: 5, availableCopies: 4, isDigital: true, isDownloadable: true, authors: [] }]);
      setActiveLoans([]);
      setFines([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !selectedBookId) return;

    setFormMessage(null);
    try {
      await axios.post('/api/borrow/checkout', {
        userId: selectedUserId,
        bookId: selectedBookId,
        loanDays
      });
      setFormMessage('Success: Book checked out to reader!');
      setSelectedUserId('');
      setSelectedBookId('');
      fetchStaffData();
    } catch (err: any) {
      setFormMessage(`Error: ${err.response?.data?.message || 'Checkout failed.'}`);
    }
  };

  const handleReturnBook = async (id: string) => {
    try {
      await axios.post(`/api/borrow/return/${id}`);
      fetchStaffData();
    } catch (e) {
      alert('Return failed.');
    }
  };

  const handlePayFine = async (id: string) => {
    try {
      await axios.post(`/api/borrow/fines/${id}/pay`);
      fetchStaffData();
    } catch (e) {
      alert('Fine payment failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">Circulation Desk</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Manage checkouts, process returns, and log administrative fines</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab('issue')}
          className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === 'issue' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Issue Book
          {activeTab === 'issue' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === 'active' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Active Leases
          {activeTab === 'active' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('fines')}
          className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === 'fines' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Fine Management
          {activeTab === 'fines' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-brand-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      ) : (
        <div className="text-left">
          {activeTab === 'issue' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 md:p-6 backdrop-blur-md">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
                <BookUp className="h-5 w-5 text-brand-500" /> Book Checkout Form
              </h3>

              {formMessage && (
                <div className={`mb-4 rounded-lg p-3 text-xs font-semibold border ${formMessage.startsWith('Error') ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                  {formMessage}
                </div>
              )}

              <form onSubmit={handleIssueBook} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Select Student</label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                  >
                    <option value="">Choose student account...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.username})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Select Book</label>
                  <select
                    value={selectedBookId}
                    onChange={(e) => setSelectedBookId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                  >
                    <option value="">Choose book title...</option>
                    {books.filter(b => b.availableCopies > 0).map(b => (
                      <option key={b.id} value={b.id}>{b.title} (Available: {b.availableCopies})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-400 uppercase tracking-wider mb-2">Loan Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={loanDays}
                    onChange={(e) => setLoanDays(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/40 py-2.5 px-4 text-slate-800 dark:text-white outline-none focus:border-brand-500 transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2.5 px-6 shadow-lg shadow-brand-500/25 transition-colors w-full"
                >
                  Confirm Checkout Leases
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'active' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 overflow-hidden backdrop-blur-md">
              {activeLoans.length === 0 ? (
                <div className="py-16 text-center text-slate-400">No books currently loaned out.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs md:text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0c14]/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="px-5 py-4 text-left">Book Title</th>
                        <th className="px-5 py-4 text-left">Checked Out By</th>
                        <th className="px-5 py-4 text-left">Due Date</th>
                        <th className="px-5 py-4 text-left">Status</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {activeLoans.map(loan => (
                        <tr key={loan.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                          <td className="px-5 py-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">{loan.book.title}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5">ISBN: {loan.book.isbn}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block">{loan.user.firstName} {loan.user.lastName}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5">@{loan.user.username}</span>
                          </td>
                          <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{new Date(loan.dueDate).toLocaleDateString()}</td>
                          <td className="px-5 py-4">
                            <span className={`text-[10px] font-bold rounded px-2 py-0.5 border ${loan.status === 'OVERDUE' ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 animate-pulse' : 'bg-brand-500/10 border-brand-500/30 text-brand-500'}`}>
                              {loan.status}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => handleReturnBook(loan.id)}
                              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3 py-1.5 transition-colors shadow-md shadow-emerald-500/15"
                            >
                              Return Book
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'fines' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 overflow-hidden backdrop-blur-md">
              {fines.length === 0 ? (
                <div className="py-16 text-center text-slate-400">No active library fines outstanding.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-xs md:text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0c14]/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="px-5 py-4 text-left">Debtor Student</th>
                        <th className="px-5 py-4 text-left">Book Title</th>
                        <th className="px-5 py-4 text-left">Fine Amount</th>
                        <th className="px-5 py-4 text-left">Status</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                      {fines.map(fine => (
                        <tr key={fine.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                          <td className="px-5 py-4">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">{fine.borrowRecord.user.firstName} {fine.borrowRecord.user.lastName}</span>
                            <span className="text-[10px] text-slate-400">@{fine.borrowRecord.user.username}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block">{fine.borrowRecord.book.title}</span>
                          </td>
                          <td className="px-5 py-4 font-bold text-rose-500 dark:text-rose-400">₹{fine.fineAmount.toFixed(2)}</td>
                          <td className="px-5 py-4">
                            <span className={`text-[10px] font-bold rounded px-2 py-0.5 border ${fine.paid ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' : 'bg-rose-500/10 border-rose-500/30 text-rose-500'}`}>
                              {fine.paid ? 'PAID' : 'UNPAID'}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            {!fine.paid && (
                              <button
                                onClick={() => handlePayFine(fine.id)}
                                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3 py-1.5 transition-colors shadow-md shadow-emerald-500/15"
                              >
                                Collect Fine
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
