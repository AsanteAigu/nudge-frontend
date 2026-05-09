import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../utils/axiosClient';
import { getUser } from '../utils/auth';

// ─── Step slide variants ──────────────────────────────────────────────────────
const stepVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 32 : -32 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] } },
  exit:  (dir) => ({ opacity: 0, x: dir > 0 ? -32 : 32, transition: { duration: 0.2, ease: 'easeIn' } }),
};

// ─── Small shared components ──────────────────────────────────────────────────
function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
    </svg>
  );
}

function GreenCheck() {
  return (
    <svg className="w-4 h-4 text-accent-primary flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
    </svg>
  );
}

// ─── Progress indicator ───────────────────────────────────────────────────────
function ProgressBar({ step }) {
  const steps = ['Connect Gmail', 'Set Schedule', 'Confirm'];
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((label, i) => {
        const num = i + 1;
        const done = num < step;
        const active = num === step;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300
                ${done   ? 'bg-accent-primary text-white'
                : active ? 'bg-accent-primary text-white shadow-md shadow-accent-primary/30'
                :          'bg-bg-elevated text-nudge-muted border border-bg-overlay'}`}
              >
                {done
                  ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                  : num
                }
              </div>
              <span className={`text-xs font-medium hidden sm:block whitespace-nowrap
                ${active ? 'text-nudge-text' : 'text-nudge-muted'}`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`h-px w-10 mb-5 mx-1 transition-all duration-300
                ${num < step ? 'bg-accent-primary' : 'bg-bg-overlay'}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Step 1: Connect Gmail ────────────────────────────────────────────────────
function Step1({ onConnect, gmailConnected, gmailAddress, onNext, connectLoading }) {
  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col items-center text-center mb-7">
        {/* Gmail icon */}
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-5">
          <svg className="w-7 h-7 text-red-500" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-nudge-text mb-2">Connect Gmail</h2>
        <p className="text-nudge-secondary text-sm">
          Nudge needs read-only access to monitor your inbox.
        </p>
      </div>

      {/* Connected state */}
      {gmailConnected ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-accent-light border border-accent-primary/20 rounded-xl p-4 flex items-center gap-3 mb-6"
        >
          <div className="w-8 h-8 rounded-full bg-accent-primary flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
            </svg>
          </div>
          <div>
            <p className="text-accent-dark font-semibold text-sm">Gmail connected ✓</p>
            <p className="text-accent-dark/70 text-xs">{gmailAddress}</p>
          </div>
        </motion.div>
      ) : (
        // Trust lines
        <div className="space-y-3 mb-7">
          {[
            'Read-only access — we never send emails',
            'Emails never stored — only AI summaries saved',
            'Disconnect anytime from Google settings',
          ].map(item => (
            <div key={item} className="flex items-start gap-2.5">
              <GreenCheck />
              <span className="text-sm text-nudge-secondary">{item}</span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {!gmailConnected ? (
        <button
          onClick={onConnect}
          disabled={connectLoading}
          className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] shadow-sm shadow-accent-primary/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {connectLoading ? <><Spinner /><span>Connecting…</span></> : 'Connect Gmail'}
        </button>
      ) : (
        <button
          onClick={onNext}
          className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] shadow-sm shadow-accent-primary/20"
        >
          Continue to schedule →
        </button>
      )}
    </div>
  );
}

// ─── Step 2: Set Schedule ─────────────────────────────────────────────────────
function Step2({ reminderTimes, frequency, timeInput, setTimeInput, onAddTime, onRemoveTime, onPreset, onBack, onNext }) {
  const presets = [
    { key: 'daily',       label: 'Once a day',  sub: '8:00 AM' },
    { key: 'twice_daily', label: 'Twice a day', sub: '8 AM & 8 PM' },
    { key: 'custom',      label: 'Custom',       sub: 'Pick your times' },
  ];

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-nudge-text mb-1">When should we remind you?</h2>
        <p className="text-nudge-secondary text-sm">Choose how often Nudge sends you WhatsApp summaries.</p>
      </div>

      {/* Preset buttons */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {presets.map(p => (
          <button
            key={p.key}
            onClick={() => onPreset(p.key)}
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
            <div key={t} className="flex items-center gap-1.5 bg-accent-light text-accent-dark text-sm font-semibold px-3 py-1.5 rounded-full border border-accent-primary/20">
              {t}
              <button
                onClick={() => onRemoveTime(t)}
                className="text-accent-dark/50 hover:text-accent-dark transition-colors ml-0.5"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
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
            onClick={onAddTime}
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

      {/* Nav buttons */}
      <div className="flex gap-3 mt-2">
        <button
          onClick={onBack}
          className="flex-1 border border-bg-overlay hover:border-accent-primary/40 text-nudge-secondary hover:text-nudge-text bg-bg-base px-6 py-3 rounded-xl transition-all duration-200 font-medium text-sm"
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={reminderTimes.length === 0}
          className="flex-1 bg-accent-primary hover:bg-accent-dark text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}

// ─── Step 3: Confirm ──────────────────────────────────────────────────────────
function Step3({ user, gmailAddress, reminderTimes, frequency, loading, onBack, onActivate }) {
  const freqLabel = { daily: 'Once a day', twice_daily: 'Twice a day', custom: 'Custom' };

  const rows = [
    {
      icon: (
        <svg className="w-4 h-4 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-3 3h3"/>
        </svg>
      ),
      label: 'WhatsApp',
      value: 'Verified ✓',
    },
    {
      icon: (
        <svg className="w-4 h-4 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
        </svg>
      ),
      label: 'Gmail',
      value: gmailAddress || 'Connected ✓',
    },
    {
      icon: (
        <svg className="w-4 h-4 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      ),
      label: 'Schedule',
      value: `${freqLabel[frequency] || 'Custom'} — ${reminderTimes.join(', ')}`,
    },
  ];

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col items-center text-center mb-7">
        <div className="w-14 h-14 rounded-full bg-accent-light flex items-center justify-center mb-5">
          <svg className="w-7 h-7 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-nudge-text mb-1">
          You're all set{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
        </h2>
        <p className="text-nudge-secondary text-sm">Here's a summary of your Nudge setup.</p>
      </div>

      {/* Summary card */}
      <div className="bg-bg-base rounded-xl border border-bg-overlay divide-y divide-bg-overlay mb-6">
        {rows.map(row => (
          <div key={row.label} className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-accent-light flex items-center justify-center flex-shrink-0">
                {row.icon}
              </div>
              <span className="text-sm font-medium text-nudge-text">{row.label}</span>
            </div>
            <span className="text-sm font-semibold text-accent-dark text-right max-w-[180px] truncate">
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <p className="text-nudge-muted text-xs text-center mb-6 leading-relaxed">
        Nudge will monitor your inbox and send WhatsApp reminders at your scheduled times — even when you're offline.
      </p>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 border border-bg-overlay hover:border-accent-primary/40 text-nudge-secondary hover:text-nudge-text bg-bg-base px-6 py-3 rounded-xl transition-all duration-200 font-medium text-sm"
        >
          Back
        </button>
        <button
          onClick={onActivate}
          disabled={loading}
          className="flex-1 bg-accent-primary hover:bg-accent-dark text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 text-sm"
        >
          {loading ? <><Spinner /><span>Activating…</span></> : 'Activate Nudge'}
        </button>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = getUser();

  const [step, setStep]                       = useState(1);
  const [direction, setDirection]             = useState(1); // 1 = forward, -1 = back
  const [gmailConnected, setGmailConnected]   = useState(false);
  const [gmailAddress, setGmailAddress]       = useState('');
  const [connectedAccountId, setConnectedAccountId] = useState('');
  const [connectLoading, setConnectLoading]   = useState(false);
  const [reminderTimes, setReminderTimes]     = useState(['08:00']);
  const [timeInput, setTimeInput]             = useState('');
  const [frequency, setFrequency]             = useState('daily');
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState('');

  // Fetch connected account from the API
  async function fetchConnectedAccount() {
    try {
      const { data } = await apiClient.get('/api/auth/connected-account');
      if (data.account) {
        setGmailConnected(true);
        setGmailAddress(data.account.gmail_address);
        setConnectedAccountId(data.account.id);
        return data.account.id;
      }
    } catch { /* non-fatal */ }
    return null;
  }

  // Handle OAuth return
  useEffect(() => {
    if (searchParams.get('gmail_connected') === 'true') {
      fetchConnectedAccount();
      goTo(2);
      window.history.replaceState({}, '', '/onboarding');
    }
    if (searchParams.get('gmail_error')) {
      setError('Failed to connect Gmail. Please try again.');
      window.history.replaceState({}, '', '/onboarding');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  function goTo(newStep) {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
    setError('');
  }

  async function handleConnectGmail() {
    setConnectLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get('/api/auth/gmail');
      window.location.href = data.authUrl;
    } catch {
      setError('Could not connect to Gmail. Please try again.');
      setConnectLoading(false);
    }
  }

  function addTime() {
    if (!timeInput || reminderTimes.includes(timeInput) || reminderTimes.length >= 3) return;
    setReminderTimes(prev => [...prev, timeInput].sort());
    setTimeInput('');
  }

  function removeTime(t) {
    setReminderTimes(prev => prev.filter(x => x !== t));
  }

  function handlePreset(preset) {
    setFrequency(preset);
    if (preset === 'daily')       setReminderTimes(['08:00']);
    if (preset === 'twice_daily') setReminderTimes(['08:00', '20:00']);
    if (preset === 'custom')      setReminderTimes([]);
  }

  async function handleActivate() {
    if (reminderTimes.length === 0) { setError('Please add at least one reminder time.'); return; }

    let accountId = connectedAccountId;
    if (!accountId) accountId = await fetchConnectedAccount();
    if (!accountId) { setError('No Gmail account connected. Please go back to step 1.'); return; }

    setLoading(true);
    setError('');
    try {
      await apiClient.post('/api/settings', {
        reminder_times: reminderTimes,
        frequency,
        connected_account_id: accountId,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* Navbar */}
      <nav className="w-full border-b border-bg-overlay bg-bg-base">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center">
          <Link to="/" className="text-accent-primary font-bold text-lg tracking-tight">Nudge</Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px]">

          {/* Progress */}
          <ProgressBar step={step} />

          {/* Error banner (above card) */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-4"
            >
              {error}
            </motion.div>
          )}

          {/* Step card */}
          <div className="bg-bg-surface rounded-2xl border border-bg-overlay shadow-sm overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {step === 1 && (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Step1
                    onConnect={handleConnectGmail}
                    gmailConnected={gmailConnected}
                    gmailAddress={gmailAddress}
                    onNext={() => goTo(2)}
                    connectLoading={connectLoading}
                  />
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Step2
                    reminderTimes={reminderTimes}
                    frequency={frequency}
                    timeInput={timeInput}
                    setTimeInput={setTimeInput}
                    onAddTime={addTime}
                    onRemoveTime={removeTime}
                    onPreset={handlePreset}
                    onBack={() => goTo(1)}
                    onNext={() => goTo(3)}
                  />
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <Step3
                    user={user}
                    gmailAddress={gmailAddress}
                    reminderTimes={reminderTimes}
                    frequency={frequency}
                    loading={loading}
                    onBack={() => goTo(2)}
                    onActivate={handleActivate}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </main>
    </div>
  );
}
