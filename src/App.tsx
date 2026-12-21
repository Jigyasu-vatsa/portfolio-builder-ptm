import React, { useState, useEffect } from 'react';
import {
  PortfolioData,
  UserAccount,
  SubscriptionTier,
  PortfolioRevision,
} from './types';
import {
  loadUserAccount,
  setActiveUserSession,
  loadPortfolioForUser,
  savePortfolioForUser,
  loadRevisionsForUser,
  addRevision,
  exportPortfolioAsJson,
  resetToDemoPortfolio,
} from './utils/storage';
import { inferTierFromPaytmOrderId } from './utils/paymentHelpers';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { PortfolioEditor } from './components/PortfolioEditor';
import { ResumeRenderer } from './components/templates/ResumeRenderer';
import { JigsyIndiaPage } from './components/JigsyIndiaPage';
import { FounderPage } from './components/FounderPage';
import { TemplatesGallery } from './components/TemplatesGallery';
import { PricingModal, PaytmVerifiedReceipt } from './components/PricingModal';
import { FreeHostingGuideModal } from './components/FreeHostingGuideModal';
import { PublicPortfolioView } from './components/PublicPortfolioView';
import { DataStorageInspectorModal } from './components/DataStorageInspectorModal';
import { PdfExportModal } from './components/PdfExportModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { TermsOfServiceModal } from './components/TermsOfServiceModal';
import { LandingPage } from './components/LandingPage';
import { StudentVerificationModal } from './components/StudentVerificationModal';
import { CacheConsentBanner } from './components/CacheConsentBanner';
import {
  Eye,
  Printer,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => loadUserAccount());
  const [portfolio, setPortfolio] = useState<PortfolioData>(() => loadPortfolioForUser(loadUserAccount().id));
  const [revisions, setRevisions] = useState<PortfolioRevision[]>(() => loadRevisionsForUser(loadUserAccount().id));
  const [currentTab, setCurrentTab] = useState<string>('landing'); // 'landing' | 'builder' | 'jigsy-india' | 'founder' | 'templates' | 'public-view'
  const [builderSubView, setBuilderSubView] = useState<'editor' | 'preview'>('editor');
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  // Modals state
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [hostingGuideOpen, setHostingGuideOpen] = useState(false);
  const [storageInspectorOpen, setStorageInspectorOpen] = useState(false);
  const [pdfExportModalOpen, setPdfExportModalOpen] = useState(false);
  const [privacyPolicyOpen, setPrivacyPolicyOpen] = useState(false);
  const [termsOfServiceOpen, setTermsOfServiceOpen] = useState(false);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [confirmResetPending, setConfirmResetPending] = useState(false);
  const [portfolioVersion, setPortfolioVersion] = useState(0);
  const [externalPaytmReceipt, setExternalPaytmReceipt] = useState<PaytmVerifiedReceipt | null>(null);
  const [externalPaytmError, setExternalPaytmError] = useState('');
  const [externalPaytmTier, setExternalPaytmTier] = useState<SubscriptionTier | null>(null);

  // Sync document theme class across whole DOM
  useEffect(() => {
    if (themeMode === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [themeMode]);

  // Verify Paytm redirect callback if 3DS/Netbanking/showPaymentPage returned query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paytmStatus = params.get('paytm_status');
    const orderId = params.get('orderId');
    const callbackTier = params.get('tier');
    const respMsg = params.get('respMsg');
    if (!paytmStatus) return;

    const cleanUrl = `${window.location.pathname}${window.location.hash || ''}`;
    window.history.replaceState({}, document.title, cleanUrl);

    const resolvedRedirectTier =
      callbackTier === 'free' || callbackTier === 'premium' || callbackTier === 'elite'
        ? callbackTier
        : orderId
        ? inferTierFromPaytmOrderId(orderId)
        : null;

    if (paytmStatus === 'success' && orderId) {
      fetch('/api/payments/paytm/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          username: currentUser.username,
          tier: resolvedRedirectTier || undefined,
          orderId,
        }),
      })
        .then((r) => r.json())
        .then((verifyData) => {
          if (verifyData?.success && verifyData.user) {
            handleUserChange({
              ...currentUser,
              tier: verifyData.user.tier,
              activeUntil: verifyData.activeUntil,
              editsUsed: 0,
            });
            setExternalPaytmReceipt({
              utr: verifyData.receipt?.paymentId || orderId,
              orderId,
              activeUntil: verifyData.activeUntil,
              message: verifyData.message,
              serverPersisted: false,
            });
            setExternalPaytmTier(null);
            setPricingModalOpen(true);
          } else {
            setExternalPaytmTier(resolvedRedirectTier);
            setExternalPaytmError(verifyData?.error || 'Paytm payment verification failed.');
            setPricingModalOpen(true);
          }
        })
        .catch(() => {
          setExternalPaytmTier(resolvedRedirectTier);
          setExternalPaytmError('Unable to verify Paytm transaction status right now. Please try again.');
          setPricingModalOpen(true);
        });
    } else if (paytmStatus === 'failed') {
      setExternalPaytmTier(resolvedRedirectTier);
      setExternalPaytmError(respMsg || 'Paytm transaction was declined or cancelled.');
      setPricingModalOpen(true);
    }
  }, []);

  // Sync state whenever active user changes
  const handleUserChange = (user: UserAccount) => {
    setCurrentUser(user);
    setActiveUserSession(user);
    const userPortfolio = loadPortfolioForUser(user.id);
    setPortfolio(userPortfolio);
    setRevisions(loadRevisionsForUser(user.id));
  };

  const handleSelectTier = (tier: SubscriptionTier) => {
    const updated: UserAccount = {
      ...currentUser,
      tier,
      // If switching to higher tier, allow editing
      editsUsed: tier === 'free' ? 1 : 0,
    };
    handleUserChange(updated);
  };

  const handleSavePortfolio = (updatedData: PortfolioData) => {
    setPortfolio(updatedData);
    savePortfolioForUser(currentUser.id, updatedData);

    // Increment edit count if this was a post-save edit
    const updatedUser: UserAccount = {
      ...currentUser,
      isInitialSaveDone: true,
      editsUsed: currentUser.isInitialSaveDone ? currentUser.editsUsed + 1 : 0,
    };
    handleUserChange(updatedUser);

    // Sync to Master Server JSON DB in background
    try {
      fetch('/api/portfolios/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          portfolioData: updatedData,
          tier: currentUser.tier,
        }),
      }).catch((err) => console.warn('Server portfolio sync fallback:', err));
    } catch (_) {}

    // Record revision snapshot
    const updatedRevs = addRevision(updatedData, currentUser.tier);
    setRevisions(updatedRevs);
  };

  const handleRestoreRevision = (rev: PortfolioRevision) => {
    setPortfolio(rev.data);
    savePortfolioForUser(currentUser.id, rev.data);
    setPortfolioVersion((v) => v + 1);
  };

  const handlePrintPdf = () => {
    setPdfExportModalOpen(true);
  };

  const handleExportJson = () => {
    exportPortfolioAsJson(portfolio);
  };

  const handleResetDemo = () => {
    if (!confirmResetPending) {
      setConfirmResetPending(true);
      setTimeout(() => setConfirmResetPending(false), 4000);
      return;
    }
    const demo = resetToDemoPortfolio();
    setPortfolio(demo);
    setPortfolioVersion((v) => v + 1);
    setConfirmResetPending(false);
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
        themeMode === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* 1. Consistent Header across ALL pages with authentic portal view */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        currentUser={currentUser}
        onOpenPricing={() => setPricingModalOpen(true)}
        themeMode={themeMode}
        onToggleTheme={() => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      {/* 2. Main Content Body */}
      <main className="flex-1 w-full">
        {/* VIEW 0: DEDICATED LANDING PAGE (Home) */}
        {currentTab === 'landing' && (
          <LandingPage
            onStartBuilding={() => setCurrentTab('builder')}
            onOpenPricing={() => setPricingModalOpen(true)}
            onOpenTemplates={() => setCurrentTab('templates')}
            onOpenStudentVerify={() => setStudentModalOpen(true)}
            onNavigateToFounder={() => setCurrentTab('founder')}
            onNavigateToJigsy={() => setCurrentTab('jigsy-india')}
            currentTier={currentUser.tier}
            themeMode={themeMode}
          />
        )}

        {/* VIEW 1: DEDICATED JIGSY INDIA PAGE (jigsy.in) */}
        {currentTab === 'jigsy-india' && (
          <JigsyIndiaPage
            themeMode={themeMode}
            onNavigateToBuilder={() => setCurrentTab('builder')}
            onNavigateToFounder={() => setCurrentTab('founder')}
          />
        )}

        {/* VIEW 2: DEDICATED FOUNDER PAGE (jigyasu.jigsy.in) */}
        {currentTab === 'founder' && (
          <FounderPage
            themeMode={themeMode}
            onNavigateToBuilder={() => setCurrentTab('builder')}
            onNavigateToJigsy={() => setCurrentTab('jigsy-india')}
          />
        )}

        {/* VIEW 3: TEMPLATES GALLERY */}
        {currentTab === 'templates' && (
          <TemplatesGallery
            currentTier={currentUser.tier}
            selectedTemplateId={portfolio.selectedTemplateId}
            onSelectTemplate={(templateId) => {
              const updated = { ...portfolio, selectedTemplateId: templateId };
              setPortfolio(updated);
              savePortfolioForUser(currentUser.id, updated);
              setPortfolioVersion((v) => v + 1);
            }}
            onOpenPricing={() => setPricingModalOpen(true)}
            onNavigateToBuilder={() => setCurrentTab('builder')}
            themeMode={themeMode}
          />
        )}

        {/* VIEW 4: PUBLIC SHAREABLE PORTFOLIO VIEW */}
        {currentTab === 'public-view' && (
          <PublicPortfolioView
            portfolio={portfolio}
            tier={currentUser.tier}
            onBackToBuilder={() => setCurrentTab('builder')}
            onPrintPdf={handlePrintPdf}
            onOpenPricing={() => setPricingModalOpen(true)}
          />
        )}

        {/* VIEW 5: PORTFOLIO BUILDER & RESUME EDITOR */}
        {currentTab === 'builder' && (
          <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
            {/* Hero Sub-header */}
            <div className="no-print flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-400 mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
                  FREE FOR STUDENTS &bull; NO HIDDEN CHARGES
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-slate-900 dark:text-white">
                  Jigs Professional Resume &amp; Portfolio Builder
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                  Build verified, ATS-compliant portfolios with clean typography. Free student templates include
                  unlimited PDF downloads.
                </p>
              </div>

              {/* Sub-view toggle & Quick Action buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBuilderSubView('editor')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    builderSubView === 'editor'
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  Editor Form
                </button>
                <button
                  type="button"
                  onClick={() => setBuilderSubView('preview')}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    builderSubView === 'preview'
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-md'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Live Resume View
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('public-view')}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-800/50 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="View standalone public shareable portfolio"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Public View</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                    confirmResetPending
                      ? 'bg-rose-600 text-white border-rose-500 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-800'
                  }`}
                  title={confirmResetPending ? 'Click again to confirm reset to demo data' : 'Reload default sample data'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {confirmResetPending && <span>Confirm Reset?</span>}
                </button>
              </div>
            </div>

            {/* Builder Sub-view content */}
            {builderSubView === 'editor' ? (
              <PortfolioEditor
                key={`${currentUser.id}-${portfolioVersion}`}
                portfolio={portfolio}
                user={currentUser}
                revisions={revisions}
                onSavePortfolio={handleSavePortfolio}
                onRestoreRevision={handleRestoreRevision}
                onOpenPricing={() => setPricingModalOpen(true)}
                onPrintPdf={handlePrintPdf}
                onExportJson={handleExportJson}
              />
            ) : (
              <div className="space-y-6">
                <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
                  <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                    Live Preview &bull; Template #{portfolio.selectedTemplateId} &bull; Tier: {currentUser.tier.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBuilderSubView('editor')}
                      className="px-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-white border border-slate-300 dark:border-slate-700 cursor-pointer"
                    >
                      Back to Editor
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintPdf}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print / Download PDF
                    </button>
                  </div>
                </div>

                <div className="py-2">
                  <ResumeRenderer portfolio={portfolio} tier={currentUser.tier} />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 3. Consistent Footer across ALL pages */}
      <Footer
        onNavigate={setCurrentTab}
        onOpenHostingGuide={() => setHostingGuideOpen(true)}
        onOpenPrivacyPolicy={() => setPrivacyPolicyOpen(true)}
        onOpenTermsOfService={() => setTermsOfServiceOpen(true)}
      />

      {/* 4. Dedicated Isolated Print Container for high-fidelity A4 printing */}
      <div id="jigsy-pdf-print-root" className="hidden print:block bg-white text-black">
        <ResumeRenderer portfolio={portfolio} tier={currentUser.tier} />
      </div>

      {/* 5. Global Interactive Modals */}
      <PdfExportModal
        isOpen={pdfExportModalOpen}
        onClose={() => setPdfExportModalOpen(false)}
        portfolio={portfolio}
        tier={currentUser.tier}
      />

      <PricingModal
        isOpen={pricingModalOpen}
        onClose={() => {
          setPricingModalOpen(false);
          setExternalPaytmReceipt(null);
          setExternalPaytmError('');
          setExternalPaytmTier(null);
        }}
        currentTier={currentUser.tier}
        currentUser={currentUser}
        onSelectTier={handleSelectTier}
        onUserUpdate={handleUserChange}
        onOpenPrivacyPolicy={() => setPrivacyPolicyOpen(true)}
        onOpenTermsOfService={() => setTermsOfServiceOpen(true)}
        externalPaytmReceipt={externalPaytmReceipt}
        externalPaytmError={externalPaytmError}
        externalPaytmTier={externalPaytmTier}
      />

      <PrivacyPolicyModal
        isOpen={privacyPolicyOpen}
        onClose={() => setPrivacyPolicyOpen(false)}
      />

      <TermsOfServiceModal
        isOpen={termsOfServiceOpen}
        onClose={() => setTermsOfServiceOpen(false)}
      />

      <FreeHostingGuideModal
        isOpen={hostingGuideOpen}
        onClose={() => setHostingGuideOpen(false)}
      />

      <DataStorageInspectorModal
        isOpen={storageInspectorOpen}
        onClose={() => setStorageInspectorOpen(false)}
        currentUser={currentUser}
        currentPortfolio={portfolio}
        onSwitchUser={handleUserChange}
        onPortfolioUpdate={(p) => {
          setPortfolio(p);
          savePortfolioForUser(currentUser.id, p);
          setPortfolioVersion((v) => v + 1);
        }}
      />

      <StudentVerificationModal
        isOpen={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        currentUser={currentUser}
        onVerificationComplete={(updatedUser) => {
          // Downgrade protection: Only switch tier to 'free' if the user was on 'free'
          if (currentUser.tier === 'free') {
            handleSelectTier('free');
          }
          handleUserChange(updatedUser);
        }}
      />

      {/* First-visit Client-Side Storage & Cache Consent Banner */}
      <CacheConsentBanner
        onOpenPrivacyPolicy={() => setPrivacyPolicyOpen(true)}
        onOpenTermsOfService={() => setTermsOfServiceOpen(true)}
      />
    </div>
  );
}
