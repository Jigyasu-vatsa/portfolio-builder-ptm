import React, { useState } from 'react';
import {
  FileCode2,
  CheckCircle2,
  X,
  AlertTriangle,
  Server,
  Cloud,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';

interface FreeHostingGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FreeHostingGuideModal: React.FC<FreeHostingGuideModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const githubActionYaml = `name: Deploy Jigs Portfolio Builder

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Build Production Bundle
        run: npm run build
`;

  const copyYaml = () => {
    navigator.clipboard.writeText(githubActionYaml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative my-8 animate-scaleUp text-slate-800 dark:text-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
              <FileCode2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-emerald-700 dark:text-emerald-400 block">
                TECHNICAL ARCHITECTURE &bull; ZERO-BLOATING DESIGN
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                Platform Architecture &amp; Deployment Reference
              </h2>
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

        {/* Content Body */}
        <div className="space-y-6 text-xs sm:text-sm max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 space-y-2">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Why Zero-DB Client Storage Matters</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Keeping student and early-career resume drafts strictly inside browser localStorage guarantees zero remote storage surcharges, sub-millisecond saves, and absolute DPDP Act 2023 data ownership.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>Unified React SPA + Express API Core</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                The UI compiles cleanly with Vite into static assets while lightweight Express API endpoints handle verified Paytm checksum transaction signing and server-side Gemini resume auto-suggestions safely without exposing API secrets to the browser.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>Architecture Matrix</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Feature</th>
                    <th className="p-3">Legacy Stack</th>
                    <th className="p-3 text-emerald-700 dark:text-emerald-400">Active Production Implementation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900/50">
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">Database Storage</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">Centralized SQL per user draft</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-300">
                      <strong>Client LocalStorage + JSON Backup</strong> (instant, privacy-first, single-browser cache passes)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">PDF / Print Export</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">Heavy headless Python workers</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-300">
                      <strong>Standalone HTML + Isolated A4 CSS Print Engine</strong>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">Weekly Pass Payments (₹5 / ₹10 / ₹15)</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">Manual entry flows</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-300">
                      <strong>Paytm Zero-MDR Gateway</strong> (Direct Account UPI, Domestic Debit Cards, Netbanking) with server-side AES-128-CBC checksum verification &amp; instant 7-day pass receipts
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">Revisions &amp; Edit Quotas</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">Remote SQL revision tables</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-300">
                      <strong>Time-stamped snapshots in LocalStorage</strong> enforcing Free (initial), Premium (2 edits), Elite (unlimited edits &amp; 5 restores)
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">AI Auto-Suggestions</td>
                    <td className="p-3 text-slate-600 dark:text-slate-400">Static templates</td>
                    <td className="p-3 text-emerald-700 dark:text-emerald-300">
                      <strong>Server-Side Gemini API (/api/ai/suggest)</strong> powering tailored Summary, Experience, and Project copy on Elite passes
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cloud className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>CI Build Workflow Template</span>
              </h3>
              <button
                type="button"
                onClick={copyYaml}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy workflow.yml'}</span>
              </button>
            </div>
            <div className="bg-slate-900 dark:bg-slate-950 p-4 rounded-xl border border-slate-700 dark:border-slate-800 font-mono text-xs overflow-x-auto text-emerald-300 max-h-48">
              <pre>{githubActionYaml}</pre>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800/40 space-y-2">
            <div className="flex items-center gap-2 text-cyan-800 dark:text-cyan-400 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Security-First Paytm &amp; AI Gateway Proxy</span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Both the Paytm Merchant Key and the Gemini API key remain strictly isolated inside Express backend environment configuration — zero secrets are ever shipped to the client bundle.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            JIGSY INDIA Corporate Architecture
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold transition-colors cursor-pointer"
          >
            Acknowledge &amp; Continue
          </button>
        </div>
      </div>
    </div>
  );
};
