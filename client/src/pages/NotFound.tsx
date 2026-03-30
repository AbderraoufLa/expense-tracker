import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="flex flex-col items-center justify-center min-h-[70vh] text-center"
  >
    <p className="text-8xl font-black text-gray-100 табular-nums">404</p>
    <h1 className="text-2xl font-bold text-[var(--color-text-main)] mt-4 mb-2">Page not found</h1>
    <p className="text-[var(--color-text-muted)] font-medium mb-8">
      The page you're looking for doesn't exist or was moved.
    </p>
    <Link
      to="/"
      className="flex items-center gap-2 px-6 py-3 bg-[var(--color-primary-base)] hover:bg-[var(--color-primary-hover)] text-white font-semibold rounded-2xl transition-all hover:shadow-lg hover:shadow-sky-500/25 active:scale-[0.98]"
    >
      <Home size={16} />
      Go to Dashboard
    </Link>
  </motion.div>
);

export default NotFound;
