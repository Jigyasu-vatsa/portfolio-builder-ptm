import React, { useState, useEffect } from 'react';
import { HardDrive, FileText, Lock } from 'lucide-react';

interface CacheConsentBannerProps {
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
}

export const CacheConsentBanner: React.FC<CacheConsentBannerProps> = ({
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consentGiven = localStorage.getItem('jigsy_cache_consent');
      if (!consentGiven) {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 800);
        return () => clearTimeout(timer);
      }
    } catch (_) {}
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem('jigsy_cache_consent', 'accepted_' + new Date().toISOString());
    } catch (_) {}
    setIsVisible(false);
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 p-3 sm:p-4 no-print animate-slideUp">
      <div className="max-w-5xl mx-auto bg-white/95 dark:bg-slate-900/98 backdrop-blur-xl border border-cyan-400 dark:border-cyan-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl text-slate-700 dark:text-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30 shrink-0 mt-0.5">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-serif font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Local Browser Storage &amp; Privacy Notice
              </h4>
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 rounded-full">
                Zero Cloud Tracking
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Jigs Portfolio Builder by <strong>JIGSY INDIA</strong> stores your resume drafts, revisions, and weekly pass permissions exclusively inside your local browser cache (<code>localStorage</code>). We do not harvest personal resume documents on commercial servers. Switching browsers or clearing cache requires re-entry or a JSON backup restore.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
              <button
                type="button"
                onClick={onOpenPrivacyPolicy}
                className="text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Privacy Policy (DPDP Act 2023)</span>
              </button>
              <span className="text-slate-400 dark:text-slate-600">&bull;</span>
              <button
                type="button"
                onClick={onOpenTermsOfService}
                className="text-cyan-700 dark:text-cyan-400 hover:text-cyan-600 dark:hover:text-cyan-300 underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3 h-3" />
                <span>Terms of Service</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0 justify-end">
          <button
            type="button"
            onClick={handleDismiss}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Later
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white dark:text-slate-950 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Accept &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
};
