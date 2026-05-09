import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../animations/presets';

function Check() {
  return (
    <svg className="w-4 h-4 text-accent-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
  );
}

// ── WhatsApp preview card — shows what Nudge actually delivers ────────────────
function WhatsAppPreview() {
  return (
    <div className="relative">
      {/* Phone shell */}
      <div className="bg-[#ECE5DD] rounded-2xl p-4 shadow-xl w-full max-w-[260px] mx-auto">
        {/* Chat header */}
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-black/10">
          <div className="w-8 h-8 rounded-full bg-accent-primary flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">N</span>
          </div>
          <div>
            <p className="text-xs font-semibold text-nudge-text">Nudge</p>
            <p className="text-[10px] text-nudge-muted">AI Email Assistant</p>
          </div>
        </div>

        {/* Message bubble */}
        <div className="bg-white rounded-xl rounded-tl-none p-3 shadow-sm">
          <p className="text-[10px] font-bold text-nudge-text mb-2">📬 Nudge Summary — Friday, 9:00 AM</p>
          <p className="text-[10px] text-nudge-secondary mb-2">Hi Kwame! Here's your inbox:</p>

          <div className="space-y-1.5">
            <div className="bg-red-50 rounded-lg p-1.5">
              <p className="text-[9px] font-bold text-red-600">🔴 URGENT</p>
              <p className="text-[9px] text-nudge-text font-medium">Prof. Mensah: Assignment due TODAY</p>
              <p className="text-[9px] text-accent-primary">👉 Open email →</p>
            </div>
            <div className="bg-amber-50 rounded-lg p-1.5">
              <p className="text-[9px] font-bold text-amber-600">🟡 IMPORTANT (2)</p>
              <p className="text-[9px] text-nudge-secondary">Registration deadline this week</p>
            </div>
            <div className="bg-green-50 rounded-lg p-1.5">
              <p className="text-[9px] text-nudge-muted">🟢 LOW — 8 newsletters</p>
            </div>
          </div>

          <p className="text-[8px] text-nudge-muted mt-2 text-right">9:00 AM ✓✓</p>
        </div>
      </div>

      {/* Floating importance badge */}
      <div className="absolute -top-3 -right-3 bg-white rounded-xl shadow-lg border border-bg-overlay px-2.5 py-1.5">
        <p className="text-[10px] font-semibold text-nudge-text">AI-ranked</p>
        <p className="text-[10px] text-accent-primary font-bold">by importance</p>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className="w-full border-b border-bg-overlay bg-bg-base">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <span className="text-accent-primary font-bold text-lg tracking-tight">Nudge</span>

          {/* Nav right */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/signin')}
              className="text-sm font-medium text-accent-primary hover:text-accent-dark transition-colors duration-200"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="text-sm font-semibold bg-accent-primary hover:bg-accent-dark text-white px-4 py-2 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-accent-primary/20"
            >
              Get started
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero section ───────────────────────────────────────────────────── */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        {/* Outer card — the large centered card like Cal.com */}
        <div className="w-full max-w-4xl bg-bg-surface rounded-3xl border border-bg-overlay shadow-sm overflow-hidden">
          <div className="flex flex-col md:flex-row items-center gap-8 p-8 md:p-12">

            {/* ── Left: hero copy ──────────────────────────────────────────── */}
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="flex-1 min-w-0"
            >
              {/* Pill badge */}
              <motion.div variants={staggerItem} className="mb-5">
                <span className="inline-flex items-center gap-1.5 bg-accent-light text-accent-dark text-xs font-semibold px-3 py-1.5 rounded-full border border-accent-primary/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-primary inline-block" />
                  AI-Powered Email Reminders
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={staggerItem}
                className="text-4xl md:text-[2.75rem] font-bold text-nudge-text leading-[1.15] mb-4"
              >
                Never miss an important email again.
              </motion.h1>

              {/* Subtext */}
              <motion.p
                variants={staggerItem}
                className="text-nudge-secondary text-base leading-relaxed mb-6 max-w-md"
              >
                AI monitors your Gmail and sends WhatsApp summaries — ranked by importance — with direct links to every email.
              </motion.p>

              {/* Trust checkmarks */}
              <motion.div variants={staggerItem} className="flex flex-col gap-2 mb-8">
                {['Read-only Gmail access — we never send emails', 'No emails stored — only AI summaries', 'Works 24/7, even when you\'re offline'].map(item => (
                  <div key={item} className="flex items-center gap-2">
                    <Check />
                    <span className="text-sm text-nudge-secondary">{item}</span>
                  </div>
                ))}
              </motion.div>

              {/* CTAs */}
              <motion.div variants={staggerItem} className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-accent-primary hover:bg-accent-dark text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] shadow-sm shadow-accent-primary/20 text-sm"
                >
                  Get started — it's free
                </button>
                <button
                  onClick={() => navigate('/signin')}
                  className="border border-bg-overlay hover:border-accent-primary/40 text-nudge-secondary hover:text-nudge-text bg-bg-base px-6 py-3 rounded-xl transition-all duration-200 text-sm font-medium flex items-center justify-center gap-1"
                >
                  Sign in
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </motion.div>

              <motion.p variants={staggerItem} className="text-xs text-nudge-muted mt-3">
                No credit card required
              </motion.p>
            </motion.div>

            {/* ── Right: product preview ───────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, x: 24, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: 0.25 }}
              className="flex-shrink-0 w-full md:w-auto flex justify-center"
            >
              <WhatsAppPreview />
            </motion.div>

          </div>

          {/* ── Bottom trust bar ─────────────────────────────────────────────── */}
          <div className="border-t border-bg-overlay px-8 md:px-12 py-4 flex items-center gap-3">
            <p className="text-xs text-nudge-muted">Trusted by students at</p>
            <div className="flex items-center gap-4 flex-wrap">
              {['KNUST', 'UG', 'Ashesi', 'UCC', 'UDS'].map(school => (
                <span key={school} className="text-xs font-semibold text-nudge-muted/70 tracking-wide">{school}</span>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
