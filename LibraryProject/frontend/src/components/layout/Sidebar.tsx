import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, BookOpen, Library, History, Bookmark, 
  Users, BookUp, BarChart3, ShieldAlert, User
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const roles = user.roles || [];
  const isAdmin = roles.includes('ROLE_SUPER_ADMIN');
  const isLibrarian = roles.includes('ROLE_LIBRARIAN');
  const isStudent = roles.includes('ROLE_STUDENT');

  const menuItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/catalog', label: 'Book Catalog', icon: BookOpen, show: true },
    { to: '/digital-library', label: 'Digital Library', icon: Library, show: true },
    
    // Student Links
    { to: '/history', label: 'Borrow History', icon: History, show: isStudent },
    { to: '/reservations', label: 'My Reservations', icon: Bookmark, show: isStudent },
    
    // Librarian & Admin Links
    { to: '/issue-return', label: 'Issue & Return', icon: BookUp, show: isAdmin || isLibrarian },
    { to: '/users', label: 'User Management', icon: Users, show: isAdmin || isLibrarian },
    { to: '/reports', label: 'Reports & Analytics', icon: BarChart3, show: isAdmin || isLibrarian },
    
    // Admin Only
    { to: '/logs', label: 'Security & Logs', icon: ShieldAlert, show: isAdmin },
    { to: '/profile', label: 'My Profile', icon: User, show: true },
  ];

  const activeClass = "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold bg-brand-600 text-white shadow-lg shadow-brand-500/20 transition-all duration-200 scale-[1.02]";
  const inactiveClass = "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/30 transition-all duration-200";

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0c14] p-4 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-4rem)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <nav className="flex flex-col gap-2 h-full overflow-y-auto">
          {menuItems.filter(item => item.show).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => isActive ? activeClass : inactiveClass}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};
