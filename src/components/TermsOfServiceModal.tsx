import React from 'react';
import { Award, AlertCircle, CheckCircle2, X, ShieldCheck, Scale, HardDrive } from 'lucide-react';

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-3xl w-full p-5 sm:p-8 shadow-2xl relative my-6 animate-scaleUp text-slate-800 dark:text-slate-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900 dark:text-white">
                Terms of Service &amp; Usage Charter
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Jigs Portfolio Builder &bull; Jigyasu Integrated Global Services Private Limited
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-5 text-xs text-slate-700 dark:text-slate-300 pr-2 leading-relaxed">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-500/30 rounded-xl text-amber-900 dark:text-amber-200 text-[11px]">
            Please read these Terms of Service carefully before utilizing Jigs Portfolio Builder. By accessing the
            builder, creating documents, or completing Paytm weekly pass payments, you agree to abide by these terms.
          </div>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              1. Free Student Tier Guidelines
            </h4>
            <p>
              The <strong>Free Student Plan</strong> is provided free of charge for verified students, recent
              graduates, and vocational apprentices to empower rapid career portfolio building.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>Includes full access to <strong>1 standard ATS-optimized template</strong> (#1 Classic Clean) with unlimited high-resolution Print / PDF exports and a non-intrusive student footer watermark.</li>
              <li>Permits initial resume formulation; post-save edits or additional watermark-free templates can be unlocked via ₹10/week Premium or ₹15/week Elite passes.</li>
              <li>Academic status uses client-side blind verification, marking student eligibility locally in your browser cache for 7 days without central tracking.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              2. Weekly Micro-Passes &amp; Template Entitlements
            </h4>
            <p>
              Weekly browser passes unlock additional design templates, AI auto-suggestions, and editing quotas without account signups:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Basic / Student Plan:</strong> ₹5/week single-browser pass for non-students, or <strong>100% FREE for 7 days via Student Verification</strong>. Access to Template #1 with standard watermark.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Premium Plan (₹10/week):</strong> Access to <strong>3 templates</strong> (#1 Classic, #2 Minimalist, #3 Academic), 2 post-save edits, unlimited high-res Print/HTML exports, and zero watermark.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Elite Plan (₹15/week):</strong> Access to <strong>5 custom professional templates</strong> (#1 to #5), unlimited editing, real AI bullet &amp; summary suggestions, photo crop &amp; attachment, and up to 5 revision restores.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Diamond Plan (Available soon):</strong> Upcoming VIP tier with server-side cloud registry synchronization and custom web domain links.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Downgrade Protection:</strong> Active Premium, Elite, and Diamond passes cannot be downgraded to Free if student verification is completed later during your active pass validity.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              3. Local Browser Cache Storage &amp; Single-Browser Bounds
            </h4>
            <p>
              To preserve zero-signup simplicity and eliminate unnecessary server exposure, Basic, Premium, and Elite tiers operate
              exclusively inside your browser&apos;s local storage cache.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>All resume drafts, active weekly pass tokens, revisions, and student status flags for non-Diamond users remain strictly inside the current browser cache (localStorage).</li>
              <li>JIGSY INDIA does not store your drafts on external commercial servers for Basic, Premium, or Elite passes.</li>
              <li>
                <strong className="text-amber-700 dark:text-amber-300">Same-Browser Validity &amp; Switching Browsers:</strong> Weekly passes and saved resume drafts stay tied to the specific browser and device used during checkout or setup. Opening the site in a different browser or incognito window will not automatically carry over cache data, requiring re-entry or importing your exported <strong>&ldquo;JSON Backup&rdquo;</strong> file.
              </li>
              <li>JIGSY INDIA bears zero liability for data or active pass loss caused by manual clearing of browser storage/cache.</li>
              <li>
                <strong>Diamond Plan Cloud Sync (Available soon):</strong> Centralized cloud persistence across devices will become available upon launch of the Diamond tier.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              4. Paytm Zero-MDR Payment Verification &amp; Instant Activation
            </h4>
            <p>
              All payments for 1-week passes and upgraded features are securely processed via the official Paytm Payment Gateway, restricted to 0% MDR modes (Direct Bank Account UPI, Domestic Debit Cards, and Netbanking — excluding Credit Cards and Wallets). Upon server-side Paytm checksum &amp; order status verification, your official receipt is generated and your upgraded tier is unlocked immediately in your local browser cache for 7 days.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              5. Intellectual Property
            </h4>
            <p>
              The user retains full, unencumbered ownership of all resume and career content they author. The JIGSY
              INDIA corporate seal, brand logos, and proprietary template algorithmic layout systems remain the
              exclusive intellectual property of Jigyasu Integrated Global Services Private Limited.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              6. Limitation of Liability
            </h4>
            <p>
              Jigs Portfolio Builder provides formatting, ATS optimization, and portfolio presentation tools. While our
              templates are calibrated for ATS parsing, JIGSY INDIA does not guarantee employment outcomes or interview
              selections.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-3 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Reg. No. U62099BR2025PTC078592 &bull; Darbhanga, Bihar
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
          >
            Agree &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
};
