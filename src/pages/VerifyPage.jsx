import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import apiClient from '../utils/axiosClient';
import { saveSession } from '../utils/auth';
import { staggerContainer, staggerItem } from '../animations/presets';

const OTP_LENGTH = 6;
const EXPIRY_SECONDS = 10 * 60; // 10 minutes
const MAX_RESEND = 3;

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

export default function VerifyPage() {
  const navigate = useNavigate();

  // Both signup and signin flows store their data here before navigating to /verify
  const userId = sessionStorage.getItem('pendingUserId');
  const whatsapp = sessionStorage.getItem('pendingWhatsApp') || '';
  const flow = sessionStorage.getItem('pendingFlow') || 'signup'; // 'signup' | 'signin'
  const backPath = flow === 'signin' ? '/signin' : '/signup';

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(EXPIRY_SECONDS);
  const [resendCount, setResendCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendSuccess, setResendSuccess] = useState(false);
  const inputRefs = useRef([]);

  // Guard: no pending session → redirect to start of the right flow
  useEffect(() => {
    if (!userId) navigate(backPath, { replace: true });
  }, [userId, navigate, backPath]);

  // Countdown timer
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function handleDigitChange(e, index) {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    if (error) setError('');
    if (val && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(e, index) {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  }

  const submitOtp = useCallback(async (digitValues) => {
    const otp = (digitValues || digits).join('');
    if (otp.length < OTP_LENGTH) { setError('Please enter all 6 digits.'); return; }

    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.post('/api/auth/verify-otp', { userId, otp });
      const payload = JSON.parse(atob(data.token.split('.')[1]));
      saveSession({ token: data.token, userId: payload.userId, email: payload.email });

      // Clean up session storage
      sessionStorage.removeItem('pendingUserId');
      sessionStorage.removeItem('pendingWhatsApp');
      sessionStorage.removeItem('pendingFlow');

      // Signup → onboarding to connect Gmail & set schedule
      // Signin → dashboard (already set up)
      navigate(flow === 'signin' ? '/dashboard' : '/onboarding');
    } catch (err) {
      setError(err.message || 'Incorrect code. Please try again.');
      setDigits(Array(OTP_LENGTH).fill(''));
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  }, [digits, userId, flow, navigate]);

  // Auto-submit when all 6 digits filled
  useEffect(() => {
    if (digits.every(d => d !== '') && !loading) {
      submitOtp(digits);
    }
  }, [digits]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleResend() {
    if (resendCount >= MAX_RESEND || resendLoading) return;
    setResendLoading(true);
    setResendSuccess(false);
    setError('');
    try {
      await apiClient.post('/api/auth/resend-otp', { userId });
      setResendCount(c => c + 1);
      setSecondsLeft(EXPIRY_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(''));
      setResendSuccess(true);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setResendLoading(false);
    }
  }

  const isExpired = secondsLeft <= 0;
  const canResend = isExpired && !resendLoading && resendCount < MAX_RESEND;

  // Mask the WhatsApp number for display: +233*****6789
  const maskedPhone = whatsapp.length > 6
    ? whatsapp.slice(0, 4) + '*'.repeat(whatsapp.length - 8) + whatsapp.slice(-4)
    : whatsapp;

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">

      {/* Navbar */}
      <nav className="w-full border-b border-bg-overlay bg-bg-base">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center">
          <Link to="/" className="text-accent-primary font-bold text-lg tracking-tight">
            Nudge
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[380px]">

          {/* Back */}
          <Link
            to={backPath}
            className="inline-flex items-center gap-1.5 text-sm text-nudge-muted hover:text-nudge-secondary transition-colors duration-200 mb-6"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </Link>

          {/* Header */}
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {/* Icon */}
            <motion.div variants={staggerItem} className="mb-6">
              <div className="w-14 h-14 rounded-2xl bg-accent-light flex items-center justify-center mb-5">
                <svg className="w-7 h-7 text-accent-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 8.25h3m-3 3h3m-3 3h3" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-nudge-text mb-1">Verify your WhatsApp</h1>
              <p className="text-sm text-nudge-secondary leading-relaxed">
                We sent a 6-digit code to{' '}
                <span className="font-semibold text-nudge-text">{maskedPhone || 'your WhatsApp'}</span>.
                <br />Enter it below to continue.
              </p>
            </motion.div>

            {/* OTP Card */}
            <motion.div
              variants={staggerItem}
              className="bg-bg-surface rounded-2xl border border-bg-overlay shadow-sm p-6"
            >
              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-5"
                >
                  {error}
                </motion.div>
              )}

              {/* Resend success */}
              {resendSuccess && !error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-accent-light border border-accent-primary/20 text-accent-dark text-sm rounded-xl px-4 py-3 mb-5"
                >
                  New code sent to your WhatsApp ✓
                </motion.div>
              )}

              {/* OTP inputs */}
              <div className="flex gap-2 justify-center mb-6" onPaste={handlePaste}>
                {digits.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => inputRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(e, i)}
                    onKeyDown={e => handleKeyDown(e, i)}
                    disabled={loading}
                    className={`w-11 h-14 text-center text-xl font-bold border-2 rounded-xl outline-none transition-all duration-200 bg-bg-surface text-nudge-text
                      ${digit ? 'border-accent-primary bg-accent-light/30' : 'border-bg-overlay'}
                      focus:border-accent-primary focus:bg-accent-light/20
                      disabled:opacity-50`}
                  />
                ))}
              </div>

              {/* Verify button */}
              <button
                onClick={() => submitOtp()}
                disabled={loading || digits.some(d => !d)}
                className="w-full bg-accent-primary hover:bg-accent-dark text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Spinner />
                    <span>Verifying…</span>
                  </>
                ) : (
                  'Verify WhatsApp'
                )}
              </button>

              {/* Timer + resend */}
              <div className="mt-5 text-center space-y-1">
                {!isExpired ? (
                  <p className="text-nudge-muted text-sm">
                    Code expires in{' '}
                    <span className={`font-semibold tabular-nums ${secondsLeft < 60 ? 'text-red-500' : 'text-nudge-text'}`}>
                      {formatTime(secondsLeft)}
                    </span>
                  </p>
                ) : (
                  <p className="text-red-500 text-sm font-medium">Code expired.</p>
                )}

                <button
                  onClick={handleResend}
                  disabled={!canResend}
                  className="text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed
                    text-accent-primary hover:text-accent-dark disabled:text-nudge-muted"
                >
                  {resendLoading
                    ? 'Sending…'
                    : resendCount >= MAX_RESEND
                    ? 'Maximum resends reached'
                    : isExpired
                    ? 'Resend code'
                    : 'Resend code (wait for timer)'}
                </button>

                {resendCount > 0 && resendCount < MAX_RESEND && (
                  <p className="text-nudge-muted text-xs">
                    {MAX_RESEND - resendCount} resend{MAX_RESEND - resendCount !== 1 ? 's' : ''} remaining
                  </p>
                )}
              </div>
            </motion.div>

            {/* Footer */}
            <motion.p variants={staggerItem} className="text-center text-nudge-muted text-xs mt-5">
              Wrong number?{' '}
              <Link
                to={backPath}
                className="text-accent-primary hover:text-accent-dark font-medium transition-colors duration-200"
              >
                Go back and re-enter it.
              </Link>
            </motion.p>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
