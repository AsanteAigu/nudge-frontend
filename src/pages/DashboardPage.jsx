import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../utils/axiosClient';
import { staggerContainer } from '../animations/presets';
import StatCard from '../components/StatCard';
import LogCard from '../components/LogCard';
import SettingsDropdown from '../components/SettingsDropdown';

// ─── API ──────────────────────────────────────────────────────────────────────
async function fetchDashboard() {
  const { data } = await apiClient.get('/api/dashboard');
  return data;
}
async function fetchSettings() {
  const { data } = await apiClient.get('/api/settings');
  return data.settings;
}
async function togglePower() {
  const { data } = await apiClient.patch('/api/settings/toggle');
  return data;
}
async function triggerNow() {
  const { data } = await apiClient.post('/api/settings/trigger-now');
  return data;
}

// ─── Icons ────────────────────────────────────────────────────────────────────
function PowerIcon({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.636 5.636a9 9 0 1012.728 0M12 3v9" />
    </svg>
  );
}

function Spinner({ className = 'w-5 h-5' }) {
  return (
    <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, type, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg text-sm font-medium whitespace-nowrap
        ${type === 'success' ? 'bg-nudge-text text-white' : 'bg-red-600 text-white'}`}
    >
      {type === 'success' ? (
        <svg className="w-4 h-4 text-accent-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      ) : (
        <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      )}
      <span>{message}</span>
      <button onClick={onDismiss} className="ml-1 opacity-60 hover:opacity-100 transition-opacity">
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
    </motion.div>
  );
}

// ─── Power button ─────────────────────────────────────────────────────────────
function PowerButton({ isActive, toggling, onToggle }) {
  return (
    <motion.button
      onClick={onToggle}
      disabled={toggling}
      whileTap={toggling ? {} : { scale: 0.92 }}
      aria-label={isActive ? 'Deactivate Nudge' : 'Activate Nudge'}
      className={`w-32 h-32 rounded-full flex items-center justify-center focus:outline-none disabled:cursor-not-allowed transition-all duration-500
        ${isActive
          ? 'bg-accent-primary shadow-lg shadow-accent-primary/40 animate-pulse-green hover:scale-105'
          : 'bg-bg-elevated border-2 border-bg-overlay hover:border-accent-primary/40 hover:scale-105'
        }`}
    >
      {toggling ? (
        <Spinner className={`w-10 h-10 ${isActive ? 'text-white/60' : 'text-nudge-muted'}`} />
      ) : (
        <PowerIcon className={`w-12 h-12 transition-colors duration-500 ${isActive ? 'text-white' : 'text-nudge-muted'}`} />
      )}
    </motion.button>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ isActive }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-bg-surface rounded-2xl border border-bg-overlay p-10 text-center"
    >
      <div className="w-12 h-12 rounded-2xl bg-bg-elevated flex items-center justify-center mx-auto mb-4">
        <PowerIcon className="w-6 h-6 text-nudge-muted" />
      </div>
      <p className="text-nudge-text font-semibold mb-2">No reminders sent yet.</p>
      <p className="text-nudge-muted text-sm leading-relaxed max-w-xs mx-auto">
        {isActive
          ? 'Nudge is watching your inbox. Your first summary will arrive at your next scheduled time.'
          : 'Hit the power button above to start monitoring your inbox.'
        }
      </p>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState(null);
  const [triggering, setTriggering] = useState(false);

  function showToast(message, type = 'success') {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }

  const { data: dashboard, isLoading: dashLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    refetchInterval: 30_000,
  });

  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    refetchInterval: 30_000,
  });

  const { mutate: toggle, isPending: toggling } = useMutation({
    mutationFn: togglePower,
    onSuccess: (data) => {
      queryClient.setQueryData(['settings'], old => ({ ...old, active_status: data.active_status }));
    },
    onError: (err) => showToast(err.message || 'Could not toggle. Please try again.', 'error'),
  });

  const handleToggle = useCallback(() => {
    if (toggling) return;
    toggle();
  }, [toggle, toggling]);

  async function handleTriggerNow() {
    if (triggering) return;
    setTriggering(true);
    try {
      await triggerNow();
      showToast('Test reminder sent to your WhatsApp!');
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    } catch (err) {
      showToast(err.message || 'Failed to send test reminder.', 'error');
    } finally {
      setTriggering(false);
    }
  }

  const isActive = settings?.active_status ?? false;
  const gmailAddress = settings?.gmail_address || '';

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className="w-full bg-bg-surface border-b border-bg-overlay sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-accent-primary font-bold text-lg tracking-tight">Nudge</span>
          <SettingsDropdown gmailAddress={gmailAddress} />
        </div>
      </nav>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-10 space-y-10">

        {/* ── Power button ─────────────────────────────────────────────────── */}
        <section className="flex flex-col items-center gap-5 pt-2">
          <PowerButton
            isActive={isActive}
            toggling={toggling || settingsLoading}
            onToggle={handleToggle}
          />

          <AnimatePresence mode="wait">
            <motion.p
              key={String(isActive)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className={`text-sm font-medium ${isActive ? 'text-accent-primary' : 'text-nudge-muted'}`}
            >
              {settingsLoading
                ? 'Loading…'
                : isActive
                  ? 'Nudge is active — watching your inbox'
                  : 'Nudge is paused — tap to reactivate'
              }
            </motion.p>
          </AnimatePresence>
        </section>

        {/* ── Stat cards ────────────────────────────────────────────────────── */}
        <section>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <StatCard label="Emails Summarized"  value={dashboard?.totalEmailsSummarized} loading={dashLoading} />
            <StatCard label="Reminders Sent"     value={dashboard?.totalRemindersSent}    loading={dashLoading} />
            <StatCard label="Urgent Emails Caught" value={dashboard?.urgentEmailsCaught}  loading={dashLoading} />
          </motion.div>
        </section>

        {/* ── Recent reminders ──────────────────────────────────────────────── */}
        <section>
          <h2 className="text-lg font-semibold text-nudge-text mb-4">Recent Reminders</h2>
          {dashLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-bg-elevated rounded-2xl h-20 animate-pulse" />
              ))}
            </div>
          ) : dashboard?.recentLogs?.length > 0 ? (
            <motion.div
              className="space-y-3"
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              {dashboard.recentLogs.map(log => (
                <LogCard key={log.id} log={log} />
              ))}
            </motion.div>
          ) : (
            <EmptyState isActive={isActive} />
          )}
        </section>

        {/* ── Hidden test trigger ───────────────────────────────────────────── */}
        <div className="flex justify-center pb-2">
          <button
            onClick={handleTriggerNow}
            disabled={triggering}
            className="flex items-center gap-1.5 text-xs text-nudge-muted hover:text-nudge-secondary transition-colors duration-200 disabled:cursor-not-allowed"
          >
            {triggering ? <><Spinner className="w-3 h-3" /> Sending…</> : 'Send test reminder'}
          </button>
        </div>

      </main>

      {/* ── Toast ──────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <Toast
            key="toast"
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
