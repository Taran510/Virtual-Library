import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ActivityLog } from '../types';
import { ShieldAlert, Terminal, Clock, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export const SecurityLogs: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/users/logs');
      setLogs(res.data || []);
    } catch (e) {
      // Mock Fallback Logs
      setLogs([
        { id: '1', action: 'USER_REGISTER', details: 'Registered account for username: student', ipAddress: '127.0.0.1', createdAt: new Date().toISOString() },
        { id: '2', action: 'BOOK_CHECKOUT', details: 'Borrowed book: Clean Architecture', ipAddress: '127.0.0.1', createdAt: new Date().toISOString() }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Terminal className="h-7 w-7 text-rose-500" /> Security Logs
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Audit all user activities, security changes, and REST API triggers</p>
        </div>
        
        <button
          onClick={fetchLogs}
          className="rounded-lg p-2 border border-slate-200 dark:border-slate-800 hover:border-brand-500 text-slate-400 hover:text-brand-500 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-brand-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      ) : logs.length === 0 ? (
        <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          No security logs recorded.
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 overflow-hidden backdrop-blur-md text-left"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0b0c14]/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-5 py-4 text-left">Action ID</th>
                  <th className="px-5 py-4 text-left">Description Details</th>
                  <th className="px-5 py-4 text-left">IP Address</th>
                  <th className="px-5 py-4 text-left">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 font-mono">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-5 py-4">
                      <span className={`text-[10px] font-bold rounded px-1.5 py-0.5 border ${log.action.startsWith('ADMIN') ? 'bg-purple-500/10 border-purple-500/30 text-purple-500' : log.action.startsWith('PASSWORD') ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' : 'bg-brand-500/10 border-brand-500/30 text-brand-500'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                    <td className="px-5 py-4 text-slate-500">{log.ipAddress || '-'}</td>
                    <td className="px-5 py-4 text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Clock className="h-3 w-3" /> {new Date(log.createdAt).toLocaleString()}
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
