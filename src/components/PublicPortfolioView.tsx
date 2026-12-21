import React, { useState } from 'react';
import { PortfolioData, SubscriptionTier } from '../types';
import { ResumeRenderer } from './templates/ResumeRenderer';
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  Printer,
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  Download,
} from 'lucide-react';

interface PublicPortfolioViewProps {
  portfolio: PortfolioData;
  tier: SubscriptionTier;
  onBackToBuilder: () => void;
  onPrintPdf: () => void;
  onOpenPricing: () => void;
}

export const PublicPortfolioView: React.FC<PublicPortfolioViewProps> = ({
  portfolio,
  tier,
  onBackToBuilder,
  onPrintPdf,
  onOpenPricing,
}) => {
  const [copied, setCopied] = useState(false);
  const shareableUrl = `https://jigsy.in/portfolio/${portfolio.userSlug || 'developer'}`;
  const isDiamond = tier === 'diamond';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6 transition-colors">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Control Bar (Hidden during print) */}
        <div className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToBuilder}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 transition-colors cursor-pointer"
              title="Return to Editor"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 dark:text-slate-400 block">
                PUBLIC PORTFOLIO SHARE VIEW
              </span>
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{portfolio.personal.fullName}&apos;s Live Portfolio</span>
                {isDiamond && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40">
                    Diamond VIP Link
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Share Link Button */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Share Link'}</span>
            </button>

            {/* Print / Export Button */}
            <button
              type="button"
              onClick={onPrintPdf}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 transition-colors shadow-md cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        {/* Diamond Custom Link Banner */}
        {!isDiamond && (
          <div className="no-print p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-500/40 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                Want a custom domain slug like{' '}
                <code className="font-mono text-slate-900 dark:text-white font-bold">
                  jigsy.in/portfolio/{portfolio.userSlug}
                </code>
                ? Coming with the Diamond Plan (Available soon).
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenPricing}
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-lg shrink-0 transition-colors cursor-pointer"
            >
              View Plans
            </button>
          </div>
        )}

        {/* The Live Rendered Resume */}
        <div className="py-2">
          <ResumeRenderer portfolio={portfolio} tier={tier} />
        </div>
      </div>
    </div>
  );
};
