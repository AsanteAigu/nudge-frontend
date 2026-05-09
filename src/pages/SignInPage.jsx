import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiClient from '../utils/axiosClient';
import { staggerContainer, staggerItem } from '../animations/presets';

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

function BackArrow() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  );
}

export default function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await apiClient.post('/api/auth/signin', {
        email: email.trim().toLowerCase(),
      });
      sessionStorage.setItem('pendingUserId', data.userId);
      sessionStorage.setItem('pendingWhatsApp', data.whatsapp_number || '');
      sessionStorage.setItem('pendingFlow', 'signin');
      navigate('/verify');
    } catch (err) {
      setError(err.message || 'No account found. Please sign up first.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* Navbar */}
      <nav className="w-full border-b border-bg-overlay bg-bg-base">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-accent-primary font-bold text-lg tracking-tight">
            Nudge
          </Link>
          <Link
            to="/signup"
            className="text-sm font-medium text-accent-primary hover:text-accent-dark transition-colors duration-200"
          >
            Sign up
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px]">

          {/* Back link */}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-nudge-muted hover:text-nudge-secondary transition-colors duration-200 mb-6"
          >
            <BackArrow />
            Back
          </Link>

          {/* Header */}
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="mb-6"
          >
            <motion.h1 variants={staggerItem} className="text-2xl font-bold text-nudge-text mb-1">
              Welcome back
            </motion.h1>
            <motion.p variants={staggerItem} className="text-sm text-nudge-secondary">
              Enter your email and we'll send a code to your WhatsApp.
            </motion.p>
          </motion.div>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
            className="bg-bg-surface rounded-2xl border border-bg-overlay shadow-sm p-6"
          >
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-5"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-nudge-secondary mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); if (error) setError(''); }}
                  placeholder=""
                  required
                  autoFocus
                  className="w-full bg-bg-surface border border-bg-overlay focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 rounded-xl px-4 py-2.5 text-nudge-text placeholder-nudge-muted outline-none transition-all duration-200 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] shadow-sm shadow-accent-primary/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Spinner />
                    <span>Sending code…</span>
                  </>
                ) : (
                  'Send verification code'
                )}
              </button>
            </form>

            <p className="text-center text-xs text-nudge-muted mt-5">
              Don't have an account?{' '}
              <Link to="/signup" className="text-accent-primary hover:text-accent-dark font-medium transition-colors duration-200">
                Sign up
              </Link>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
