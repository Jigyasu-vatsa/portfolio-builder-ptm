import React from 'react';
import { ShieldCheck, Lock, FileText, X, Globe, Database, UserCheck } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-3xl w-full p-5 sm:p-8 shadow-2xl relative my-6 animate-scaleUp text-slate-800 dark:text-slate-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900 dark:text-white">
                Privacy Policy &amp; Data Protection Charter
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Jigyasu Integrated Global Services Private Limited &bull; CIN: U62099BR2025PTC078592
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

        {/* Policy Body */}
        <div className="flex-1 overflow-y-auto space-y-5 text-xs text-slate-700 dark:text-slate-300 pr-2 leading-relaxed">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-500/30 rounded-xl text-emerald-900 dark:text-emerald-200 text-[11px]">
            <strong>Commitment to User Data Privacy:</strong> In strict alignment with the Indian Information Technology
            Act 2000 and the Digital Personal Data Protection Act (DPDP Act 2023), JIGSY INDIA operates on a
            zero-data-monetization policy. Your career documents and personal data are strictly yours.
          </div>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              1. Information We Collect
            </h4>
            <p>
              When you use Jigs Portfolio Builder, we collect only information necessary to generate your resume,
              verify student status locally, and process Paytm 0% fee weekly pass upgrades:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Personal &amp; Contact Details:</strong> Full name, email address,
                phone number, location, and professional headline.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Professional Records:</strong> Work experience, education history,
                technical skills, certifications, and portfolio projects.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Student Verification Data:</strong> College/university name,
                registration number, degree, and optional student ID card (for 7-day Free Student Scholar passes).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-200">Payment Reference Metadata:</strong> Paytm transaction IDs,
                order references, payment mode, and transaction timestamps for statutory GST and receipt verification. We do not store card numbers or UPI PINs.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              2. Client-End Local Storage &amp; Zero Server Exposure
            </h4>
            <p>
              Your active resume data, revisions, and personal details are held directly in your browser&apos;s
              local cache (localStorage). To ensure 100% data confidentiality and honor zero-tracking privacy:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
              <li>JIGSY INDIA does not retain or profile resume documents of Basic, Premium, or Elite users on company servers.</li>
              <li>Student eligibility uses privacy-preserving blind verification purely on the client side without uploading student ID records to company databases, granting a 7-day scholar mark in local cache.</li>
              <li>Your documents cannot be exposed in any server data leak because your resume drafts stay on your own browser.</li>
              <li>
                <strong className="text-amber-700 dark:text-amber-300">Client Cache Responsibility:</strong> Users should maintain portable backups using the <strong>&ldquo;JSON Backup&rdquo;</strong> button. JIGSY INDIA is not responsible for data loss caused by clearing browser cache or switching between devices/browsers.
              </li>
              <li>
                <strong>Diamond Plan Cloud Registry (Available soon):</strong> Once released, Diamond Plan subscribers will gain optional server cloud persistence.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              3. No Commercial Data Sharing
            </h4>
            <p>
              JIGSY INDIA does not sell, lease, or monetize your resume data, contact numbers, or academic records to
              third-party recruiters, advertisers, or data brokers.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              4. Data Portability &amp; Right to Erasure
            </h4>
            <p>
              Under Section 12 of the DPDP Act 2023, you maintain complete ownership over your data. You may download
              your complete portfolio backup as a JSON file at any time, or reset your records to default demo status.
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              5. Grievance Officer &amp; Regulatory Contacts
            </h4>
            <p>
              For privacy inquiries, data rectification, or grievance redressal, contact our Data Protection Officer:
            </p>
            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-mono space-y-0.5">
              <div><strong>Grievance Officer:</strong> Mr. Jigyasu Vatsa (Director)</div>
              <div><strong>Company:</strong> Jigyasu Integrated Global Services Private Limited</div>
              <div><strong>Corporate Coordinates:</strong> Darbhanga, Bihar, India</div>
              <div><strong>Email:</strong> jigsy25@gmail.com | <strong>Phone:</strong> +91 94314 00022</div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-3 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Last Updated: November 2026 &bull; Compliant with DPDP Act 2023
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white transition-colors cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
