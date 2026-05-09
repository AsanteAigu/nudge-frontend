import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../utils/axiosClient';

function Spinner({ className = 'w-4 h-4' }) {
  return (
    <svg className={`animate-spin ${className}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

async function fetchSettings() {
  const { data } = await apiClient.get('/api/settings');
  return data.settings;
}

const PRESETS = [
  { key: 'daily',       label: 'Once a day',  sub: '8:00 AM' },
  { key: 'twice_daily', label: 'Twice a day', sub: '8 AM & 8 PM' },
  { key: 'custom',      label: 'Custom',      sub: 'Pick your times' },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const { data: current, isLoading: settingsLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });

  const [frequency, setFrequency]           = useState('daily');
  const [reminderTimes, setReminderTimes]   = useState(['08:00']);
  const [timeInput, setTimeInput]           = useState('');
  const [saving, setSaving]                 = useState(false);
  const [error, setError]                   = useState('');
  const [saved, setSaved]                   = useState(false);
  const [reconnecting, setReconnecting]     = useState(false);
  const [reconnectSuccess, setReconnectSuccess] = useState(false);

  // Pre-fill with existing settings once loaded
  useEffect(() => {
    if (current) {
      setFrequency(current.frequency || 'daily');
      setReminderTimes(current.reminder_times || ['08:00']);
    }
  }, [current]);

  // Handle return from Google OAuth (reconnect flow)
  useEffect(() => {
    if (searchParams.get('gmail_reconnected') === 'true') {
      setReconnectSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      window.history.replaceState({}, '', '/settings');
    }
    if (searchParams.get('gmail_error')) {
      setError('Failed to reconnect Gmail. Please try again.');
      window.history.replaceState({}, '', '/settings');
    }
  }, [searchParams, queryClient]);

  function handlePreset(preset) {
    setFrequency(preset);
    if (preset === 'daily')       setReminderTimes(['08:00']);
    if (preset === 'twice_daily') setReminderTimes(['08:00', '20:00']);
    if (preset === 'custom')      setReminderTimes([]);
    setError('');
  }

  function addTime() {
    if (!timeInput || reminderTimes.includes(timeInput) || reminderTimes.length >= 3) return;
    setReminderTimes(prev => [...prev, timeInput].sort());
    setTimeInput('');
  }

  function removeTime(t) {
    setReminderTimes(prev => prev.filter(x => x !== t));
  }

  async function handleReconnectGmail() {
    setReconnecting(true);
    setError('');
    try {
      // Pass ?from=settings so the OAuth callback redirects back here
      const { data } = await apiClient.get('/api/auth/gmail?from=settings');
      window.location.href = data.authUrl;
    } catch {
      setError('Could not connect to Gmail. Please try again.');
      setReconnecting(false);
    }
  }

  async function handleSave() {
    if (reminderTimes.length === 0) {
      setError('Please add at least one reminder time.');
      return;
    }
    if (!current?.connected_account_id) {
      setError('No connected Gmail account found. Reconnect Gmail first.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await apiClient.post('/api/settings', {
        reminder_times: reminderTimes,
        frequency,
        connected_account_id: current.connected_account_id,
      });
      setSaved(true);
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setError(err.message || 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* Navbar */}
      <nav className="w-full bg-bg-surface border-b border-bg-overlay sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-accent-primary font-bold text-lg tracking-tight">Nudge</span>
          <Link
            to="/dashboard"
            className="text-sm font-medium text-nudge-muted hover:text-nudge-secondary transition-colors duration-200"
          >
            Cancel
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px] space-y-4">

          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-nudge-text mb-1">Settings</h1>
            <p className="text-sm text-nudge-secondary">
              Manage your Gmail connection and reminder schedule.
            </p>
          </div>

          {/* Alerts */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3"
              >
                {error}
              </motion.div>
            )}
            {reconnectSuccess && !error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-accent-light border border-accent-primary/20 text-accent-dark text-sm rounded-xl px-4 py-3"
              >
                Gmail reconnected successfully. Your reminders will now work correctly.
              </motion.div>
            )}
          </AnimatePresence>

          {settingsLoading ? (
            <div className="flex justify-center py-16">
              <Spinner className="w-6 h-6 text-nudge-muted" />
            </div>
          ) : (
            <>
              {/* ── Gmail section ─────────────────────────────────────────── */}
              <div className="bg-bg-surface rounded-2xl border border-bg-overlay shadow-sm p-5">
                <h2 className="text-sm font-semibold text-nudge-text mb-3">Connected Gmail</h2>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Gmail icon */}
                    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-red-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-nudge-text truncate">
                        {current?.gmail_address || 'Not connected'}
                      </p>
                      <p className="text-xs text-nudge-muted">
                        {current?.gmail_address ? 'Read-only access' : 'Connect Gmail to enable reminders'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleReconnectGmail}
                    disabled={reconnecting}
                    className="flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold text-accent-primary hover:text-accent-dark border border-accent-primary/30 hover:border-accent-primary bg-accent-light px-3 py-1.5 rounded-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {reconnecting ? <><Spinner className="w-3 h-3" /> Connecting…</> : 'Reconnect'}
                  </button>
                </div>
              </div>

              {/* ── Schedule section ──────────────────────────────────────── */}
              <div className="bg-bg-surface rounded-2xl border border-bg-overlay shadow-sm p-5">
                <h2 className="text-sm font-semibold text-nudge-text mb-4">Reminder schedule</h2>

                {/* Preset tiles */}
                <div className="grid grid-cols-3 gap-2 mb-5">
                  {PRESETS.map(p => (
                    <button
                      key={p.key}
                      onClick={() => handlePreset(p.key)}
                      className={`p-3 rounded-xl border text-left transition-all duration-200
                        ${frequency === p.key
                          ? 'border-accent-primary bg-accent-light'
                          : 'border-bg-overlay bg-bg-base hover:border-accent-primary/40'}`}
                    >
                      <p className={`text-xs font-semibold leading-tight
                        ${frequency === p.key ? 'text-accent-dark' : 'text-nudge-text'}`}>
                        {p.label}
                      </p>
                      <p className={`text-xs mt-0.5
                        ${frequency === p.key ? 'text-accent-dark/70' : 'text-nudge-muted'}`}>
                        {p.sub}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Time chips */}
                {reminderTimes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {reminderTimes.map(t => (
                      <div
                        key={t}
                        className="flex items-center gap-1.5 bg-accent-light text-accent-dark text-sm font-semibold px-3 py-1.5 rounded-full border border-accent-primary/20"
                      >
                        {t}
                        <button
                          onClick={() => removeTime(t)}
                          className="text-accent-dark/50 hover:text-accent-dark transition-colors ml-0.5"
                        >
                          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Custom time picker */}
                {frequency === 'custom' && reminderTimes.length < 3 && (
                  <div className="flex gap-2 mb-4">
                    <input
                      type="time"
                      value={timeInput}
                      onChange={e => setTimeInput(e.target.value)}
                      className="flex-1 bg-bg-base border border-bg-overlay focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 rounded-xl px-4 py-2.5 text-nudge-text outline-none transition-all duration-200 text-sm"
                    />
                    <button
                      onClick={addTime}
                      disabled={!timeInput || reminderTimes.includes(timeInput)}
                      className="bg-accent-primary hover:bg-accent-dark text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                    >
                      Add
                    </button>
                  </div>
                )}

                {frequency === 'custom' && reminderTimes.length === 0 && (
                  <p className="text-nudge-muted text-sm mb-4">Add at least one reminder time above.</p>
                )}

                {/* Save */}
                <button
                  onClick={handleSave}
                  disabled={saving || saved || reminderTimes.length === 0}
                  className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {saved ? (
                    <>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Saved!
                    </>
                  ) : saving ? (
                    <><Spinner /> Saving…</>
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </>
          )}

        </div>
      </main>
    </div>
  );
}
