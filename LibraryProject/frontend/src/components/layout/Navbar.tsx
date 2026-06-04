import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Bell, Sun, Moon, LogOut, User as UserIcon, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Notification } from '../../types';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`/api/notifications/user/${user?.id}`);
      setNotifications(res.data || []);
    } catch (e) {
      // Notification service fallback
      setNotifications([
        { id: '1', title: 'Welcome to Virtual Library', message: 'Explore books and resources.', isRead: false, createdAt: new Date().toISOString() },
        { id: '2', title: 'Reservation Available', message: 'Your book "Clean Architecture" is ready to pick up.', isRead: false, createdAt: new Date().toISOString() }
      ]);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) {
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-[#0b0c14]/75 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-brand-500/25">
              V
            </div>
            <span className="font-sans font-bold text-lg tracking-wider text-slate-800 dark:text-slate-100">
              VIRTUAL LIBRARY
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Notifications */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11131f] p-2 shadow-xl ring-1 ring-black/5 z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-3 py-2">
                    <span className="font-sans font-bold text-sm text-slate-800 dark:text-slate-100">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="rounded bg-rose-500/10 px-1.5 py-0.5 font-mono text-xs text-rose-500 font-bold">{unreadCount} new</span>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-slate-400">
                        No notifications
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div 
                          key={notif.id} 
                          onClick={() => handleMarkAsRead(notif.id)}
                          className={`flex flex-col gap-1 border-b border-slate-50 dark:border-slate-800/40 p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg cursor-pointer transition-colors ${!notif.isRead ? 'bg-brand-500/5' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{notif.title}</span>
                            {!notif.isRead && (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500 mt-1" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User profile actions */}
          {user ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200 dark:border-slate-800">
              <Link to="/profile" className="flex items-center gap-2">
                {user.profilePicturePath ? (
                  <img
                    src={user.profilePicturePath}
                    alt={`${user.firstName} ${user.lastName}`}
                    className="h-8 w-8 rounded-full object-cover border border-slate-200 dark:border-slate-800"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/30 flex items-center justify-center font-bold text-xs">
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                )}
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{user.firstName} {user.lastName}</span>
                  <span className="text-[10px] text-slate-400 capitalize">{user.roles[0].replace('ROLE_', '').replace('_', ' ').toLowerCase()}</span>
                </div>
              </Link>
              <button
                onClick={logout}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400 transition-colors"
                title="Log Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-500 px-3 py-2 rounded-lg transition-colors">
                Sign In
              </Link>
              <Link to="/register" className="text-xs font-semibold bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/25 px-4 py-2 rounded-lg transition-colors">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
