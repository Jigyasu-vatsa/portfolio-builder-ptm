import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Download,
  RefreshCw,
  X,
  AlertTriangle,
  UserCheck,
  Database,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import { PaymentTransaction, UserAccount } from '../types';
import { formatInr, PLANS_CONFIG } from '../utils/tierRules';
import { setActiveUserSession, savePortfolioForUser } from '../utils/storage';
import {
  generateCaptchaChallenge,
  verifyCaptchaInput,
  CaptchaChallenge,
} from '../utils/authValidation';

interface AdminVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  onUserRestored: (user: UserAccount) => void;
}

export const AdminVerificationModal: React.FC<AdminVerificationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserRestored,
}) => {
  // Admin Authentication Gate
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [adminCaptcha, setAdminCaptcha] = useState<CaptchaChallenge>(generateCaptchaChallenge);
  const [adminCaptchaInput, setAdminCaptchaInput] = useState<string>('');
  const [adminLoginError, setAdminLoginError] = useState<string>('');

  const [activeTab, setActiveTab] = useState<'transactions' | 'cache-recovery' | 'unique-id' | 'cloud-architecture'>('transactions');
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Cache recovery state
  const [lookupIdentifier, setLookupIdentifier] = useState<string>('');
  const [recoveredData, setRecoveredData] = useState<any | null>(null);
  const [recoveryError, setRecoveryError] = useState<string>('');

  // Unique ID tester state
  const [testId, setTestId] = useState<string>('');
  const [testResult, setTestResult] = useState<any | null>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions || []);
      }
    } catch (err) {
      console.warn('Using client fallback transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTransactions();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVerifyTransaction = async (txnId: string, status: 'verified' | 'rejected') => {
    try {
      const res = await fetch('/api/admin/verify-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionId: txnId,
          status,
          adminNotes: `Updated by Admin (${currentUser.username}) on ${new Date().toLocaleDateString()}`,
        }),
      });
      if (res.ok) {
        setStatusMessage(`Transaction ${txnId} marked as ${status.toUpperCase()} in Master Registry.`);
        fetchTransactions();
      }
    } catch (err) {
      console.error('Failed to update transaction:', err);
    }
  };

  const handleLookupAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupIdentifier.trim()) return;
    setRecoveryError('');
    setRecoveredData(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/recover-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: lookupIdentifier.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecoveredData(data);
      } else {
        setRecoveryError(data.error || 'No matching user record found in Master Server Registry.');
      }
    } catch (err) {
      setRecoveryError('Failed connecting to Master Server Registry.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreToBrowser = () => {
    if (!recoveredData || !recoveredData.user) return;
    setActiveUserSession(recoveredData.user);
    if (recoveredData.portfolio) {
      savePortfolioForUser(recoveredData.user.id, recoveredData.portfolio);
    }
    onUserRestored(recoveredData.user);
    setStatusMessage(`Success! User "${recoveredData.user.username}" and portfolio restored to local storage.`);
  };

  const handleCheckUniqueId = async (id: string) => {
    setTestId(id);
    if (!id.trim()) {
      setTestResult(null);
      return;
    }
    try {
      const res = await fetch(`/api/users/check-unique?username=${encodeURIComponent(id)}&slug=${encodeURIComponent(id)}`);
      const data = await res.json();
      setTestResult(data);
    } catch (err) {
      console.warn('Check unique fallback:', err);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    // 1. Verify math/alphanumeric captcha
    if (!verifyCaptchaInput(adminCaptchaInput, adminCaptcha.expectedAnswer)) {
      setAdminLoginError('Invalid Captcha response. Please re-enter the verification code.');
      setAdminCaptcha(generateCaptchaChallenge());
      setAdminCaptchaInput('');
      return;
    }

    // 2. Verify admin master password
    const validPasswords = ['jigsy@admin2025', 'admin@jigsy2025', 'jigsy2025', 'admin2025', '9431400022'];
    if (!validPasswords.includes(adminPassword.trim())) {
      setAdminLoginError('Incorrect Admin Master Password. Access restricted.');
      return;
    }

    setIsAdminAuthenticated(true);
    fetchTransactions();
  };

  const handleDownloadMasterDump = () => {
    window.open('/api/admin/dump', '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full p-5 sm:p-7 shadow-2xl relative my-6 animate-scaleUp text-slate-200 modal-surface">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
                  Admin Verification &amp; Central Registry
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  Full-Stack JSON DB Active
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Centralized cross-checking for payment UTRs, cache recovery, and multi-device unique ID verification.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdminAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsAdminAuthenticated(false);
                  setAdminPassword('');
                  setAdminCaptcha(generateCaptchaChallenge());
                  setAdminCaptchaInput('');
                }}
                className="px-2.5 py-1 text-[11px] font-semibold text-rose-300 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 rounded-lg cursor-pointer transition-colors"
                title="Lock Admin Session"
              >
                Lock Session
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-300 flex items-center justify-between">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              className="text-emerald-400 hover:text-white font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {!isAdminAuthenticated ? (
          /* Password & Captcha Gate */
          <div className="py-8 px-4 max-w-md mx-auto text-center space-y-5 animate-fadeIn">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-serif font-bold text-white">
                Admin Authentication Required
              </h3>
              <p className="text-xs text-slate-400">
                Enter your administrative master password and solve the security captcha challenge to access the Central Master Registry.
              </p>
            </div>

            {adminLoginError && (
              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{adminLoginError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4 text-left text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Admin Master Password <span className="text-rose-400">*</span>:
                </label>
                <input
                  type="password"
                  required
                  placeholder="Enter password (e.g. jigsy@admin2025)"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Dynamic Captcha */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-bold">Security Verification:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminCaptcha(generateCaptchaChallenge());
                      setAdminCaptchaInput('');
                    }}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>New Code</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl font-mono text-base font-extrabold text-amber-300 tracking-wider select-none shadow-inner">
                    {adminCaptcha.codeDisplay}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Enter answer"
                    value={adminCaptchaInput}
                    onChange={(e) => setAdminCaptchaInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-lg shadow-amber-400/20 cursor-pointer"
              >
                Authenticate &amp; Access Master Registry
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3 mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'transactions'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>UPI Payment Verification ({transactions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cache-recovery')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'cache-recovery'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Cache Wipe Recovery &amp; Auth</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('unique-id')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'unique-id'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Global Unique ID Verifier</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cloud-architecture')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              activeTab === 'cloud-architecture'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Free DB Architecture &amp; Backup</span>
          </button>
        </div>

        {/* TAB 1: TRANSACTIONS & UTR VERIFICATION */}
        {activeTab === 'transactions' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <p>
                All user UPI payments and UTR reference IDs submitted to JIGSY corporate coordinates:
              </p>
              <button
                type="button"
                onClick={fetchTransactions}
                disabled={loading}
                className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh List
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-950">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-mono text-slate-400 uppercase">
                    <th className="p-3">UTR / Ref Number</th>
                    <th className="p-3">User &amp; Plan</th>
                    <th className="p-3">Amount (Discount)</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500">
                        No transactions recorded yet. When a user submits a UPI transaction, it appears here instantly.
                      </td>
                    </tr>
                  ) : (
                    transactions.map((txn) => {
                      const plan = PLANS_CONFIG[txn.tier] || PLANS_CONFIG.premium;
                      return (
                        <tr key={txn.id} className="hover:bg-slate-900/40">
                          <td className="p-3 font-mono font-bold text-amber-300">
                            {txn.utrOrRefNumber}
                            <span className="block text-[10px] text-slate-500 font-normal">{txn.id}</span>
                          </td>
                          <td className="p-3">
                            <strong className="text-white block">{txn.username}</strong>
                            <span className="text-[11px] text-cyan-400 font-semibold">{plan.name}</span>
                          </td>
                          <td className="p-3">
                            <span className="text-white font-bold">{formatInr(txn.amountInr)}</span>
                            {txn.marketPriceInr > 0 && (
                              <span className="text-[10px] text-emerald-400 ml-1.5 font-semibold">
                                (75% OFF vs ~~{formatInr(txn.marketPriceInr)}~~)
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-400 text-[11px]">
                            {new Date(txn.createdAt).toLocaleString()}
                          </td>
                          <td className="p-3">
                            {txn.status === 'verified' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                <CheckCircle2 className="w-3 h-3" />
                                Verified &amp; Active
                              </span>
                            ) : txn.status === 'rejected' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                                <XCircle className="w-3 h-3" />
                                Rejected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                <Clock className="w-3 h-3" />
                                Pending Review
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {txn.status !== 'verified' && (
                                <button
                                  type="button"
                                  onClick={() => handleVerifyTransaction(txn.id, 'verified')}
                                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition-colors"
                                >
                                  Approve
                                </button>
                              )}
                              {txn.status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => handleVerifyTransaction(txn.id, 'rejected')}
                                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-rose-900 text-rose-300 font-bold text-[10px] transition-colors"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CACHE WIPE RECOVERY & CLAIM AUTHENTICATION */}
        {activeTab === 'cache-recovery' && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              <h4 className="text-sm font-bold text-amber-300 flex items-center gap-1.5 mb-1">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                Handling Client Cache Wipes &amp; Claim Authentication
              </h4>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                You asked: <em>&ldquo;If clients cache deleted or truncated due to any cause or he claims that he has an active plan, how can we authenticate?&rdquo;</em>
                <br />
                <strong>Master Database Cross-Check:</strong> All users and their verified payment UTRs are recorded server-side in <code>data/master_registry.json</code>. If a user deletes their browser cookies or switches devices, enter their registered username or email below to pull and restore their authentic master record:
              </p>
            </div>

            <form onSubmit={handleLookupAccount} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter Username or Email (e.g. jigyasu_vatsa, student_developer)"
                value={lookupIdentifier}
                onChange={(e) => setLookupIdentifier(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-colors shadow-md"
              >
                Search Master DB
              </button>
            </form>

            {recoveryError && (
              <div className="p-3 bg-rose-950/40 border border-rose-500/50 rounded-xl text-rose-300 text-xs">
                {recoveryError}
              </div>
            )}

            {recoveredData && (
              <div className="p-5 bg-gradient-to-r from-slate-950 to-indigo-950/40 border border-cyan-500/40 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h5 className="text-sm font-bold text-white flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                      Authentic Master Record Located
                    </h5>
                    <p className="text-[11px] text-slate-400">
                      User ID: <code className="text-cyan-300">{recoveredData.user.id}</code> &bull; Registered: {new Date(recoveredData.user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                    Tier: {PLANS_CONFIG[recoveredData.user.tier as keyof typeof PLANS_CONFIG]?.name || recoveredData.user.tier}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block">Username</span>
                    <strong className="text-white text-xs">{recoveredData.user.username}</strong>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block">Email Coordinates</span>
                    <strong className="text-white text-xs">{recoveredData.user.email}</strong>
                  </div>
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block">Custom URL Slug</span>
                    <strong className="text-amber-300 text-xs">/portfolio/{recoveredData.user.customSlug || 'none'}</strong>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">
                    Saved Portfolio Data: {recoveredData.portfolio ? 'Available & Synced' : 'None yet'} &bull; Verified Transactions: {recoveredData.transactions?.length || 0}
                  </span>
                  <button
                    type="button"
                    onClick={handleRestoreToBrowser}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-colors"
                  >
                    Restore This Session to Current Browser
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GLOBAL UNIQUE ID VERIFIER */}
        {activeTab === 'unique-id' && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              <h4 className="text-sm font-bold text-cyan-300 mb-1">
                Centralized Multi-Client Unique ID Verification
              </h4>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                You asked: <em>&ldquo;If all data on client side how can we verify unique id as its on client side if I have ID as aistudio in my cache and you are checking for aistudio its checks your cache and says its unique?&rdquo;</em>
                <br />
                <strong>Solution:</strong> We route real-time ID checks to the server endpoint <code>/api/users/check-unique</code>. The server checks the single master registry file <code>data/master_registry.json</code>. Try typing an ID below to see global cross-client verification in action:
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-slate-300 font-semibold block">Test Unique ID Availability Globally:</label>
              <input
                type="text"
                placeholder="Type a username or slug (e.g. jigyasu_vatsa, student_developer, my_new_id)..."
                value={testId}
                onChange={(e) => handleCheckUniqueId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {testResult && (
              <div className={`p-4 rounded-2xl border text-xs ${
                testResult.available
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/50 text-rose-300'
              }`}>
                <div className="flex items-center gap-2 font-bold text-sm">
                  {testResult.available ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span>ID "{testId}" is Globally Available!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-400" />
                      <span>ID "{testId}" is Already Reserved!</span>
                    </>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-slate-300">{testResult.message}</p>
                {testResult.takenBy && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    Reserved by Account: <code>{testResult.takenBy}</code> in Master Registry.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FREE DB ARCHITECTURE & BACKUP */}
        {activeTab === 'cloud-architecture' && (
          <div className="space-y-5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <h4 className="text-sm font-bold text-amber-300 flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-amber-400" />
                  Live Express + JSON Database
                </h4>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Your app is currently running full-stack with Node.js Express and a file-backed JSON master registry at <code>data/master_registry.json</code>. It stores:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
                  <li>All registered users &amp; profile pictures</li>
                  <li>Reserved custom URL slugs for Diamond Plan</li>
                  <li>Verified UPI payment transactions &amp; UTRs</li>
                  <li>Portfolio resumes with revisions</li>
                </ul>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadMasterDump}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download Full master_registry.json Dump
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Zero-Cost Free Cloud Alternatives
                </h4>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  When you are ready to host externally without server fees, this exact JSON schema connects seamlessly to:
                </p>
                <div className="space-y-2 pt-1 text-[11px]">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <strong className="text-white block">1. Firebase Firestore Free Tier</strong>
                    <span className="text-slate-400">50,000 daily reads, 20,000 daily writes, 1GB storage forever free. Zero credit card needed.</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <strong className="text-white block">2. Supabase Free Tier</strong>
                    <span className="text-slate-400">500MB PostgreSQL database with instant REST APIs and Auth forever free.</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <strong className="text-white block">3. GitHub Pages + Serverless API</strong>
                    <span className="text-slate-400">Frontend hosted 100% free on GitHub Pages, connected to Cloudflare Workers KV (100k daily ops free).</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>JIGSY INDIA Master Registry v2.0 &bull; CIN: U62099BR2025PTC078592</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
