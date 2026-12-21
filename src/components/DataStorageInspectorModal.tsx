import React, { useState } from 'react';
import { UserAccount, PortfolioData } from '../types';
import { getStorageDiagnostics } from '../utils/storage';
import {
  Database,
  HardDrive,
  Download,
  CheckCircle2,
  X,
  Code,
} from 'lucide-react';

interface DataStorageInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  currentPortfolio: PortfolioData;
  onSwitchUser: (user: UserAccount) => void;
  onPortfolioUpdate: (portfolio: PortfolioData) => void;
}

export const DataStorageInspectorModal: React.FC<DataStorageInspectorModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  currentPortfolio,
}) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'raw-data'>('architecture');
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const diagnostics = getStorageDiagnostics();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative my-8 text-slate-800 dark:text-slate-200 animate-scaleUp">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-300 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-cyan-700 dark:text-cyan-400 block">
                STORAGE DIAGNOSTICS &bull; CLIENT-SIDE PERSISTENCE
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                Local Browser Cache &amp; Portfolio Storage Inspector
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

        {statusMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/50 text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Tab switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-6 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'architecture'
                ? 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span>Storage Architecture &amp; Diagnostics</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('raw-data')}
            className={`px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'raw-data'
                ? 'bg-purple-50 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-500/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Filled Details Raw JSON</span>
          </button>
        </div>

        {/* TAB 1: ARCHITECTURE EXPLANATION */}
        {activeTab === 'architecture' && (
          <div className="space-y-6 text-xs sm:text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-cyan-700 dark:text-cyan-400 font-bold block">
                  1. Active Browser Session &amp; Tier Entitlement
                </span>
                <h4 className="text-slate-900 dark:text-white font-bold text-sm">Where Weekly Passes Live</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Your active weekly pass tier (<strong>Free Student / ₹5 Basic / ₹10 Premium / ₹15 Elite</strong>), student verification flags, and edit quotas live locally inside HTML5 Web Storage without requiring external account login.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold block">
                  2. Filled Resume &amp; Portfolio Data
                </span>
                <h4 className="text-slate-900 dark:text-white font-bold text-sm">Where Portfolio Content Lives</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  All filled resume details (personal info, headline, experience, education, skills, projects, photo URL)
                  are stored under <code>jigsy_portfolios_table_v2</code>. Revisions are saved under <code>jigsy_revisions_table_v2</code>.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-900 pb-2">
                <span>Storage Engine:</span>
                <span className="text-cyan-700 dark:text-cyan-400 font-bold">{diagnostics.storageMechanism}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-900 pb-2">
                <span>Active Domain:</span>
                <span className="text-slate-900 dark:text-white">{diagnostics.storageLocation}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-900 pb-2">
                <span>Active Tier &amp; Quota:</span>
                <span className="text-amber-700 dark:text-amber-300 font-bold">
                  {currentUser.tier.toUpperCase()} ({currentUser.editsUsed} edits recorded)
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span>Storage Footprint:</span>
                <span className="text-slate-700 dark:text-slate-300">{(diagnostics.approxStorageBytes / 1024).toFixed(2)} KB used</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-blue-800 dark:text-blue-300">Portable &amp; Privacy-First:</strong> Keeping drafts purely client-side guarantees zero remote storage cost and complete DPDP Act compliance. Click <strong>Export JSON</strong> anytime to move your portfolio cleanly across devices.
            </div>
          </div>
        )}

        {/* TAB 2: FILLED DETAILS RAW JSON */}
        {activeTab === 'raw-data' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <p className="text-slate-600 dark:text-slate-400">
                Live JSON representation of the currently loaded resume and portfolio data in memory:
              </p>
              <button
                type="button"
                onClick={() => {
                  const dataStr =
                    'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(currentPortfolio, null, 2));
                  const a = document.createElement('a');
                  a.href = dataStr;
                  a.download = `${currentPortfolio.userSlug || 'portfolio'}-raw-export.json`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  setStatusMsg('Portfolio JSON backup exported.');
                  setTimeout(() => setStatusMsg(''), 2500);
                }}
                className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>

            <div className="bg-slate-900 dark:bg-slate-950 p-4 rounded-2xl border border-slate-700 dark:border-slate-800 font-mono text-[11px] text-cyan-300 max-h-80 overflow-y-auto">
              <pre>{JSON.stringify(currentPortfolio, null, 2)}</pre>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 mt-6 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
          <span>JIGSY INDIA Client Storage Inspector</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
