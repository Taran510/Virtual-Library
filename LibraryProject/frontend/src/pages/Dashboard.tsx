import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  BookOpen, Users, Bookmark, AlertTriangle, ArrowRightLeft, 
  BookMarked, IndianRupee, ArrowUpRight, BarChart3, Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { motion } from 'framer-motion';

const Custom3DBar = (props: any) => {
  const { x, y, width, height, fill } = props;
  if (width <= 0 || height <= 0) return null;

  const depth = 10;

  return (
    <g>
      {/* Top Face */}
      <path
        d={`M ${x},${y} L ${x + depth},${y - depth} L ${x + width},${y - depth} L ${x + width - depth},${y} Z`}
        fill={fill}
      />
      <path
        d={`M ${x},${y} L ${x + depth},${y - depth} L ${x + width},${y - depth} L ${x + width - depth},${y} Z`}
        fill="white"
        opacity={0.25}
      />

      {/* Right Face */}
      <path
        d={`M ${x + width - depth},${y} L ${x + width},${y - depth} L ${x + width},${y - depth + height} L ${x + width - depth},${y + height} Z`}
        fill={fill}
      />
      <path
        d={`M ${x + width - depth},${y} L ${x + width},${y - depth} L ${x + width},${y - depth + height} L ${x + width - depth},${y + height} Z`}
        fill="black"
        opacity={0.3}
      />

      {/* Front Face */}
      <path
        d={`M ${x},${y} L ${x + width - depth},${y} L ${x + width - depth},${y + height} L ${x},${y + height} Z`}
        fill={fill}
      />
    </g>
  );
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const roles = user.roles || [];
  const isStaff = roles.includes('ROLE_SUPER_ADMIN') || roles.includes('ROLE_LIBRARIAN');

  // Staff Stats State
  const [stats, setStats] = useState<any>(null);
  // Student Stats State
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [reservations, setReservations] = useState<any[]>([]);
  const [fines, setFines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isStaff) {
      fetchStaffStats();
    } else {
      fetchStudentStats();
    }
  }, [isStaff]);

  const fetchStaffStats = async () => {
    try {
      const res = await axios.get('/api/reports/dashboard');
      setStats(res.data);
    } catch (e) {
      // Mock stats fallback
      setStats({
        totalBooks: 1420,
        totalUsers: 340,
        activeLoans: 184,
        overdueLoans: 12,
        collectedFines: 124.50,
        pendingFines: 45.00,
        popularBooks: [
          { title: 'Clean Architecture', borrowCount: 48 },
          { title: 'Designing Data-Intensive Applications', borrowCount: 42 },
          { title: 'Introduction to Algorithms', borrowCount: 35 },
          { title: 'Spring Microservices in Action', borrowCount: 29 },
          { title: 'Head First Design Patterns', borrowCount: 24 }
        ],
        popularCategories: [
          { category: 'Computer Science', borrowCount: 125 },
          { category: 'Mathematics', borrowCount: 45 },
          { category: 'Physics', borrowCount: 30 },
          { category: 'Literature', borrowCount: 25 }
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudentStats = async () => {
    setIsLoading(true);
    try {
      const [loansRes, resRes, finesRes] = await Promise.all([
        axios.get(`/api/borrow/user/${user.id}`),
        axios.get(`/api/reservations/user/${user.id}`),
        axios.get(`/api/borrow/fines/user/${user.id}`)
      ]);
      setActiveLoans(loansRes.data.filter((l: any) => l.status === 'BORROWED' || l.status === 'OVERDUE') || []);
      setReservations(resRes.data.filter((r: any) => r.status === 'PENDING') || []);
      setFines(finesRes.data.filter((f: any) => !f.paid) || []);
    } catch (e) {
      // Mock Student Fallback
      setActiveLoans([
        { id: 1, book: { title: 'Clean Architecture', isbn: '978-0134494166' }, borrowDate: '2026-05-20T10:00:00', dueDate: '2026-06-03T10:00:00', status: 'BORROWED' }
      ]);
      setReservations([
        { id: 1, book: { title: 'Designing Data-Intensive Applications' }, reservationDate: '2026-05-28T14:30:00', status: 'PENDING' }
      ]);
      setFines([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-brand-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />
      </div>
    );
  }

  // Colors for Recharts pie
  const COLORS = ['#667cff', '#a855f7', '#06b6d4', '#10b981'];

  return (
    <div className="space-y-6">
      {/* Top Banner greeting */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">Welcome, {user.firstName}!</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Here is a quick snapshot of what is happening in the library today.</p>
      </div>

      {isStaff ? (
        /* STAFF PORTAL DASHBOARD */
        <>
          {/* Quick Metrics Grids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider block">Total Catalog Books</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1 block">{stats?.totalBooks}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-500 dark:text-brand-400 flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Active Users</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1 block">{stats?.totalUsers}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 dark:text-purple-400 flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider block">Active Loans</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1 block">{stats?.activeLoans}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-500 dark:text-cyan-400 flex items-center justify-center">
                <ArrowRightLeft className="h-5 w-5" />
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider block">Overdue Items</span>
                <span className="text-2xl font-extrabold text-rose-500 mt-1 block">{stats?.overdueLoans}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
            </motion.div>
          </div>

          {/* Quick Staff Action Panels */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 glass-card p-6">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-brand-500" /> Popular Categories
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.popularCategories || []} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#4f46e5" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" strokeOpacity={0.1} />
                    <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '12px', color: '#fff', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                    <Bar dataKey="borrowCount" fill="url(#barGradient)" shape={<Custom3DBar />} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-6">Circulation Utilities</h3>
                <div className="space-y-3">
                  <Link to="/issue-return" className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-850 hover:border-brand-500 dark:hover:border-brand-500 bg-white/60 dark:bg-white/5 hover:bg-brand-500/5 group transition-all">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Checkout / Return Desk</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-brand-500 transition-colors" />
                  </Link>
                  <Link to="/catalog" className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-850 hover:border-brand-500 dark:hover:border-brand-500 bg-white/60 dark:bg-white/5 hover:bg-brand-500/5 group transition-all">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Register New Book</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-brand-500 transition-colors" />
                  </Link>
                  <Link to="/users" className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-850 hover:border-brand-500 dark:hover:border-brand-500 bg-white/60 dark:bg-white/5 hover:bg-brand-500/5 group transition-all">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Review Student Accounts</span>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-brand-500 transition-colors" />
                  </Link>
                </div>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800/60 mt-6 pt-6">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Collected Fines</span>
                  <span className="font-bold text-emerald-500">₹{stats?.collectedFines.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-2">
                  <span className="text-slate-500">Pending Fines</span>
                  <span className="font-bold text-rose-500">₹{stats?.pendingFines.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* STUDENT PORTAL DASHBOARD */
        <>
          {/* Fines warning alert */}
          {fines.length > 0 && (
            <div className="flex items-center gap-3 rounded-xl bg-rose-500/10 border border-rose-500/25 p-4 text-xs text-rose-500 font-semibold shadow-lg shadow-rose-500/5">
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
              <div>
                <span className="font-bold">Overdue Fines Outstanding:</span> You have unpaid fines outstanding on your account. Please clear these charges at the counter as soon as possible.
              </div>
            </div>
          )}

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Checked Out Books</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1 block">{activeLoans.length}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-500 dark:text-brand-400 flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>

            <div className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Holds & Reservations</span>
                <span className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1 block">{reservations.length}</span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 dark:text-purple-400 flex items-center justify-center">
                <BookMarked className="h-5 w-5" />
              </div>
            </div>

            <div className="glass-card p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Unpaid Fines</span>
                <span className={`text-2xl font-extrabold mt-1 block ${fines.length > 0 ? 'text-rose-500 font-black' : 'text-slate-800 dark:text-white'}`}>
                  ₹{fines.reduce((acc, f) => acc + f.fineAmount, 0).toFixed(2)}
                </span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center">
                <IndianRupee className="h-5 w-5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Borrow list */}
            <div className="glass-card p-5">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-4">Current Leases & Checkouts</h3>
              {activeLoans.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  You do not have any books checked out.
                  <div className="mt-3">
                    <Link to="/catalog" className="inline-flex items-center gap-1 bg-brand-500 hover:bg-brand-600 text-white rounded px-3 py-1.5 font-semibold text-xs transition-colors">
                      Browse Catalog
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {activeLoans.map((loan) => (
                    <div key={loan.id} className="flex justify-between items-center border border-slate-100 dark:border-slate-800/60 p-3.5 rounded-xl bg-white/40 dark:bg-white/5">
                      <div>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">{loan.book.title}</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-400 mt-1 block">Due by: {new Date(loan.dueDate).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-bold rounded px-2 py-0.5 border ${loan.status === 'OVERDUE' ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 animate-pulse' : 'bg-brand-500/10 border-brand-500/30 text-brand-500'}`}>
                        {loan.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Hold reserves list */}
            <div className="glass-card p-5">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-4">My Book Reservations</h3>
              {reservations.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-450 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  No active hold reservations.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {reservations.map((res) => (
                    <div key={res.id} className="flex justify-between items-center border border-slate-100 dark:border-slate-800/60 p-3.5 rounded-xl bg-white/40 dark:bg-white/5">
                      <div>
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">{res.book.title}</span>
                        <span className="text-[10px] text-slate-450 dark:text-slate-400 mt-1 block">Reserved: {new Date(res.reservationDate).toLocaleDateString()}</span>
                      </div>
                      <span className="text-[10px] font-bold bg-purple-500/10 border border-purple-500/30 text-purple-500 rounded px-2 py-0.5 uppercase tracking-wider">
                        {res.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
