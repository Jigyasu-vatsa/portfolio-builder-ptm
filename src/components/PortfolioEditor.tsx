import React, { useState } from 'react';
import {
  PortfolioData,
  UserAccount,
  PortfolioRevision,
} from '../types';
import {
  canEditPortfolio,
  canUseAiSuggestions,
  canUploadProfilePhoto,
  getAllowedTemplateIds,
  isTemplateAllowed,
  PLANS_CONFIG,
} from '../utils/tierRules';
import {
  Save,
  Printer,
  Sparkles,
  History,
  Lock,
  Plus,
  Trash2,
  Upload,
  Download,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Camera,
  Crop,
} from 'lucide-react';
import { ImageCropperModal } from './ImageCropperModal';

interface PortfolioEditorProps {
  portfolio: PortfolioData;
  user: UserAccount;
  revisions: PortfolioRevision[];
  onSavePortfolio: (updated: PortfolioData) => void;
  onRestoreRevision: (rev: PortfolioRevision) => void;
  onOpenPricing: () => void;
  onPrintPdf: () => void;
  onExportJson: () => void;
}

export const PortfolioEditor: React.FC<PortfolioEditorProps> = ({
  portfolio,
  user,
  revisions,
  onSavePortfolio,
  onRestoreRevision,
  onOpenPricing,
  onPrintPdf,
  onExportJson,
}) => {
  const [formData, setFormData] = useState<PortfolioData>(JSON.parse(JSON.stringify(portfolio)));
  const [activeSection, setActiveSection] = useState<
    'personal' | 'about' | 'experience' | 'education' | 'skills' | 'projects' | 'certifications'
  >('personal');
  const [revisionsDrawerOpen, setRevisionsDrawerOpen] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');
  const [statusErrorMsg, setStatusErrorMsg] = useState('');
  const [aiLoadingTarget, setAiLoadingTarget] = useState<string | null>(null);
  const [aiStatusMsg, setAiStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [rawPhotoToCrop, setRawPhotoToCrop] = useState('');

  const editStatus = canEditPortfolio(user.tier, user.editsUsed, user.isInitialSaveDone);
  const aiAllowed = canUseAiSuggestions(user.tier);
  const photoAllowed = canUploadProfilePhoto(user.tier);
  const allowedTemplates = getAllowedTemplateIds(user.tier);

  const handleSave = () => {
    setStatusErrorMsg('');
    if (!editStatus.allowed) {
      setStatusErrorMsg(editStatus.message);
      return;
    }
    onSavePortfolio(formData);
    setSaveSuccessMsg('Portfolio saved successfully! Snapshot captured.');
    setTimeout(() => setSaveSuccessMsg(''), 3000);
  };

  const requestAiSuggestion = async (
    type: 'summary' | 'experience' | 'project',
    targetKey: string,
    targetItem?: {
      title?: string;
      company?: string;
      duration?: string;
      technologies?: string;
      description?: string;
    },
    onApply?: (suggestion: string) => void
  ) => {
    setAiStatusMsg(null);
    if (!aiAllowed) {
      setAiStatusMsg({
        type: 'error',
        text: 'AI Auto-Suggestions are exclusive to the Elite Plan (₹15/week). Upgrade to unlock unlimited AI writing assistance.',
      });
      return;
    }

    setAiLoadingTarget(targetKey);
    try {
      const response = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          tier: user.tier,
          portfolioContext: {
            headline: formData.personal.headline,
            aboutMe: formData.aboutMe,
            skills: formData.skills,
            education: formData.education,
            experience: formData.experience,
          },
          targetItem,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.suggestion) {
        setAiStatusMsg({
          type: 'error',
          text: data.error || 'Unable to generate AI suggestion.',
        });
        return;
      }

      onApply?.(data.suggestion);
      setAiStatusMsg({
        type: 'success',
        text: 'AI suggestion applied cleanly. Remember to click Save Portfolio to preserve changes.',
      });
      setTimeout(() => setAiStatusMsg(null), 4000);
    } catch (err: any) {
      setAiStatusMsg({
        type: 'error',
        text: err?.message || 'Failed to contact AI suggestion engine.',
      });
    } finally {
      setAiLoadingTarget(null);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatusErrorMsg('');
    if (!photoAllowed) {
      setStatusErrorMsg('Profile photo upload is reserved for Elite (₹15/week) and Diamond members. Please upgrade your plan.');
      return;
    }
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setStatusErrorMsg('File size exceeds 5MB limit. Please upload an image under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const raw = reader.result as string;
        setRawPhotoToCrop(raw);
        setCropModalOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedUrl: string) => {
    setFormData((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        profilePhotoUrl: croppedUrl,
      },
    }));
  };

  const inputClass =
    'w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors';

  const nestedInputClass =
    'w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 transition-colors';

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 text-slate-800 dark:text-slate-200">
      {/* Top Status & Quota Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="text-xs uppercase font-mono font-bold text-slate-500 dark:text-slate-400">
              Current Subscription:
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${PLANS_CONFIG[user.tier].accentBg}`}>
              {PLANS_CONFIG[user.tier].name}
            </span>
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {editStatus.allowed ? (
              <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 justify-center md:justify-start">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {editStatus.remaining === 'unlimited'
                    ? 'Unlimited Edits Enabled'
                    : `${editStatus.remaining} edit(s) remaining`}
                </span>
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5 justify-center md:justify-start">
                <Lock className="w-4 h-4" />
                <span>Editing Locked (Plan Quota Exhausted)</span>
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{editStatus.message}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={!editStatus.allowed}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md ${
              editStatus.allowed
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-emerald-500/20'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-300 dark:border-slate-700'
            }`}
          >
            <Save className="w-4 h-4" />
            <span>Save Portfolio</span>
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="px-4 py-2.5 rounded-xl font-semibold text-xs bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 transition-colors shadow-md cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setRevisionsDrawerOpen(true)}
            className="px-3 py-2.5 rounded-xl font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="View past saved snapshots"
          >
            <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Revisions ({revisions.length})</span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="px-3 py-2.5 rounded-xl font-semibold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export full portfolio as JSON backup"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">JSON Backup</span>
          </button>

          {user.tier !== 'diamond' && (
            <button
              type="button"
              onClick={onOpenPricing}
              className="px-3 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 flex items-center gap-1.5 transition-colors shadow-md cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Upgrade Tier</span>
            </button>
          )}
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400 dark:border-emerald-500/50 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {statusErrorMsg && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-400 dark:border-rose-500/50 rounded-xl text-xs text-rose-800 dark:text-rose-300 font-semibold flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusErrorMsg}</span>
          </div>
          <button
            type="button"
            onClick={onOpenPricing}
            className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0 cursor-pointer"
          >
            View Plans
          </button>
        </div>
      )}

      {aiStatusMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border animate-fadeIn ${
            aiStatusMsg.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-300'
              : 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-500/50 text-purple-900 dark:text-purple-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {aiStatusMsg.type === 'success' ? (
              <Sparkles className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-purple-600 dark:text-purple-400" />
            )}
            <span>{aiStatusMsg.text}</span>
          </div>
          {aiStatusMsg.type === 'error' && !aiAllowed && (
            <button
              type="button"
              onClick={onOpenPricing}
              className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] shrink-0 cursor-pointer"
            >
              Upgrade to Elite
            </button>
          )}
        </div>
      )}

      {/* Template Selector Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-xs uppercase font-mono font-bold text-slate-600 dark:text-slate-400">
            Select Active Resume Template ({allowedTemplates.length} Available in Your Tier)
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Free (1) &bull; Premium (1-3) &bull; Elite (1-5) &bull; Diamond (1-8, Available soon)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {[
            { id: 1, name: 'Classic Clean', tierNeeded: 'Free' },
            { id: 2, name: 'Minimal Slate', tierNeeded: 'Premium' },
            { id: 3, name: 'Academic CV', tierNeeded: 'Premium' },
            { id: 4, name: 'Executive Pro', tierNeeded: 'Elite' },
            { id: 5, name: 'Creative Grid', tierNeeded: 'Elite' },
            { id: 6, name: 'Tech Terminal', tierNeeded: 'Available soon' },
            { id: 7, name: 'Corporate Navy', tierNeeded: 'Available soon' },
            { id: 8, name: 'Diamond Glass', tierNeeded: 'Available soon' },
          ].map((tmpl) => {
            const isUnlocked = isTemplateAllowed(tmpl.id, user.tier);
            const isSelected = formData.selectedTemplateId === tmpl.id;

            return (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => {
                  if (isUnlocked) {
                    setFormData((prev) => ({ ...prev, selectedTemplateId: tmpl.id }));
                  } else {
                    onOpenPricing();
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all relative cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-500 dark:border-amber-400 ring-2 ring-amber-400/30'
                    : isUnlocked
                    ? 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    : 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200 dark:border-slate-900 opacity-65'
                }`}
              >
                {!isUnlocked && (
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 absolute top-2 right-2" />
                )}
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block">#{tmpl.id}</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{tmpl.name}</span>
                <span className="text-[9px] text-slate-500 dark:text-slate-400 uppercase font-mono block mt-0.5 truncate">
                  {tmpl.tierNeeded}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Main Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex items-center overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-1.5 gap-1 text-xs font-semibold">
          {[
            { id: 'personal', label: '1. Personal Info' },
            { id: 'about', label: '2. Professional Summary' },
            { id: 'experience', label: '3. Experience' },
            { id: 'education', label: '4. Education' },
            { id: 'skills', label: '5. Skills' },
            { id: 'projects', label: '6. Projects' },
            { id: 'certifications', label: '7. Certifications' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-white dark:bg-slate-800 text-amber-700 dark:text-amber-300 shadow-sm border border-slate-200 dark:border-slate-700 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Section Contents */}
        <div className="p-6">
          {/* 1. PERSONAL INFO */}
          {activeSection === 'personal' && (
            <div className="space-y-4">
              <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                Personal &amp; Contact Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    value={formData.personal.fullName}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, fullName: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Professional Headline / Role
                  </label>
                  <input
                    type="text"
                    value={formData.personal.headline}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, headline: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.personal.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, email: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.personal.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, phone: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Location (City, State, Country)
                  </label>
                  <input
                    type="text"
                    value={formData.personal.location}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, location: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    LinkedIn Profile URL
                  </label>
                  <input
                    type="text"
                    value={formData.personal.linkedin || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, linkedin: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    GitHub / Portfolio Website URL
                  </label>
                  <input
                    type="text"
                    value={formData.personal.github || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal: { ...formData.personal, github: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>

                {/* Profile Photo Uploader */}
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1 flex items-center justify-between">
                    <span>Profile Photo Attachment</span>
                    {!photoAllowed && (
                      <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold uppercase">
                        Elite / Diamond Only
                      </span>
                    )}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {formData.personal.profilePhotoUrl ? (
                      <div className="relative group">
                        <img
                          src={formData.personal.profilePhotoUrl}
                          alt="Profile"
                          className="w-11 h-11 rounded-full object-cover border-2 border-amber-500/80 shadow"
                        />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 border border-slate-300 dark:border-slate-700">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <label
                      onClick={(e) => {
                        if (!photoAllowed) {
                          e.preventDefault();
                          onOpenPricing();
                        }
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer border flex items-center gap-1.5 transition-colors ${
                        photoAllowed
                          ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-800 hover:border-amber-500/50'
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        disabled={!photoAllowed}
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload New Photo</span>
                    </label>

                    {formData.personal.profilePhotoUrl && photoAllowed && (
                      <button
                        type="button"
                        onClick={() => {
                          setRawPhotoToCrop(formData.personal.profilePhotoUrl || '');
                          setCropModalOpen(true);
                        }}
                        className="px-2.5 py-2 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1 transition-colors"
                        title="Re-crop and zoom active photo"
                      >
                        <Crop className="w-3.5 h-3.5" />
                        <span>Re-Crop</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ABOUT ME / SUMMARY */}
          {activeSection === 'about' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Professional Summary
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    A compelling 3-4 sentence overview of your capabilities and accomplishments.
                  </p>
                </div>

                {/* Real Gemini AI Assistant Button */}
                <button
                  type="button"
                  onClick={() =>
                    requestAiSuggestion('summary', 'summary', undefined, (text) => {
                      setFormData((prev) => ({ ...prev, aboutMe: text }));
                    })
                  }
                  disabled={aiLoadingTarget === 'summary'}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    aiAllowed
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md shadow-purple-500/20'
                      : 'bg-purple-50 dark:bg-slate-800 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30 hover:bg-purple-100 dark:hover:bg-slate-700'
                  }`}
                  title={aiAllowed ? 'Generate tailored summary with AI' : 'Requires Elite (₹15/week) tier'}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-300" />
                  <span>{aiLoadingTarget === 'summary' ? 'Generating AI Draft...' : 'AI Auto-Suggest'}</span>
                  {!aiAllowed && <Lock className="w-3 h-3 text-amber-600 dark:text-amber-400 ml-0.5" />}
                </button>
              </div>

              <textarea
                rows={5}
                value={formData.aboutMe}
                onChange={(e) => setFormData({ ...formData, aboutMe: e.target.value })}
                placeholder="Write an impactful overview of your skills, background, and career goals..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 leading-relaxed"
              ></textarea>
            </div>
          )}

          {/* 3. EXPERIENCE */}
          {activeSection === 'experience' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Work Experience &amp; Internships
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    List full-time jobs, apprenticeships, and freelance work.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      experience: [
                        ...formData.experience,
                        {
                          id: `exp-${Date.now()}`,
                          title: 'Software Developer',
                          company: 'Company Name',
                          duration: '2024 - Present',
                          description: 'Engineered responsive interfaces and integrated REST APIs.',
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Add Position
                </button>
              </div>

              <div className="space-y-4">
                {formData.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-3"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">
                        Position #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            requestAiSuggestion(`exp-${exp.id}` as any, `exp-${exp.id}`, {
                              title: exp.title,
                              company: exp.company,
                              duration: exp.duration,
                              description: exp.description,
                            }, (text) => {
                              setFormData((prev) => {
                                const updated = [...prev.experience];
                                if (updated[idx]) updated[idx] = { ...updated[idx], description: text };
                                return { ...prev, experience: updated };
                              });
                            })
                          }
                          disabled={aiLoadingTarget === `exp-${exp.id}`}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            aiAllowed
                              ? 'bg-purple-600 hover:bg-purple-500 text-white'
                              : 'bg-purple-50 dark:bg-slate-800 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>{aiLoadingTarget === `exp-${exp.id}` ? 'Refining...' : 'AI Enhance'}</span>
                          {!aiAllowed && <Lock className="w-2.5 h-2.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              experience: formData.experience.filter((item) => item.id !== exp.id),
                            })
                          }
                          className="text-rose-600 dark:text-rose-400 hover:text-rose-500 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Job Title</label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => {
                            const updated = [...formData.experience];
                            updated[idx].title = e.target.value;
                            setFormData({ ...formData, experience: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Company / Organization</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const updated = [...formData.experience];
                            updated[idx].company = e.target.value;
                            setFormData({ ...formData, experience: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Duration (e.g. 2022 - Present)</label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={(e) => {
                            const updated = [...formData.experience];
                            updated[idx].duration = e.target.value;
                            setFormData({ ...formData, experience: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 mb-1">
                        Key Responsibilities &amp; Achievements
                      </label>
                      <textarea
                        rows={2}
                        value={exp.description}
                        onChange={(e) => {
                          const updated = [...formData.experience];
                          updated[idx].description = e.target.value;
                          setFormData({ ...formData, experience: updated });
                        }}
                        className={`${nestedInputClass} leading-relaxed`}
                      ></textarea>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. EDUCATION */}
          {activeSection === 'education' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Education &amp; Degrees
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Undergraduate, High School, or Diploma programs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      education: [
                        ...formData.education,
                        {
                          id: `edu-${Date.now()}`,
                          degree: 'B.Tech / Degree',
                          institution: 'University / Institute',
                          duration: '2020 - 2024',
                          score: '8.5 CGPA',
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Add Education
                </button>
              </div>

              <div className="space-y-4">
                {formData.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">
                        Degree #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            education: formData.education.filter((item) => item.id !== edu.id),
                          })
                        }
                        className="text-rose-600 dark:text-rose-400 hover:text-rose-500 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Degree / Course</label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].degree = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">School / University</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].institution = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Duration</label>
                        <input
                          type="text"
                          value={edu.duration}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].duration = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">CGPA / Score</label>
                        <input
                          type="text"
                          value={edu.score || ''}
                          onChange={(e) => {
                            const updated = [...formData.education];
                            updated[idx].score = e.target.value;
                            setFormData({ ...formData, education: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. SKILLS */}
          {activeSection === 'skills' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Skills &amp; Technologies
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Technical languages, frameworks, tools, and soft skills.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      skills: [
                        ...formData.skills,
                        { id: `sk-${Date.now()}`, name: 'New Skill', category: 'technical', level: 'Intermediate' },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Add Skill
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {formData.skills.map((skill, idx) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) => {
                        const updated = [...formData.skills];
                        updated[idx].name = e.target.value;
                        setFormData({ ...formData, skills: updated });
                      }}
                      className="bg-transparent text-slate-900 dark:text-white font-medium focus:outline-none w-full"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          skills: formData.skills.filter((item) => item.id !== skill.id),
                        })
                      }
                      className="text-slate-500 hover:text-rose-500 ml-2 cursor-pointer"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. PROJECTS */}
          {activeSection === 'projects' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Engineering &amp; Research Projects
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Highlight capstones, algorithmic experiments, and web apps.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      projects: [
                        ...formData.projects,
                        {
                          id: `proj-${Date.now()}`,
                          title: 'New Project',
                          technologies: 'React, Node.js',
                          description: 'Developed an innovative prototype with responsive design.',
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Add Project
                </button>
              </div>

              <div className="space-y-4">
                {formData.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-3"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">
                        Project #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            requestAiSuggestion('project', `proj-${proj.id}`, {
                              title: proj.title,
                              technologies: proj.technologies,
                              description: proj.description,
                            }, (text) => {
                              setFormData((prev) => {
                                const updated = [...prev.projects];
                                if (updated[idx]) updated[idx] = { ...updated[idx], description: text };
                                return { ...prev, projects: updated };
                              });
                            })
                          }
                          disabled={aiLoadingTarget === `proj-${proj.id}`}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            aiAllowed
                              ? 'bg-purple-600 hover:bg-purple-500 text-white'
                              : 'bg-purple-50 dark:bg-slate-800 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>{aiLoadingTarget === `proj-${proj.id}` ? 'Refining...' : 'AI Enhance'}</span>
                          {!aiAllowed && <Lock className="w-2.5 h-2.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              projects: formData.projects.filter((item) => item.id !== proj.id),
                            })
                          }
                          className="text-rose-600 dark:text-rose-400 hover:text-rose-500 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Project Title</label>
                        <input
                          type="text"
                          value={proj.title}
                          onChange={(e) => {
                            const updated = [...formData.projects];
                            updated[idx].title = e.target.value;
                            setFormData({ ...formData, projects: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 dark:text-slate-400 mb-1">Technologies Used</label>
                        <input
                          type="text"
                          value={proj.technologies}
                          onChange={(e) => {
                            const updated = [...formData.projects];
                            updated[idx].technologies = e.target.value;
                            setFormData({ ...formData, projects: updated });
                          }}
                          className={nestedInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 mb-1">
                        Project Description &amp; Results
                      </label>
                      <textarea
                        rows={2}
                        value={proj.description}
                        onChange={(e) => {
                          const updated = [...formData.projects];
                          updated[idx].description = e.target.value;
                          setFormData({ ...formData, projects: updated });
                        }}
                        className={`${nestedInputClass} leading-relaxed`}
                      ></textarea>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. CERTIFICATIONS */}
          {activeSection === 'certifications' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                    Certifications &amp; Awards
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Industry credentials, course certifications, and honors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      certifications: [
                        ...formData.certifications,
                        {
                          id: `cert-${Date.now()}`,
                          name: 'AWS Certified Cloud Practitioner',
                          issuer: 'Amazon Web Services',
                          issueDate: '2024',
                        },
                      ],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Add Certification
                </button>
              </div>

              <div className="space-y-3">
                {formData.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between gap-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                      <input
                        type="text"
                        placeholder="Certification Name"
                        value={cert.name}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].name = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className={nestedInputClass}
                      />
                      <input
                        type="text"
                        placeholder="Issuing Authority"
                        value={cert.issuer}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].issuer = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className={nestedInputClass}
                      />
                      <input
                        type="text"
                        placeholder="Year / Date"
                        value={cert.issueDate || ''}
                        onChange={(e) => {
                          const updated = [...formData.certifications];
                          updated[idx].issueDate = e.target.value;
                          setFormData({ ...formData, certifications: updated });
                        }}
                        className={nestedInputClass}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          certifications: formData.certifications.filter((item) => item.id !== cert.id),
                        })
                      }
                      className="text-rose-600 dark:text-rose-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Revisions Drawer Modal */}
      {revisionsDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 dark:bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-scaleUp text-slate-800 dark:text-slate-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-serif font-bold text-slate-900 dark:text-white">
                  Portfolio Revision Snapshots
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Restore any previous version saved on this machine &bull; Plan Limit: {PLANS_CONFIG[user.tier].revisionsLimit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRevisionsDrawerOpen(false)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {revisions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-600 dark:text-slate-400">
                No past revisions saved yet. Saving changes will automatically record a snapshot here based on your plan
                quota.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-mono text-cyan-700 dark:text-cyan-400 font-bold">
                        Revision #{rev.revisionNumber}
                      </span>
                      <div className="text-slate-800 dark:text-slate-300 font-medium truncate">{rev.summary}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {new Date(rev.timestamp).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onRestoreRevision(rev);
                        setFormData(JSON.parse(JSON.stringify(rev.data)));
                        setRevisionsDrawerOpen(false);
                      }}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Image Cropper Modal */}
      <ImageCropperModal
        isOpen={cropModalOpen}
        imageSrc={rawPhotoToCrop}
        onClose={() => setCropModalOpen(false)}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
};
