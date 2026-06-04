import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';
import { ShieldCheck, UserMinus, Key, X, Check, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.roles.includes('ROLE_SUPER_ADMIN');

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Edit Role Modal State
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [rolesList, setRolesList] = useState<string[]>([]);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data || []);
    } catch (e) {
      // Mock Fallback
      setUsers([
        { id: '1', username: 'admin', email: 'admin@library.com', firstName: 'System', lastName: 'Admin', enabled: true, emailVerified: true, roles: ['ROLE_SUPER_ADMIN'] },
        { id: '2', username: 'librarian', email: 'librarian@library.com', firstName: 'Jane', lastName: 'Librarian', enabled: true, emailVerified: true, roles: ['ROLE_LIBRARIAN'] },
        { id: '3', username: 'student', email: 'student@library.com', firstName: 'Alex', lastName: 'Student', enabled: true, emailVerified: true, roles: ['ROLE_STUDENT'] }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenRoleModal = (user: User) => {
    setSelectedUser(user);
    setRolesList(user.roles);
    setShowRoleModal(true);
  };

  const handleRoleToggle = (role: string) => {
    if (rolesList.includes(role)) {
      setRolesList(rolesList.filter(r => r !== role));
    } else {
      setRolesList([...rolesList, role]);
    }
  };

  const handleSaveRoles = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setIsSubmitting(true);

    try {
      await axios.put(`/api/users/${selectedUser.id}/roles`, rolesList);
      setShowRoleModal(false);
      fetchUsers();
    } catch (e) {
      alert('Could not update user roles.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === currentUser?.id) {
      alert('Cannot delete your own active administrator account!');
      return;
    }
    if (!window.confirm('Are you sure you want to permanently delete this user account?')) return;

    try {
      await axios.delete(`/api/users/${id}`);
      fetchUsers();
    } catch (e) {
      alert('Failed to delete user.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div>
        <h1 className="font-sans font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-100">User Directory</h1>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">Review active member registrations, adjust security roles, and delete accounts</p>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-brand-500">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111322]/40 overflow-hidden backdrop-blur-md text-left"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-100/50 dark:bg-[#0b0c14]/40 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="px-5 py-4 text-left">Full Name</th>
                  <th className="px-5 py-4 text-left">Username</th>
                  <th className="px-5 py-4 text-left">Email Address</th>
                  <th className="px-5 py-4 text-left">Security Roles</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="px-5 py-4 font-bold text-slate-800 dark:text-slate-200">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      @{u.username}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {u.email}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r, i) => (
                          <span key={i} className="text-[8px] font-extrabold rounded bg-brand-500/10 border border-brand-500/30 text-brand-400 px-1.5 py-0.5 uppercase tracking-wide">
                            {r.replace('ROLE_', '').replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {isAdmin && (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleOpenRoleModal(u)}
                            className="rounded-lg p-1.5 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-brand-500 hover:border-brand-500 dark:hover:border-brand-500 transition-colors"
                            title="Edit Roles"
                          >
                            <Shield className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="rounded-lg p-1.5 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-rose-500 hover:border-rose-500 dark:hover:border-rose-500 transition-colors"
                            title="Delete User"
                          >
                            <UserMinus className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* EDIT ROLE MODAL OVERLAY */}
      <AnimatePresence>
        {showRoleModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#f8fafc] dark:bg-[#11131f] p-6 shadow-2xl backdrop-blur-md"
            >
              <button 
                onClick={() => setShowRoleModal(false)}
                className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-5">
                Adjust Permissions: {selectedUser.firstName} {selectedUser.lastName}
              </h3>

              <form onSubmit={handleSaveRoles} className="space-y-6 text-xs text-left">
                <div className="space-y-3">
                  {['ROLE_SUPER_ADMIN', 'ROLE_LIBRARIAN', 'ROLE_STUDENT'].map((role) => (
                    <label 
                      key={role} 
                      onClick={() => handleRoleToggle(role)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${rolesList.includes(role) ? 'border-brand-500 bg-brand-500/10 text-brand-400 font-semibold' : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-500'}`}
                    >
                      <span className="font-bold tracking-wider">{role.replace('ROLE_', '').replace('_', ' ')}</span>
                      {rolesList.includes(role) ? (
                        <Check className="h-4.5 w-4.5 text-brand-500" />
                      ) : (
                        <div className="h-4.5 w-4.5 rounded-full border border-slate-600" />
                      )}
                    </label>
                  ))}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowRoleModal(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-transparent py-2.5 px-4 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-105 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2.5 px-6 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Update Roles'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
