import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Reservation } from '../types';
import { Bookmark, Calendar, X, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Reservations: React.FC = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchReservations();
    }
  }, [user]);

  const fetchReservations = async () => {
    try {
      const res = await axios.get(`/api/reservations/user/${user?.id}`);
      setReservations(res.data || []);
    } catch (e) {
      setReservations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelReservation = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    try {
      await axios.post(`/api/reservations/${id}/cancel`);
      fetchReservations();
    } catch (e) {
      alert('Could not cancel reservation.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">My Reservations</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Review active hold queues and cancel pending book reservations</p>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-brand-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      ) : reservations.length === 0 ? (
        <div className="py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          You do not have any pending holds or reservations.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {reservations.map((res) => (
            <motion.div 
              key={res.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 backdrop-blur-md flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-4">
                  <span className="text-[10px] font-bold text-brand-500 dark:text-brand-400 uppercase tracking-widest">{res.book.category?.name}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${res.status === 'PENDING' ? 'bg-purple-500/10 border-purple-500/30 text-purple-500' : 'bg-slate-500/10 border-slate-500/30 text-slate-500'}`}>
                    {res.status}
                  </span>
                </div>
                <h3 className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100 mt-2">{res.book.title}</h3>
                <span className="text-xs text-slate-500">ISBN: {res.book.isbn}</span>

                <div className="border-t border-slate-100 dark:border-slate-800/40 my-4 pt-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>Hold Requested: {new Date(res.reservationDate).toLocaleDateString()}</span>
                  </div>
                  {res.status === 'PENDING' && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <AlertCircle className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>Expires: {new Date(res.expiryDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {res.status === 'PENDING' && (
                <button
                  onClick={() => handleCancelReservation(res.id)}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/20 hover:border-rose-500 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 font-semibold text-xs py-2 transition-all"
                >
                  <X className="h-3.5 w-3.5" /> Cancel Reservation Hold
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
