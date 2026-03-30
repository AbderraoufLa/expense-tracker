import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { User, Lock, Eye, EyeOff } from 'lucide-react';

const Settings: React.FC = () => {
  const { user, setAuth, token } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Update local store display name
    if (user && token) {
      setAuth({ ...user, name, email }, token);
      toast.success('Profile updated');
    }
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || !newPw) { toast.error('Fill in both password fields'); return; }
    if (newPw.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    // In a real app: call PATCH /api/auth/password
    toast.success('Password change would be sent to the server (not yet wired)');
    setCurrentPw(''); setNewPw('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-2xl mx-auto"
    >
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-[var(--color-text-main)] tracking-tight mb-2">Settings</h1>
        <p className="text-[var(--color-text-muted)] font-medium">Manage your account preferences.</p>
      </header>

      {/* Profile section */}
      <section className="bg-white border border-[var(--color-border-subtle)] rounded-3xl p-8 mb-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-full bg-[var(--color-primary-base)] flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
          <h2 className="font-bold text-[var(--color-text-main)]">Profile</h2>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all"
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[var(--color-primary-base)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-2xl transition-all hover:shadow-md active:scale-[0.98] text-sm"
            >
              Save Changes
            </button>
          </div>
        </form>
      </section>

      {/* Password section */}
      <section className="bg-white border border-[var(--color-border-subtle)] rounded-3xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-full bg-[var(--color-money-green)] flex items-center justify-center">
            <Lock size={14} className="text-white" />
          </div>
          <h2 className="font-bold text-[var(--color-text-main)]">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300 pr-12"
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] p-1">
                {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
              New Password
            </label>
            <input
              type={showPw ? 'text' : 'password'}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300"
            />
          </div>
          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[var(--color-money-green)] hover:bg-teal-700 text-white font-semibold rounded-2xl transition-all hover:shadow-md active:scale-[0.98] text-sm"
            >
              Update Password
            </button>
          </div>
        </form>
      </section>
    </motion.div>
  );
};

export default Settings;
