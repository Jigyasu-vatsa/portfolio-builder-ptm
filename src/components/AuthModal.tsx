import React, { useState, useEffect } from 'react';
import { UserAccount, SubscriptionTier } from '../types';
import {
  calculatePasswordStrength,
  checkUsernameAvailability,
  checkEmailAvailability,
  generateCaptchaChallenge,
  verifyCaptchaInput,
  CaptchaChallenge,
} from '../utils/authValidation';
import {
  getAllRegisteredUsers,
  registerNewUser,
  authenticateUser,
  setActiveUserSession,
} from '../utils/storage';
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  KeyRound,
  Check,
  Eye,
  EyeOff,
  LogOut,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  onUpdateUser: (user: UserAccount) => void;
  onLogout?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onLogout,
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}) => {
  const [mode, setMode] = useState<'signin' | 'register' | 'profile'>('signin');

  // Registration states
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regTier, setRegTier] = useState<SubscriptionTier>('free');

  // Sign in states
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);

  // Captcha
  const [captcha, setCaptcha] = useState<CaptchaChallenge>(generateCaptchaChallenge);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState(false);

  // Mandatory Policy Agreement
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);
  const [agreementError, setAgreementError] = useState(false);

  // Status & Validation states
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load registered users list for real-time check
  const [existingUsers, setExistingUsers] = useState<UserAccount[]>(getAllRegisteredUsers);

  useEffect(() => {
    if (isOpen) {
      setExistingUsers(getAllRegisteredUsers());
      setCaptcha(generateCaptchaChallenge());
      setCaptchaInput('');
      setCaptchaError(false);
      setAgreementError(false);
      setStatusMessage(null);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  // Real-time username check
  const usernameCheck = regUsername
    ? checkUsernameAvailability(
        regUsername,
        existingUsers.map((u) => u.username)
      )
    : null;

  // Real-time email check
  const emailCheck = regEmail
    ? checkEmailAvailability(
        regEmail,
        existingUsers.map((u) => u.email)
      )
    : null;

  // Real-time password strength calculation
  const pwdStrength = calculatePasswordStrength(regPassword);
  const passwordsMatch = regPassword && regConfirmPassword ? regPassword === regConfirmPassword : null;

  const handleRefreshCaptcha = () => {
    setCaptcha(generateCaptchaChallenge());
    setCaptchaInput('');
    setCaptchaError(false);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 0. Verify mandatory policy agreement
    if (!agreedToPolicies) {
      setAgreementError(true);
      setStatusMessage({ type: 'error', text: 'You must read and accept the Privacy Policy and Terms of Service to continue.' });
      return;
    }
    setAgreementError(false);

    // 1. Verify captcha
    if (!verifyCaptchaInput(captchaInput, captcha.expectedAnswer)) {
      setCaptchaError(true);
      setStatusMessage({ type: 'error', text: 'Invalid Captcha response. Please re-enter the security verification.' });
      return;
    }

    // 2. Verify unique username
    if (usernameCheck && !usernameCheck.available) {
      setStatusMessage({ type: 'error', text: usernameCheck.message });
      return;
    }

    // 3. Verify email
    if (emailCheck && !emailCheck.available) {
      setStatusMessage({ type: 'error', text: emailCheck.message });
      return;
    }

    // 4. Verify password match
    if (regPassword !== regConfirmPassword) {
      setStatusMessage({ type: 'error', text: 'Passwords do not match. Please ensure both fields match.' });
      return;
    }

    // 5. Register in client database
    const res = registerNewUser({
      username: regUsername,
      email: regEmail,
      tier: regTier,
    });

    if (res.success && res.user) {
      onUpdateUser(res.user);
      setStatusMessage({
        type: 'success',
        text: `Registration successful! Welcome to JIGSY INDIA, ${res.user.username}.`,
      });
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Registration failed.' });
    }
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 0. Verify mandatory policy agreement
    if (!agreedToPolicies) {
      setAgreementError(true);
      setStatusMessage({ type: 'error', text: 'You must read and accept the Privacy Policy and Terms of Service to continue.' });
      return;
    }
    setAgreementError(false);

    // 1. Verify captcha
    if (!verifyCaptchaInput(captchaInput, captcha.expectedAnswer)) {
      setCaptchaError(true);
      setStatusMessage({ type: 'error', text: 'Invalid security Captcha. Please enter the correct code.' });
      return;
    }

    // 2. Authenticate
    const res = authenticateUser(loginIdentifier);
    if (res.success && res.user) {
      onUpdateUser(res.user);
      setStatusMessage({
        type: 'success',
        text: `Sign in successful! Logged in as ${res.user.username} (${res.user.tier.toUpperCase()}).`,
      });
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      setStatusMessage({ type: 'error', text: res.error || 'Invalid credentials.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-200 animate-scaleUp">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono font-bold text-amber-400 block tracking-wider">
                REAL-TIME AUTHENTICATION &bull; JIGSY INDIA
              </span>
              <h3 className="text-xl font-serif font-bold text-white">
                {mode === 'signin'
                  ? 'Sign In to Your Account'
                  : mode === 'register'
                  ? 'Register Free Student Account'
                  : 'Account Overview'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              mode === 'signin' ? 'bg-slate-800 text-amber-400 font-bold shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              mode === 'register' ? 'bg-slate-800 text-cyan-400 font-bold shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register (Real-Time ID &amp; Strength)
          </button>
          <button
            type="button"
            onClick={() => setMode('profile')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              mode === 'profile' ? 'bg-slate-800 text-purple-400 font-bold shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Active Session
          </button>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <div
            className={`mb-4 p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* 1. SIGN IN FORM WITH CAPTCHA */}
        {mode === 'signin' && (
          <form onSubmit={handleSignInSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Username or Registered Email</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. student_developer or student@example.edu"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your account password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Visual Security Captcha */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-bold">Security Verification (Captcha)</span>
                <button
                  type="button"
                  onClick={handleRefreshCaptcha}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px]"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>New Code</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2 bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-700 rounded-xl font-mono text-base font-extrabold text-amber-300 tracking-widest select-none shadow-inner">
                  {captcha.codeDisplay}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    required
                    placeholder="Enter answer / code"
                    value={captchaInput}
                    onChange={(e) => {
                      setCaptchaInput(e.target.value);
                      setCaptchaError(false);
                    }}
                    className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-white focus:outline-none ${
                      captchaError ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-400'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Mandatory Policy Agreement Checkbox */}
            <div
              className={`p-3 rounded-xl border transition-all ${
                agreementError
                  ? 'bg-rose-950/40 border-rose-500 ring-1 ring-rose-500/40'
                  : 'bg-slate-950 border-slate-800'
              }`}
            >
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={agreedToPolicies}
                  onChange={(e) => {
                    setAgreedToPolicies(e.target.checked);
                    if (e.target.checked) setAgreementError(false);
                  }}
                  className="mt-0.5 w-4 h-4 rounded text-amber-500 border-slate-700 bg-slate-900 focus:ring-amber-400 shrink-0 cursor-pointer"
                />
                <span className="text-[11px] text-slate-300 leading-relaxed">
                  I have read, understood, and agree to the{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPrivacyPolicy?.();
                    }}
                    className="text-cyan-400 hover:text-cyan-300 underline font-semibold cursor-pointer"
                  >
                    Privacy Policy (DPDP Act 2023)
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTermsOfService?.();
                    }}
                    className="text-cyan-400 hover:text-cyan-300 underline font-semibold cursor-pointer"
                  >
                    Terms of Service
                  </button>
                  . I understand and accept all privacy policy and TnC. <span className="text-rose-400">*</span>
                </span>
              </label>
              {agreementError && (
                <p className="text-rose-400 text-[10px] font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Please check the box to accept the Privacy Policy &amp; TnC to continue.</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-lg shadow-amber-400/20 cursor-pointer"
            >
              Sign In to Jigs Portfolio
            </button>
          </form>
        )}

        {/* 2. REGISTRATION FORM WITH REAL-TIME UNIQUE ID & PASSWORD STRENGTH MATCH */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs">
            {/* Real-time Unique ID / Username */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">Unique Username / Student ID</label>
                {usernameCheck && (
                  <span
                    className={`text-[11px] font-semibold flex items-center gap-1 ${
                      usernameCheck.available ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {usernameCheck.available ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <AlertCircle className="w-3 h-3" />
                    )}
                    <span>{usernameCheck.message}</span>
                  </span>
                )}
              </div>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Choose unique username (e.g. rahul_cs2026)"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-xl text-white focus:outline-none ${
                    usernameCheck
                      ? usernameCheck.available
                        ? 'border-emerald-500/60'
                        : 'border-rose-500/60'
                      : 'border-slate-800 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>

            {/* Email with real-time uniqueness match */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">Student / Institutional Email</label>
                {emailCheck && (
                  <span
                    className={`text-[11px] font-semibold ${
                      emailCheck.available ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {emailCheck.message}
                  </span>
                )}
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@university.edu or gmail.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className={`w-full pl-9 pr-3 py-2.5 bg-slate-950 border rounded-xl text-white focus:outline-none ${
                    emailCheck
                      ? emailCheck.available
                        ? 'border-emerald-500/60'
                        : 'border-rose-500/60'
                      : 'border-slate-800 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>

            {/* Real-Time Password Strength Meter */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">Password</label>
                {regPassword && (
                  <span className={`text-[11px] font-bold ${pwdStrength.color}`}>
                    Strength: {pwdStrength.label} ({pwdStrength.score}%)
                  </span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Create a strong password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Progress Bar */}
              {regPassword && (
                <div className="mt-2 space-y-1.5">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${pwdStrength.color}`}
                      style={{ width: `${pwdStrength.score}%` }}
                    ></div>
                  </div>

                  {/* Checklist criteria */}
                  <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 pt-1">
                    <span className={pwdStrength.hasLength ? 'text-emerald-400' : 'text-slate-500'}>
                      {pwdStrength.hasLength ? '✔' : '○'} 8+ characters
                    </span>
                    <span className={pwdStrength.hasUpper ? 'text-emerald-400' : 'text-slate-500'}>
                      {pwdStrength.hasUpper ? '✔' : '○'} Uppercase [A-Z]
                    </span>
                    <span className={pwdStrength.hasLower ? 'text-emerald-400' : 'text-slate-500'}>
                      {pwdStrength.hasLower ? '✔' : '○'} Lowercase [a-z]
                    </span>
                    <span className={pwdStrength.hasNumber ? 'text-emerald-400' : 'text-slate-500'}>
                      {pwdStrength.hasNumber ? '✔' : '○'} Numbers [0-9]
                    </span>
                    <span className={pwdStrength.hasSpecial ? 'text-emerald-400' : 'text-slate-500'}>
                      {pwdStrength.hasSpecial ? '✔' : '○'} Special characters (!@#$)
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Real-time Confirm Password Match */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-semibold">Confirm Password</label>
                {regConfirmPassword && (
                  <span
                    className={`text-[11px] font-semibold flex items-center gap-1 ${
                      passwordsMatch ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Passwords match</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3" />
                        <span>Passwords do not match</span>
                      </>
                    )}
                  </span>
                )}
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Re-type your password"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className={`w-full px-3 py-2.5 bg-slate-950 border rounded-xl text-white focus:outline-none ${
                  regConfirmPassword
                    ? passwordsMatch
                      ? 'border-emerald-500/60'
                      : 'border-rose-500/60'
                    : 'border-slate-800 focus:border-cyan-400'
                }`}
              />
            </div>

            {/* Starting Plan Selection */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Starting Subscription Plan</label>
              <select
                value={regTier}
                onChange={(e) => setRegTier(e.target.value as SubscriptionTier)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none"
              >
                <option value="free">Free Student Tier (₹0 - 3 Normal Templates, No Post-Save Edits)</option>
                <option value="premium">Premium Plan (₹25/mo - 6 Templates, 2 Edits)</option>
                <option value="elite">Elite Plan (₹50/quarterly - All 8 Templates, Unlimited AI &amp; Edits)</option>
                <option value="diamond">Super Elite / Diamond (₹100/half-yearly - Custom Shareable Link)</option>
              </select>
            </div>

            {/* Visual Security Captcha */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-bold">Security Verification (Captcha)</span>
                <button
                  type="button"
                  onClick={handleRefreshCaptcha}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px]"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-4 py-2 bg-gradient-to-r from-slate-900 to-indigo-950 border border-slate-700 rounded-xl font-mono text-base font-extrabold text-cyan-300 tracking-widest select-none shadow-inner">
                  {captcha.codeDisplay}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    required
                    placeholder="Solve / enter captcha"
                    value={captchaInput}
                    onChange={(e) => {
                      setCaptchaInput(e.target.value);
                      setCaptchaError(false);
                    }}
                    className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-white focus:outline-none ${
                      captchaError ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-400'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Mandatory Policy Agreement Checkbox */}
            <div
              className={`p-3 rounded-xl border transition-all ${
                agreementError
                  ? 'bg-rose-950/40 border-rose-500 ring-1 ring-rose-500/40'
                  : 'bg-slate-950 border-slate-800'
              }`}
            >
              <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={agreedToPolicies}
                  onChange={(e) => {
                    setAgreedToPolicies(e.target.checked);
                    if (e.target.checked) setAgreementError(false);
                  }}
                  className="mt-0.5 w-4 h-4 rounded text-cyan-400 border-slate-700 bg-slate-900 focus:ring-cyan-400 shrink-0 cursor-pointer"
                />
                <span className="text-[11px] text-slate-300 leading-relaxed">
                  I have read, understood, and agree to the{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenPrivacyPolicy?.();
                    }}
                    className="text-cyan-400 hover:text-cyan-300 underline font-semibold cursor-pointer"
                  >
                    Privacy Policy (DPDP Act 2023)
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenTermsOfService?.();
                    }}
                    className="text-cyan-400 hover:text-cyan-300 underline font-semibold cursor-pointer"
                  >
                    Terms of Service
                  </button>
                  . I understand and accept all privacy policy and TnC. <span className="text-rose-400">*</span>
                </span>
              </label>
              {agreementError && (
                <p className="text-rose-400 text-[10px] font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>Please check the box to accept the Privacy Policy &amp; TnC to continue.</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 transition-colors shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              Complete Registration &amp; Start Building
            </button>
          </form>
        )}

        {/* 3. ACTIVE PROFILE OVERVIEW */}
        {mode === 'profile' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Current User:</span>
                <strong className="text-white text-sm font-sans">{currentUser.username}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Registered Email:</span>
                <span className="text-slate-200">{currentUser.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Subscription Tier:</span>
                <span className="text-amber-400 font-bold uppercase">{currentUser.tier}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Unique Shareable Slug:</span>
                <code className="text-cyan-400 font-mono">/portfolio/{currentUser.customSlug || currentUser.username}</code>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Edits Count:</span>
                <span className="text-slate-200">{currentUser.editsUsed} edits used</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
              >
                Switch Account
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
