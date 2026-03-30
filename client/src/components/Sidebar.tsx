import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Receipt, PieChart, Settings, LogOut, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

interface SidebarProps {
  onOpenAddExpense: () => void;
}

const NAV_ITEMS = [
  { to: '/',             label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/budget',       label: 'Budget',       icon: PieChart },
  { to: '/settings',     label: 'Settings',     icon: Settings },
];

const Sidebar: React.FC<SidebarProps> = ({ onOpenAddExpense }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('Logged out. See you soon!');
    navigate('/login');
  };

  return (
    <aside className="w-[240px] bg-[var(--color-sidebar-bg)] border-r border-[var(--color-border-subtle)] p-5 flex flex-col justify-between h-screen sticky top-0 flex-shrink-0">
      <div>
        {/* Logo */}
        <div className="mb-8 pl-2">
          <h1 className="text-[16px] font-bold text-[var(--color-money-green)] leading-tight">The Serene Ledger</h1>
          {user && (
            <p className="text-xs text-[var(--color-text-muted)] font-medium mt-1 truncate">{user.email}</p>
          )}
        </div>

        <div className="mb-3 pl-3">
          <span className="text-[10px] uppercase tracking-widest font-bold text-[var(--color-text-muted)]">Main Menu</span>
        </div>

        <nav className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium ${
                  isActive
                    ? 'bg-white text-[var(--color-money-green)] shadow-sm font-semibold'
                    : 'text-[var(--color-text-muted)] hover:bg-gray-100 hover:text-[var(--color-text-main)]'
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Add Expense CTA */}
        <div className="mt-6 px-1">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenAddExpense}
            className="w-full bg-[var(--color-primary-base)] hover:bg-[var(--color-primary-hover)] text-white font-semibold py-3 rounded-2xl transition-colors flex items-center justify-center gap-2 shadow-md shadow-sky-500/20"
          >
            <Plus size={16} />
            Add Expense
          </motion.button>
        </div>
      </div>

      {/* Bottom */}
      <div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[var(--color-text-muted)] hover:bg-red-50 hover:text-red-600 font-medium transition-all text-sm"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
