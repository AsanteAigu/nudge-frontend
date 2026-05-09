import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiClient from '../utils/axiosClient';
import { staggerContainer, staggerItem } from '../animations/presets';

// ─── Country list ─────────────────────────────────────────────────────────────
// flag · name · dial code
const COUNTRIES = [
  { flag: '🇬🇭', name: 'Ghana',               code: '+233' },
  { flag: '🇳🇬', name: 'Nigeria',              code: '+234' },
  { flag: '🇿🇦', name: 'South Africa',         code: '+27'  },
  { flag: '🇰🇪', name: 'Kenya',                code: '+254' },
  { flag: '🇪🇹', name: 'Ethiopia',             code: '+251' },
  { flag: '🇺🇬', name: 'Uganda',               code: '+256' },
  { flag: '🇹🇿', name: 'Tanzania',             code: '+255' },
  { flag: '🇷🇼', name: 'Rwanda',               code: '+250' },
  { flag: '🇸🇳', name: 'Senegal',              code: '+221' },
  { flag: '🇨🇮', name: 'Côte d\'Ivoire',       code: '+225' },
  { flag: '🇨🇲', name: 'Cameroon',             code: '+237' },
  { flag: '🇿🇲', name: 'Zambia',               code: '+260' },
  { flag: '🇿🇼', name: 'Zimbabwe',             code: '+263' },
  { flag: '🇧🇼', name: 'Botswana',             code: '+267' },
  { flag: '🇲🇿', name: 'Mozambique',           code: '+258' },
  { flag: '🇦🇴', name: 'Angola',               code: '+244' },
  { flag: '🇲🇦', name: 'Morocco',              code: '+212' },
  { flag: '🇪🇬', name: 'Egypt',                code: '+20'  },
  { flag: '🇹🇳', name: 'Tunisia',              code: '+216' },
  { flag: '🇩🇿', name: 'Algeria',              code: '+213' },
  { flag: '🇬🇧', name: 'United Kingdom',       code: '+44'  },
  { flag: '🇺🇸', name: 'United States',        code: '+1'   },
  { flag: '🇨🇦', name: 'Canada',               code: '+1'   },
  { flag: '🇩🇪', name: 'Germany',              code: '+49'  },
  { flag: '🇫🇷', name: 'France',               code: '+33'  },
  { flag: '🇮🇹', name: 'Italy',                code: '+39'  },
  { flag: '🇳🇱', name: 'Netherlands',          code: '+31'  },
  { flag: '🇪🇸', name: 'Spain',                code: '+34'  },
  { flag: '🇵🇹', name: 'Portugal',             code: '+351' },
  { flag: '🇮🇳', name: 'India',                code: '+91'  },
  { flag: '🇨🇳', name: 'China',                code: '+86'  },
  { flag: '🇯🇵', name: 'Japan',                code: '+81'  },
  { flag: '🇦🇺', name: 'Australia',            code: '+61'  },
  { flag: '🇧🇷', name: 'Brazil',               code: '+55'  },
  { flag: '🇲🇽', name: 'Mexico',               code: '+52'  },
  { flag: '🇦🇪', name: 'United Arab Emirates', code: '+971' },
  { flag: '🇸🇦', name: 'Saudi Arabia',         code: '+966' },
];

// ─── Country picker dropdown ──────────────────────────────────────────────────
function CountryPicker({ selected, onSelect }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setSearch('');
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.code.includes(search)
  );

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setSearch(''); }}
        className="flex items-center gap-1.5 h-full px-3 py-2.5 border border-bg-overlay rounded-l-xl bg-bg-surface hover:border-accent-primary/50 focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 outline-none transition-all duration-200 text-sm font-medium text-nudge-text whitespace-nowrap"
      >
        <span className="text-base leading-none">{selected.flag}</span>
        <span>{selected.code}</span>
        <svg className={`w-3.5 h-3.5 text-nudge-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="absolute left-0 top-full mt-1.5 z-50 w-64 bg-bg-surface border border-bg-overlay rounded-xl shadow-lg overflow-hidden"
        >
          {/* Search */}
          <div className="p-2 border-b border-bg-overlay">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search country…"
              autoFocus
              className="w-full bg-bg-base border border-bg-overlay focus:border-accent-primary rounded-lg px-3 py-1.5 text-sm text-nudge-text placeholder-nudge-muted outline-none transition-all duration-150"
            />
          </div>

          {/* List */}
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-4 py-3 text-sm text-nudge-muted">No results.</p>
            ) : (
              filtered.map(c => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => { onSelect(c); setOpen(false); setSearch(''); }}
                  className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left hover:bg-bg-elevated transition-colors duration-100
                    ${selected.name === c.name ? 'bg-accent-light text-accent-dark font-medium' : 'text-nudge-text'}`}
                >
                  <span className="text-base leading-none w-5 flex-shrink-0">{c.flag}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="text-nudge-muted text-xs flex-shrink-0">{c.code}</span>
                </button>
              ))
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SignUpPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', localNumber: '' });
  const [country, setCountry] = useState(COUNTRIES[0]); // Ghana default
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    // Only allow digits in the phone number field
    const value = e.target.name === 'localNumber'
      ? e.target.value.replace(/\D/g, '')
      : e.target.value;
    setForm(prev => ({ ...prev, [e.target.name]: value }));
    if (error) setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    // Strip leading zero from local number (e.g. 0244... → 244...)
    const local = form.localNumber.replace(/^0+/, '');
    const whatsapp_number = `${country.code}${local}`;

    if (!/^\+[1-9]\d{7,14}$/.test(whatsapp_number)) {
      setError('Please enter a valid phone number for the selected country.');
      return;
    }

    setLoading(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const { data } = await apiClient.post('/api/auth/signup', {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        whatsapp_number,
        timezone,
      });
      sessionStorage.setItem('pendingUserId', data.userId);
      sessionStorage.setItem('pendingWhatsApp', whatsapp_number);
      sessionStorage.setItem('pendingFlow', 'signup');
      navigate('/verify');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = form.name.trim() && form.email.trim() && form.localNumber.trim();

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* Navbar */}
      <nav className="w-full border-b border-bg-overlay bg-bg-base">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-accent-primary font-bold text-lg tracking-tight">Nudge</Link>
          <Link to="/signin" className="text-sm font-medium text-accent-primary hover:text-accent-dark transition-colors duration-200">
            Sign in
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[400px]">

          {/* Back */}
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-nudge-muted hover:text-nudge-secondary transition-colors duration-200 mb-6">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
            Back
          </Link>

          {/* Header */}
          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="mb-6">
            <motion.h1 variants={staggerItem} className="text-2xl font-bold text-nudge-text mb-1">
              Create your account
            </motion.h1>
            <motion.p variants={staggerItem} className="text-sm text-nudge-secondary">
              We'll send a verification code to your WhatsApp.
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

              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-nudge-secondary mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoFocus
                  className="w-full bg-bg-surface border border-bg-overlay focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 rounded-xl px-4 py-2.5 text-nudge-text outline-none transition-all duration-200 text-sm"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-nudge-secondary mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-bg-surface border border-bg-overlay focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 rounded-xl px-4 py-2.5 text-nudge-text outline-none transition-all duration-200 text-sm"
                />
              </div>

              {/* WhatsApp — country picker + number input */}
              <div>
                <label className="block text-xs font-medium text-nudge-secondary mb-1.5">WhatsApp Number</label>
                <div className="flex">
                  <CountryPicker selected={country} onSelect={setCountry} />
                  <input
                    type="tel"
                    name="localNumber"
                    value={form.localNumber}
                    onChange={handleChange}
                    inputMode="numeric"
                    required
                    className="flex-1 min-w-0 bg-bg-surface border border-l-0 border-bg-overlay focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 rounded-r-xl px-4 py-2.5 text-nudge-text outline-none transition-all duration-200 text-sm"
                  />
                </div>
                <p className="text-xs text-nudge-muted mt-1.5">
                  Enter your number without the leading zero — e.g. 244123456
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !canSubmit}
                className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] shadow-sm shadow-accent-primary/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 mt-1"
              >
                {loading ? <><Spinner /><span>Sending code…</span></> : 'Create account'}
              </button>
            </form>

            <p className="text-center text-xs text-nudge-muted mt-5">
              Already have an account?{' '}
              <Link to="/signin" className="text-accent-primary hover:text-accent-dark font-medium transition-colors duration-200">
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
