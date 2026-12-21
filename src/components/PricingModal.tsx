import React, { useState, useRef, useEffect } from 'react';
import { SubscriptionTier, UserAccount } from '../types';
import { PLANS_CONFIG, formatInr, canSwitchTier } from '../utils/tierRules';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  X,
  CreditCard,
  Lock,
  Check,
  AlertCircle,
  GraduationCap,
  Clock,
  ShieldAlert,
  Database,
  HardDrive,
} from 'lucide-react';
import { StudentVerificationModal } from './StudentVerificationModal';
import { buildPaytmShowPaymentPageUrl } from '../utils/paymentHelpers';

export interface PaytmVerifiedReceipt {
  utr: string;
  orderId?: string;
  activeUntil?: string;
  message?: string;
  serverPersisted?: boolean;
}

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: SubscriptionTier;
  currentUser: UserAccount;
  onSelectTier: (tier: SubscriptionTier) => void;
  onUserUpdate?: (user: UserAccount) => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
  externalPaytmReceipt?: PaytmVerifiedReceipt | null;
  externalPaytmError?: string;
  externalPaytmTier?: SubscriptionTier | null;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  currentTier,
  currentUser,
  onSelectTier,
  onUserUpdate,
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
  externalPaytmReceipt,
  externalPaytmError,
  externalPaytmTier,
}) => {
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<SubscriptionTier | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [verifiedReceipt, setVerifiedReceipt] = useState<{
    utr: string;
    orderId?: string;
    activeUntil?: string;
    message?: string;
    serverPersisted?: boolean;
  } | null>(null);

  // Mandatory Privacy & TnC Checkbox inside Checkout Drawer
  const [agreedToPolicies, setAgreedToPolicies] = useState(false);
  const [agreementError, setAgreementError] = useState(false);

  const [downgradeWarning, setDowngradeWarning] = useState<string | null>(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [gatewayConfig, setGatewayConfig] = useState<{
    env: string;
    mid: string;
    website: string;
    industryType: string;
    callbackUrl?: string;
  } | null>(null);

  const checkoutSectionRef = useRef<HTMLDivElement>(null);
  const successSectionRef = useRef<HTMLDivElement>(null);
  const errorBannerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/payments/paytm/config-status')
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg?.mid) {
          setGatewayConfig(cfg);
        }
      })
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (externalPaytmReceipt) {
      setVerifiedReceipt(externalPaytmReceipt);
      setPaymentSuccess(true);
      setSelectedPlanForCheckout(null);
      setErrorMsg('');
    }
  }, [externalPaytmReceipt]);

  useEffect(() => {
    if (externalPaytmTier && !externalPaytmReceipt) {
      setSelectedPlanForCheckout(externalPaytmTier);
      setPaymentSuccess(false);
    }
  }, [externalPaytmTier, externalPaytmReceipt]);

  useEffect(() => {
    if (externalPaytmError) {
      setErrorMsg(externalPaytmError);
    }
  }, [externalPaytmError]);

  useEffect(() => {
    if (selectedPlanForCheckout && !paymentSuccess) {
      setTimeout(() => {
        checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [selectedPlanForCheckout, paymentSuccess]);

  useEffect(() => {
    if (errorMsg) {
      setTimeout(() => {
        errorBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [errorMsg]);

  useEffect(() => {
    if (paymentSuccess) {
      setTimeout(() => {
        successSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [paymentSuccess]);

  if (!isOpen) return null;

  const getCheckoutPriceInr = (tier: SubscriptionTier) => {
    if (tier === 'free') return PLANS_CONFIG.free.microPriceInr || 5;
    return PLANS_CONFIG[tier].priceInr;
  };

  const handleInitiateUpgrade = (tier: SubscriptionTier, asPaidBasic = false) => {
    setDowngradeWarning(null);
    setErrorMsg('');

    if (tier === 'free' && !asPaidBasic) {
      setStudentModalOpen(true);
      return;
    }

    const switchCheck = canSwitchTier(currentTier, tier, currentUser.activeUntil);
    if (!switchCheck.allowed) {
      setDowngradeWarning(switchCheck.reason || 'Downgrade is disabled during active subscription.');
      return;
    }

    setSelectedPlanForCheckout(tier);
    setPaymentSuccess(false);
    setAgreementError(false);

    // Ensure it scrolls into view even if already selected previously
    setTimeout(() => {
      checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  // Direct Paytm Zero-MDR Payment Gateway Call (UPI, Domestic Debit Cards, Netbanking Only)
  const handlePayWithPaytm = async (planToPay?: SubscriptionTier) => {
    const tier = planToPay || selectedPlanForCheckout;
    if (!tier) return;

    if (!agreedToPolicies) {
      setAgreementError(true);
      return;
    }
    setAgreementError(false);

    setSubmittingPayment(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/payments/paytm/initiate-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tier,
          userId: currentUser.id,
          email: currentUser.email,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.txnToken || !data.orderId) {
        setErrorMsg(data.error || 'Unable to initiate Paytm payment session right now.');
        setSubmittingPayment(false);
        return;
      }

      const mid: string = data.mid;
      const host: string = data.host;
      const orderId: string = data.orderId;
      const txnToken: string = data.txnToken;
      const amount: string = String(data.amount);

      const loadPaytmScript = (): Promise<boolean> => {
        return new Promise((resolve) => {
          const existing = document.getElementById('paytm-checkoutjs-sdk');
          if ((window as any).Paytm?.CheckoutJS) {
            return resolve(true);
          }
          if (existing) {
            existing.remove();
          }
          let settled = false;
          const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(ok);
          };
          const timer = window.setTimeout(() => finish(false), 12000);
          const script = document.createElement('script');
          script.id = 'paytm-checkoutjs-sdk';
          script.type = 'application/javascript';
          script.crossOrigin = 'anonymous';
          script.src = `${host}/merchantpgpui/checkoutjs/merchants/${mid}.js`;
          script.onload = () => finish(true);
          script.onerror = () => finish(false);
          document.body.appendChild(script);
        });
      };

      const submitPaytmRedirectForm = () => {
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = buildPaytmShowPaymentPageUrl(host, mid, orderId);
        const fields: Record<string, string> = {
          mid,
          orderId,
          txnToken,
        };
        Object.entries(fields).forEach(([k, v]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = k;
          input.value = v;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
      };

      const scriptLoaded = await loadPaytmScript();
      const paytmCheckout = (window as any).Paytm?.CheckoutJS;
      if (!scriptLoaded || !paytmCheckout) {
        submitPaytmRedirectForm();
        return;
      }

      const config = {
        root: '',
        flow: 'DEFAULT',
        data: {
          orderId,
          token: txnToken,
          tokenType: 'TXN_TOKEN',
          amount,
        },
        merchant: {
          mid,
          name: 'JIGSY INDIA',
          redirect: false,
        },
        payMode: {
          order: ['UPI', 'DC', 'NB'],
        },
        handler: {
          notifyMerchant: (eventName: string) => {
            if (eventName === 'SESSION_EXPIRED' || eventName === 'APP_CLOSED' || eventName === 'CLOSED') {
              setSubmittingPayment(false);
            }
          },
          transactionStatus: async (paymentStatus: Record<string, any>) => {
            try {
              if (paytmCheckout?.close) {
                paytmCheckout.close();
              }
            } catch (_) {}

            if (paymentStatus?.STATUS === 'TXN_FAILURE') {
              setErrorMsg(paymentStatus.RESPMSG || 'Paytm transaction was declined or cancelled.');
              setSubmittingPayment(false);
              return;
            }

            try {
              const verifyRes = await fetch('/api/payments/paytm/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  userId: currentUser.id,
                  username: currentUser.username,
                  tier,
                  orderId,
                  paymentResponse: paymentStatus,
                }),
              });
              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.success) {
                setVerifiedReceipt({
                  utr: verifyData.receipt?.paymentId || paymentStatus.TXNID || orderId,
                  orderId,
                  activeUntil: verifyData.activeUntil,
                  message: verifyData.message,
                  serverPersisted: false,
                });
                setPaymentSuccess(true);
                setSelectedPlanForCheckout(null);

                const mergedUser: UserAccount = {
                  ...currentUser,
                  tier,
                  activeUntil: verifyData.activeUntil,
                  editsUsed: 0,
                };
                onSelectTier(tier);
                if (onUserUpdate) {
                  onUserUpdate(mergedUser);
                }
              } else {
                setErrorMsg(verifyData.error || 'Paytm payment verification failed.');
              }
            } catch (e: any) {
              setErrorMsg(e?.message || 'Paytm payment verification failed.');
            } finally {
              setSubmittingPayment(false);
            }
          },
        },
      };

      let checkoutInvoked = false;
      const sdkInitTimer = window.setTimeout(() => {
        if (!checkoutInvoked) {
          submitPaytmRedirectForm();
        }
      }, 10000);

      paytmCheckout.onLoad(() => {
        checkoutInvoked = true;
        window.clearTimeout(sdkInitTimer);
        paytmCheckout
          .init(config)
          .then(() => paytmCheckout.invoke())
          .catch(() => {
            submitPaytmRedirectForm();
          });
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error connecting to Paytm Payment Gateway.');
      setSubmittingPayment(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/75 dark:bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden no-print">
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pricing and Subsidized Plans"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-5xl w-full shadow-2xl relative my-auto max-h-[92vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-200 modal-surface"
        >
          {/* 1. STICKY TOP HEADER */}
          <div className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 sm:p-6 flex items-start justify-between shrink-0 modal-header">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                UP TO 75% OFF MARKET RATES &bull; JIGSY INDIA
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                Transparent Career Pricing &amp; Subsidized Plans
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Instant Single-Browser Pass Activation &bull; 0% Fee Gateway powered by Paytm
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 ml-3"
              aria-label="Close Pricing Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2. SCROLLABLE CONTENT BODY */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 overscroll-contain">
            {/* Downgrade Protection Warning Notice */}
            {downgradeWarning && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/50 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-slate-900 dark:text-white block font-serif text-sm">
                    Tier Protection Policy Active
                  </strong>
                  <p className="leading-relaxed text-[11px]">{downgradeWarning}</p>
                  <button
                    type="button"
                    onClick={() => setDowngradeWarning(null)}
                    className="mt-1 text-[11px] text-amber-700 dark:text-amber-400 font-bold underline cursor-pointer"
                  >
                    Dismiss Warning
                  </button>
                </div>
              </div>
            )}

            {/* Active Verified Subscription Banner */}
            {currentUser.activeUntil && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>
                    Current Plan:{' '}
                    <strong className="text-slate-900 dark:text-white">{PLANS_CONFIG[currentTier].name}</strong>
                  </span>
                  <span>&bull;</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                    Active until: {new Date(currentUser.activeUntil).toLocaleDateString('en-IN')}
                  </span>
                </div>
                {currentUser.studentVerification?.isVerified && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-100 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/30 flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" />
                    Verified Student Scholar
                  </span>
                )}
              </div>
            )}

            {/* 4 CARDS GRID - 1 Basic/Student, 3 Premium, 5 Elite, 8 Diamond */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['free', 'premium', 'elite', 'diamond'] as SubscriptionTier[]).map((tierKey) => {
                const plan = PLANS_CONFIG[tierKey];
                const isCurrent = currentTier === tierKey;
                const isSelectedCheckout = selectedPlanForCheckout === tierKey;

                return (
                  <div
                    key={tierKey}
                    className={`rounded-2xl p-5 flex flex-col justify-between border transition-all duration-300 relative ${
                      isSelectedCheckout
                        ? 'bg-blue-50/60 dark:bg-slate-900 border-blue-500 ring-2 ring-blue-500/30 shadow-xl'
                        : isCurrent
                        ? 'bg-white dark:bg-slate-900 border-amber-500 dark:border-amber-400 ring-2 ring-amber-400/30 shadow-xl'
                        : plan.popular
                        ? 'bg-white dark:bg-slate-900/90 border-blue-400 dark:border-blue-500/50 shadow-lg'
                        : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    {isCurrent ? (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-amber-400 text-slate-950 rounded-full shadow whitespace-nowrap">
                        Active Plan
                      </span>
                    ) : plan.popular ? (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-blue-600 text-white rounded-full shadow whitespace-nowrap">
                        Most Popular
                      </span>
                    ) : null}

                    <div>
                      <div className="mb-3">
                        <span className="text-[10px] font-mono uppercase font-bold text-slate-500 dark:text-slate-400 block">
                          {plan.badge}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif">{plan.name}</h3>
                      </div>

                      {/* Pricing with Market Price strike-through and discount percentage */}
                      <div className="mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500 dark:text-slate-400">Market:</span>
                          <span className="text-xs line-through text-slate-400 dark:text-slate-500 font-mono">
                            {formatInr(plan.marketPriceInr)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                            {plan.discountPercent}% OFF
                          </span>
                        </div>

                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                            {plan.priceInr === 0 ? '₹0' : formatInr(plan.priceInr)}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">/{plan.durationLabel}</span>
                        </div>
                        {plan.microLabel && (
                          <div className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/20">
                            {plan.microLabel}
                          </div>
                        )}
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5 leading-snug">
                          {plan.description}
                        </p>
                      </div>

                      {/* Features list */}
                      <div className="space-y-2 text-xs border-t border-slate-200 dark:border-slate-800/80 pt-4 mb-6">
                        {plan.features.map((feat, i) => (
                          <div
                            key={i}
                            className={`flex items-start gap-2 ${
                              feat.included
                                ? 'text-slate-700 dark:text-slate-300'
                                : 'text-slate-400 dark:text-slate-500 line-through opacity-75'
                            }`}
                          >
                            {feat.included ? (
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${
                                  feat.highlight
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                                }`}
                              />
                            ) : (
                              <XCircle className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0 mt-0.5" />
                            )}
                            <span className={feat.highlight ? 'text-slate-900 dark:text-white font-semibold' : ''}>
                              {feat.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Card Button */}
                    <div className="space-y-2">
                      {tierKey === 'diamond' || plan.isAvailable === false ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 bg-slate-200 dark:bg-slate-800/80 text-amber-800 dark:text-amber-400/80 border border-slate-300 dark:border-slate-700/60 cursor-not-allowed"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Available soon</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleInitiateUpgrade(tierKey)}
                            className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                              isCurrent
                                ? 'bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-400 dark:border-amber-500/40 cursor-default'
                                : tierKey === 'elite'
                                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-md cursor-pointer'
                                : tierKey === 'premium'
                                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md cursor-pointer'
                                : 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-700 cursor-pointer shadow-sm'
                            }`}
                          >
                            {isCurrent ? (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                <span>Current Active Plan</span>
                              </>
                            ) : tierKey === 'free' ? (
                              <span className="flex items-center gap-1">
                                <GraduationCap className="w-3.5 h-3.5" />
                                <span>Verify Student Status (Free)</span>
                              </span>
                            ) : (
                              <>
                                <span>Select {plan.name}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                          {tierKey === 'free' && !isCurrent && (
                            <button
                              type="button"
                              onClick={() => handleInitiateUpgrade('free', true)}
                              className="w-full py-1.5 rounded-lg text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              Non-Student? Pay ₹5 (1-Week Pass)
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top-level Paytm Gateway Error Fallback when no plan drawer is open */}
            {errorMsg && !selectedPlanForCheckout && !paymentSuccess && (
              <div
                ref={errorBannerRef}
                data-testid="paytm-error-banner"
                className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-300 text-xs flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg('')}
                  className="text-[11px] font-semibold underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Official Paytm Zero-MDR Checkout Drawer — BELOW PRICING CARDS */}
            {selectedPlanForCheckout && !paymentSuccess && (
              <div
                ref={checkoutSectionRef}
                data-testid="paytm-checkout-section"
                className="scroll-mt-4 p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-sky-950 border-2 border-cyan-500/60 dark:border-cyan-500/40 shadow-lg space-y-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="p-3 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30 shrink-0">
                      <CreditCard className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                        <span>Paytm Zero-Fee Payment Checkout</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                          0% MDR MODES
                        </span>
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          Upgrading to:{' '}
                          <strong className="text-blue-700 dark:text-cyan-300">
                            {PLANS_CONFIG[selectedPlanForCheckout].name}
                          </strong>
                        </span>
                        <span className="text-xs line-through text-slate-400 dark:text-slate-500 font-mono">
                          {formatInr(PLANS_CONFIG[selectedPlanForCheckout].marketPriceInr)}
                        </span>
                        <span className="text-sm font-extrabold text-amber-700 dark:text-amber-300 font-mono">
                          {formatInr(getCheckoutPriceInr(selectedPlanForCheckout))}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                          {selectedPlanForCheckout === 'free'
                            ? '80% OFF'
                            : `${PLANS_CONFIG[selectedPlanForCheckout].discountPercent}% OFF`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPlanForCheckout(null)}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                </div>

                <div className="p-5 sm:p-6 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                  <div className="max-w-md mx-auto space-y-3.5">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono space-y-2 text-slate-700 dark:text-slate-300 text-xs text-left">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Selected Plan:</span>
                        <strong className="text-amber-700 dark:text-amber-400 uppercase font-bold text-right">
                          {selectedPlanForCheckout === 'free' ? 'Basic' : selectedPlanForCheckout} Plan (1-Week Pass)
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Total Amount:</span>
                        <strong className="text-slate-900 dark:text-white text-sm">
                          ₹{getCheckoutPriceInr(selectedPlanForCheckout)} INR
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">Merchant:</span>
                        <span className="text-slate-800 dark:text-slate-200 text-right">
                          JIGYASU INTEGRATED GLOBAL SERVICES PVT LTD
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 items-start">
                        <span className="text-slate-500 dark:text-slate-400 shrink-0">Enabled Modes (0%):</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-sans font-semibold text-right">
                          Direct Account UPI &bull; Domestic Debit Cards (RuPay / Visa / Mastercard) &bull; Netbanking
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 items-start">
                        <span className="text-slate-500 dark:text-slate-400 shrink-0">Restricted Modes:</span>
                        <span className="text-slate-500 dark:text-slate-400 font-sans text-right text-[11px]">
                          Credit Cards, Wallets &amp; EMI disabled
                        </span>
                      </div>
                      {gatewayConfig && (
                        <>
                          <div className="flex justify-between gap-2 items-center pt-1 border-t border-slate-200 dark:border-slate-800/80 text-[11px]">
                            <span className="text-slate-500 dark:text-slate-400">Gateway Config:</span>
                            <span className="text-cyan-700 dark:text-cyan-300 font-mono">
                              {gatewayConfig.env.toUpperCase()} &bull; {gatewayConfig.website} &bull; {gatewayConfig.industryType}
                            </span>
                          </div>
                          {gatewayConfig.callbackUrl && (
                            <div className="flex justify-between gap-2 items-start text-[10px]">
                              <span className="text-slate-500 dark:text-slate-400 shrink-0">Callback URL:</span>
                              <span className="text-slate-600 dark:text-slate-400 font-mono text-right break-all">
                                {gatewayConfig.callbackUrl}
                              </span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Single Mandatory Statutory Consent Checkbox inside Checkout */}
                    <div
                      className={`p-3 rounded-xl border text-left transition-all ${
                        agreementError
                          ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 ring-2 ring-rose-500/30'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreedToPolicies}
                          onChange={(e) => {
                            setAgreedToPolicies(e.target.checked);
                            if (e.target.checked) setAgreementError(false);
                          }}
                          className="mt-0.5 w-4 h-4 rounded text-cyan-600 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus:ring-cyan-400 shrink-0 cursor-pointer"
                        />
                        <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            I have read, understood, and agree to the{' '}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                onOpenPrivacyPolicy?.();
                              }}
                              className="text-cyan-700 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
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
                              className="text-cyan-700 dark:text-cyan-400 hover:underline font-semibold cursor-pointer"
                            >
                              Terms of Service
                            </button>
                            . I understand and accept all privacy policy and TnC.{' '}
                            <span className="text-rose-600 dark:text-rose-400">*</span>
                          </span>
                        </div>
                      </label>
                      {agreementError && (
                        <p className="text-rose-600 dark:text-rose-400 text-[11px] font-bold mt-1.5 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Please accept the Privacy Policy and Terms of Service to proceed with payment.</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handlePayWithPaytm(selectedPlanForCheckout)}
                      disabled={submittingPayment}
                      className="w-full py-3.5 px-5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-sky-600 via-cyan-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white flex items-center justify-center gap-2.5 shadow-xl shadow-cyan-500/25 cursor-pointer transition-all disabled:opacity-50"
                    >
                      <CreditCard className="w-4 h-4 text-cyan-100" />
                      <span>
                        {submittingPayment
                          ? 'Connecting to Paytm Gateway...'
                          : `Pay ₹${getCheckoutPriceInr(selectedPlanForCheckout)} with Paytm`}
                      </span>
                    </button>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Restricted to 0% MDR modes. Instant verification via Paytm Checksum &amp; Order API.</span>
                    </p>

                    {errorMsg && (
                      <p
                        ref={errorBannerRef}
                        className="scroll-mt-4 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-700/60 rounded-xl text-left leading-relaxed"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorMsg}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Payment Success Receipt Banner — BELOW PRICING CARDS */}
            {paymentSuccess && verifiedReceipt && (
              <div
                ref={successSectionRef}
                className="scroll-mt-4 p-6 rounded-3xl bg-emerald-50 dark:bg-slate-950 dark:bg-gradient-to-r dark:from-emerald-950 dark:via-slate-900 dark:to-teal-950 border border-emerald-400 dark:border-emerald-500/60 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xl"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-300 dark:border-emerald-500/40">
                    <Check className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base sm:text-lg font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                      Payment Authenticated via Paytm Zero-MDR Gateway!
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      Paytm Txn Ref:{' '}
                      <code className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                        {verifiedReceipt.utr}
                      </code>{' '}
                      &bull; Upgraded to:{' '}
                      <strong className="text-amber-800 dark:text-amber-300 font-serif">
                        {PLANS_CONFIG[currentTier].name}
                      </strong>{' '}
                      &bull; Valid until:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {verifiedReceipt.activeUntil
                          ? new Date(verifiedReceipt.activeUntil).toLocaleDateString('en-IN')
                          : 'Active Period'}
                      </strong>
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {verifiedReceipt.serverPersisted ? (
                        <span className="text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1">
                          <Database className="w-3.5 h-3.5" />
                          Diamond Plan VIP: Permanently recorded in JIGSY Master Server Database.
                        </span>
                      ) : (
                        <span className="text-cyan-700 dark:text-cyan-300 flex items-center gap-1">
                          <HardDrive className="w-3.5 h-3.5" />
                          Encrypted Client-Side Storage: Ready to build and download unlimited resumes.
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shrink-0 shadow-lg cursor-pointer"
                >
                  Continue to Builder &rarr;
                </button>
              </div>
            )}
          </div>

          {/* 3. STICKY BOTTOM FOOTER */}
          <div className="sticky bottom-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-2 shrink-0 modal-footer">
            <span>&copy; Jigyasu Integrated Global Services Private Limited &bull; CIN: U62099BR2025PTC078592</span>
            <div className="flex items-center gap-3">
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Paytm PCI-DSS Compliant &bull; 0% MDR Modes Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Free Student Scholar Verification Modal */}
      <StudentVerificationModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        currentUser={currentUser}
        onVerificationComplete={(updatedUser) => {
          if (currentTier === 'free') {
            onSelectTier('free');
          }
          if (onUserUpdate) onUserUpdate(updatedUser);
        }}
      />
    </>
  );
};
