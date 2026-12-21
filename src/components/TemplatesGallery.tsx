import React from 'react';
import { SubscriptionTier } from '../types';
import { isTemplateAllowed, getAllowedTemplateIds } from '../utils/tierRules';
import { Lock, CheckCircle2, Eye, Sparkles } from 'lucide-react';

interface TemplatesGalleryProps {
  currentTier: SubscriptionTier;
  selectedTemplateId: number;
  onSelectTemplate: (templateId: number) => void;
  onOpenPricing: () => void;
  onNavigateToBuilder: () => void;
  themeMode?: 'dark' | 'light';
}

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  currentTier,
  selectedTemplateId,
  onSelectTemplate,
  onOpenPricing,
  onNavigateToBuilder,
  themeMode = 'dark',
}) => {
  const isLight = themeMode === 'light';
  const templates = [
    {
      id: 1,
      name: 'Classic Clean',
      tier: 'Free Student',
      minTier: 'free',
      description: 'Formal serif typography, traditional academic & corporate divider rules, standard A4 margins.',
      accent: 'border-slate-400 bg-white text-slate-900',
    },
    {
      id: 2,
      name: 'Minimalist Slate',
      tier: 'Premium (₹10/wk)',
      minTier: 'premium',
      description: 'Contemporary sans-serif with subtle slate line accents and compact two-column layout.',
      accent: 'border-cyan-400 bg-slate-50 text-slate-900',
    },
    {
      id: 3,
      name: 'Academic Student',
      tier: 'Premium (₹10/wk)',
      minTier: 'premium',
      description: 'Collegiate blue headings highlighting Education, GPA/Percentage, Capstones, and Certifications.',
      accent: 'border-blue-700 bg-blue-50/50 text-blue-950',
    },
    {
      id: 4,
      name: 'Modern Executive',
      tier: 'Elite (₹15/wk)',
      minTier: 'elite',
      description: 'Deep navy executive header banner, amber dividing accents, refined dual-column leadership polish.',
      accent: 'border-amber-500 bg-slate-900 text-amber-300',
    },
    {
      id: 5,
      name: 'Creative Visual Grid',
      tier: 'Elite (₹15/wk)',
      minTier: 'elite',
      description: 'Vibrant card blocks, colored skill tags, dynamic timeline, and modern visual hierarchy.',
      accent: 'border-purple-400 bg-purple-50 text-purple-950',
    },
    {
      id: 6,
      name: 'Tech Developer Terminal',
      tier: 'Diamond (Available soon)',
      minTier: 'diamond',
      description: 'Monospace hacker terminal aesthetic, CLI bash prompt tags, syntax highlight badges.',
      accent: 'border-emerald-500 bg-slate-950 text-emerald-400 font-mono',
    },
    {
      id: 7,
      name: 'Corporate Navy',
      tier: 'Diamond (Available soon)',
      minTier: 'diamond',
      description: 'Dual-tone luxury navy/gold executive layout, formal serif executive brief, elite corporate styling.',
      accent: 'border-indigo-500 bg-slate-900 text-indigo-200',
    },
    {
      id: 8,
      name: 'Diamond Glassmorphic',
      tier: 'Diamond (Available soon)',
      minTier: 'diamond',
      description: 'Ultra-exclusive dark glassmorphic canvas with gold gradients, verified VIP badge, and high-status aesthetic.',
      accent: 'border-amber-400 bg-gradient-to-tr from-slate-950 to-amber-950/40 text-amber-300',
    },
  ];

  return (
    <div
      className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span
            className={`text-xs font-mono font-bold uppercase tracking-widest block ${
              isLight ? 'text-amber-700' : 'text-amber-400'
            }`}
          >
            PORTFOLIO TEMPLATES GALLERY (8 DISTINCT DESIGNS)
          </span>
          <h1 className={`text-3xl sm:text-4xl font-serif font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Tailored Templates for Every Stage of Your Career
          </h1>
          <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Free Student: 1 core template (#1 Classic Clean) &bull; Premium (₹10/week): 3 templates (#1 to #3) &bull; Elite (₹15/week): 5 templates (#1 to #5) &bull; Diamond (Available soon): All 8 templates with VIP server backup.
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {templates.map((tmpl) => {
            const isUnlocked = isTemplateAllowed(tmpl.id, currentTier);
            const isCurrent = selectedTemplateId === tmpl.id;

            return (
              <div
                key={tmpl.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between transition-all duration-300 relative ${
                  isCurrent
                    ? 'bg-white dark:bg-slate-900 border-amber-500 dark:border-amber-400 ring-2 ring-amber-400/40 shadow-xl'
                    : isUnlocked
                    ? 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-900 opacity-75'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase whitespace-nowrap">
                      Template #{tmpl.id}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${
                        tmpl.minTier === 'free'
                          ? 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-300'
                          : tmpl.minTier === 'premium'
                          ? 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/30 text-blue-800 dark:text-blue-300'
                          : tmpl.minTier === 'elite'
                          ? 'bg-purple-50 dark:bg-purple-500/10 border-purple-300 dark:border-purple-500/30 text-purple-800 dark:text-purple-300'
                          : 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {tmpl.minTier === 'diamond' ? 'Diamond • Soon' : tmpl.tier}
                    </span>
                  </div>

                  {/* Thumbnail / Mini Preview Box */}
                  <div className={`h-32 rounded-xl p-3 border mb-4 flex flex-col justify-between ${tmpl.accent}`}>
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <div className="w-16 h-2 bg-current opacity-70 rounded"></div>
                        <div className="w-24 h-1.5 bg-current opacity-40 rounded"></div>
                      </div>
                      <div className="w-6 h-6 rounded-full bg-current opacity-20"></div>
                    </div>
                    <div className="space-y-1">
                      <div className="w-full h-1.5 bg-current opacity-30 rounded"></div>
                      <div className="w-3/4 h-1.5 bg-current opacity-30 rounded"></div>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">{tmpl.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{tmpl.description}</p>
                </div>

                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 mt-4">
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTemplate(tmpl.id);
                        onNavigateToBuilder();
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isCurrent
                          ? 'bg-amber-400 text-slate-950 shadow-md'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active in Editor</span>
                        </>
                      ) : (
                        <span>Use This Template</span>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenPricing}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{tmpl.minTier === 'diamond' ? 'Available soon' : 'Unlock with Upgrade'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
