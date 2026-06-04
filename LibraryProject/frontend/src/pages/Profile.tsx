import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { UserCheck, ShieldAlert, Key, Camera, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  if (!user) return null;

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isPwLoading, setIsPwLoading] = useState(false);

  const [avatarLoading, setAvatarLoading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  
  // Tab control to fit screen without scrolling
  const [activeSubTab, setActiveSubTab] = useState<'details' | 'security' | 'orders'>('details');
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    if (activeSubTab === 'orders' && user) {
      const fetchOrders = async () => {
        setOrdersLoading(true);
        setOrdersError(null);
        try {
          const res = await axios.get(`/api/borrow/user/${user.id}`);
          setOrders(res.data || []);
        } catch (err: any) {
          setOrdersError(err.response?.data?.message || 'Failed to load borrow orders.');
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchOrders();
    }
  }, [activeSubTab, user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarLoading(true);
    setAvatarError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`/api/users/${user.id}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      updateUser(res.data);
    } catch (err: any) {
      setAvatarError(err.response?.data?.message || 'Failed to upload photo.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProfileLoading(true);
    setProfileError(null);
    setProfileMessage(null);

    try {
      const res = await axios.put(`/api/users/${user.id}/profile`, { firstName, lastName });
      updateUser(res.data);
      setProfileMessage('Profile details updated successfully!');
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Failed to update profile details.');
    } finally {
      setIsProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setIsPwLoading(true);
    setPwError(null);
    setPwMessage(null);

    try {
      await axios.put(`/api/users/${user.id}/change-password`, { oldPassword, newPassword });
      setPwMessage('Password updated successfully!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPwError(err.response?.data?.message || 'Failed to change password. Make sure old password is correct.');
    } finally {
      setIsPwLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">My Profile</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your account information and password settings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 md:p-6 backdrop-blur-md"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative group mb-4">
              {avatarLoading ? (
                <div className="h-28 w-28 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/30 flex items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                </div>
              ) : user.profilePicturePath ? (
                <img
                  src={user.profilePicturePath}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="h-28 w-28 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                />
              ) : (
                <div className="h-28 w-28 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/30 flex items-center justify-center font-bold text-3xl">
                  {user.firstName[0]}{user.lastName[0]}
                </div>
              )}

              {/* Upload photo label overlay */}
              <label className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity duration-300">
                <Camera className="h-6 w-6 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="sr-only"
                  disabled={avatarLoading}
                />
              </label>
            </div>

            {avatarError && (
              <span className="text-[10px] text-rose-500 font-semibold mb-2 block">{avatarError}</span>
            )}

            <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100">{user.firstName} {user.lastName}</h3>
            <p className="text-xs text-slate-400 capitalize mt-0.5">{user.roles[0].replace('ROLE_', '').replace('_', ' ').toLowerCase()}</p>
            
            <div className="w-full border-t border-slate-100 dark:border-slate-800/60 my-5 pt-5 text-left space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Username</span>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">{user.username}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Email</span>
                <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">{user.email}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Edit profile & Password forms */}
        <div className="md:col-span-2 space-y-6 flex flex-col">
          {/* Sub-tab Switcher to reduce height and stop page scrolling */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 mb-2">
            <button
              onClick={() => setActiveSubTab('details')}
              className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeSubTab === 'details' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              Personal Details
              {activeSubTab === 'details' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
            </button>
            <button
              onClick={() => setActiveSubTab('security')}
              className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeSubTab === 'security' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              Security Credentials
              {activeSubTab === 'security' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
            </button>
            <button
              onClick={() => setActiveSubTab('orders')}
              className={`pb-3 text-xs md:text-sm font-bold uppercase tracking-wider transition-colors relative ${activeSubTab === 'orders' ? 'text-brand-500 font-extrabold' : 'text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              My Orders
              {activeSubTab === 'orders' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeSubTab === 'details' && (
              <motion.div 
                key="details"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 md:p-6 backdrop-blur-md"
              >
                <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                  <UserCheck className="h-4 w-4 text-brand-500" /> Personal Details
                </h3>

                {profileError && (
                  <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-400 font-semibold">
                    {profileError}
                  </div>
                )}
                {profileMessage && (
                  <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-xs text-emerald-400 font-semibold">
                    {profileMessage}
                  </div>
                )}

                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">First Name</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Last Name</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProfileLoading}
                    className="rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 transition-colors disabled:opacity-50"
                  >
                    {isProfileLoading ? 'Saving...' : 'Update Details'}
                  </button>
                </form>
              </motion.div>
            )}

            {activeSubTab === 'security' && (
              <motion.div 
                key="security"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 md:p-6 backdrop-blur-md"
              >
                <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                  <Key className="h-4 w-4 text-brand-500" /> Security Credentials
                </h3>

                {pwError && (
                  <div className="mb-4 rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-400 font-semibold">
                    {pwError}
                  </div>
                )}
                {pwMessage && (
                  <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5 text-xs text-emerald-400 font-semibold">
                    {pwMessage}
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Current Password</label>
                    <input
                      type="password"
                      required
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                      placeholder="••••••••"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">New Password</label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0b0c14]/60 py-2.5 px-4 text-xs text-slate-800 dark:text-white outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isPwLoading}
                    className="rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2.5 transition-colors disabled:opacity-50"
                  >
                    {isPwLoading ? 'Updating...' : 'Change Password'}
                  </button>
                </form>
              </motion.div>
            )}

            {activeSubTab === 'orders' && (
              <motion.div 
                key="orders"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 p-5 md:p-6 backdrop-blur-md"
              >
                <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/60 pb-3">
                  <ShoppingBag className="h-4 w-4 text-brand-500" /> My Orders
                </h3>

                {ordersLoading ? (
                  <div className="flex h-32 items-center justify-center text-brand-500">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  </div>
                ) : ordersError ? (
                  <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-400 font-semibold">
                    {ordersError}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-450 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    No borrowing orders found.
                  </div>
                ) : (
                  <div className="max-h-[260px] overflow-y-auto space-y-2.5 pr-1.5 custom-scrollbar">
                    {orders.map((record) => (
                      <div 
                        key={record.id} 
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-[#0b0c14]/30 hover:border-slate-200 dark:hover:border-slate-750/60 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-9 w-9 rounded-lg bg-brand-500/10 text-brand-500 flex items-center justify-center font-bold text-xs shrink-0">
                            {record.book.title[0]}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-sans font-bold text-xs text-slate-800 dark:text-slate-200 truncate">{record.book.title}</h4>
                            <p className="text-[10px] text-slate-450 mt-0.5">ISBN: {record.book.isbn}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-right shrink-0">
                          <div className="hidden sm:block">
                            <span className="text-[9px] font-bold text-slate-400 uppercase block">Due Date</span>
                            <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                              {new Date(record.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                          <span className={`text-[10px] font-bold rounded px-2 py-0.5 border shrink-0 ${
                            record.status === 'RETURNED' 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500' 
                              : record.status === 'OVERDUE' 
                              ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' 
                              : 'bg-brand-500/10 border-brand-500/30 text-brand-500'
                          }`}>
                            {record.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
