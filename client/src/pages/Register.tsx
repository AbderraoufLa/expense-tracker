import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { registerUser } from '../api/auth.api';
import { Eye, EyeOff, Leaf } from 'lucide-react';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const data = await registerUser(form);
      setAuth({ _id: data._id, name: data.name, email: data.email }, data.token);
      toast.success(`Welcome, ${data.name}! 🌿`);
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-base)] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <Leaf className="text-[var(--color-money-green)]" size={22} fill="currentColor" />
            <span className="text-[17px] font-bold text-[var(--color-money-green)]">The Serene Ledger</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[var(--color-text-main)] tracking-tight">Create your account</h1>
          <p className="text-[var(--color-text-muted)] mt-2 font-medium">Start your calm financial journey today.</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[var(--color-border-subtle)]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                Full name
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Alex Johnson"
                className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] focus:bg-white px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                Email address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] focus:bg-white px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                Password
                <span className="ml-1 text-[var(--color-text-muted)] normal-case font-medium">(min 6 chars)</span>
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full bg-[var(--color-bg-base)] border border-transparent focus:border-[var(--color-primary-base)] focus:bg-white px-4 py-3 rounded-xl text-sm font-medium text-[var(--color-text-main)] outline-none transition-all placeholder:text-gray-300 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors p-1"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--color-money-green)] hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-2xl transition-all hover:shadow-lg hover:shadow-teal-500/30 active:scale-[0.98] mt-2"
            >
              {loading ? 'Creating account…' : 'Get started'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--color-text-muted)] mt-6 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--color-primary-hover)] hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
