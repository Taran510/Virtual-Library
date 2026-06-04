import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, FileSpreadsheet, FileText, Download, TrendingUp, DollarSign, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export const Reports: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/reports/dashboard');
      setStats(res.data);
    } catch (e) {
      // Mock Stats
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

  // Mock weekly trends
  const trendData = [
    { name: 'Week 1', Checkouts: 120, Returns: 95 },
    { name: 'Week 2', Checkouts: 145, Returns: 110 },
    { name: 'Week 3', Checkouts: 160, Returns: 140 },
    { name: 'Week 4', Checkouts: 195, Returns: 172 },
  ];

  const COLORS = ['#667cff', '#a855f7', '#06b6d4', '#10b981'];

  // Real client-side CSV spreadsheet compile and export
  const exportToCSV = () => {
    if (!stats) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category/Book,Borrow Count\n";
    
    // Add popular categories
    csvContent += "\n--- Popular Categories ---\n";
    stats.popularCategories.forEach((row: any) => {
      csvContent += `"${row.category}",${row.borrowCount}\n`;
    });

    // Add popular books
    csvContent += "\n--- Most Borrowed Books ---\n";
    stats.popularBooks.forEach((row: any) => {
      csvContent += `"${row.title}",${row.borrowCount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Aetheria_Circulation_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const triggerPrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-brand-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-brand-500" /> Reports & Analytics
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Review circulation history, visual summaries, and export spreadsheets</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={exportToCSV}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-white font-semibold text-xs px-4 py-2.5 transition-all"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Export Excel/CSV
          </button>
          <button 
            onClick={triggerPrint}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 shadow-lg shadow-brand-500/25 transition-all"
          >
            <FileText className="h-4 w-4" /> Export/Print PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Circulation Chart */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-6 backdrop-blur-md text-left">
          <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-brand-500" /> Monthly Circulation Trends
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="Checkouts" stroke="#667cff" strokeWidth={2.5} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Returns" stroke="#a855f7" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Distribution Donut */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-6 backdrop-blur-md text-left flex flex-col justify-between">
          <div>
            <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-6">Category Distribution</h3>
            <div className="h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats?.popularCategories || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="borrowCount"
                  >
                    {stats?.popularCategories.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-1.5 mt-4">
            {stats?.popularCategories.map((item: any, index: number) => (
              <div key={index} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-slate-600 dark:text-slate-400 font-medium">{item.category}</span>
                </div>
                <span className="font-bold text-slate-800 dark:text-white">{item.borrowCount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Borrowed Books Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 backdrop-blur-md text-left">
        <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800/60 pb-3">Popular Titles Catalog</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0c14]/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="px-5 py-4 text-left">Rank ID</th>
                <th className="px-5 py-4 text-left">Book Title</th>
                <th className="px-5 py-4 text-center">Checkout Frequencies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {stats?.popularBooks.map((b: any, index: number) => (
                <tr key={index} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                  <td className="px-5 py-4 font-bold text-brand-500 dark:text-brand-400">#0{index + 1}</td>
                  <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">{b.title}</td>
                  <td className="px-5 py-4 text-center font-bold text-slate-700 dark:text-slate-300">{b.borrowCount} times</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
