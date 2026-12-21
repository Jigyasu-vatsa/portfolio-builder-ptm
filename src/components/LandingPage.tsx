import React from 'react';
import {
  Sparkles,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Printer,
  Zap,
  Lock,
  Layers,
  Heart,
  Globe,
  Award,
  Eye,
  Download,
  Users,
  Compass,
} from 'lucide-react';
import { SubscriptionTier } from '../types';
import { PLANS_CONFIG, formatInr } from '../utils/tierRules';

interface LandingPageProps {
  onStartBuilding: () => void;
  onOpenPricing: () => void;
  onOpenTemplates: () => void;
  onOpenStudentVerify: () => void;
  onNavigateToFounder: () => void;
  onNavigateToJigsy: () => void;
  currentTier: SubscriptionTier;
  themeMode?: 'dark' | 'light';
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartBuilding,
  onOpenPricing,
  onOpenTemplates,
  onOpenStudentVerify,
  onNavigateToFounder,
  onNavigateToJigsy,
  currentTier,
  themeMode = 'dark',
}) => {
  const isLight = themeMode === 'light';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isLight ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* 1. HERO SECTION */}
      <section
        className={`relative overflow-hidden pt-12 pb-20 px-4 sm:px-6 lg:px-8 border-b ${
          isLight ? 'border-slate-200' : 'border-slate-800/60'
        }`}
      >
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-6xl mx-auto text-center space-y-6">
          {/* Top Mission Pill */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold tracking-wider border shadow-sm transition-transform hover:scale-105 ${
              isLight ? 'bg-emerald-50 border-emerald-300' : 'bg-emerald-500/10 border-emerald-500/30'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
            <span className={isLight ? 'text-emerald-800' : 'text-emerald-300'}>
              OFFERING 100% FREE RESUME TOOLING FOR STUDENTS &bull; NO LOGIN REQUIRED
            </span>
          </div>

          {/* Main Headline */}
          <h1
            className={`text-3xl sm:text-5xl md:text-6xl font-serif font-extrabold tracking-tight leading-tight max-w-4xl mx-auto ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            Empowering Students to Build{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-emerald-500 to-cyan-500">
              Impactful Resumes &amp; Portfolios
            </span>{' '}
            for the World
          </h1>

          {/* Subtitle */}
          <p
            className={`text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed ${
              isLight ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            Build recruiter-approved, ATS-compliant portfolios with zero paywalls. Genuine students qualify for free
            unlimited PDF downloads with instant academic verification. Quick ₹5–₹15 micro-passes for seamless single-browser use.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={onStartBuilding}
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 transition-all shadow-xl shadow-amber-400/20 flex items-center gap-2 cursor-pointer group"
            >
              <span>Open My Portfolio Builder</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={onOpenStudentVerify}
              className={`px-5 py-3.5 rounded-xl font-semibold text-sm border flex items-center gap-2 transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-cyan-800 border-slate-300 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-800/60 shadow-md'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>Verify Student Status (Free)</span>
            </button>

            <button
              type="button"
              onClick={onOpenPricing}
              className={`px-4 py-3.5 rounded-xl font-semibold text-sm border transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                  : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              View Plans (₹5 &bull; ₹10 &bull; ₹15)
            </button>
          </div>

          {/* Trust Badges */}
          <div
            className={`pt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>DPIIT Startup DIPP228528</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>100% Client-End Encrypted Storage</span>
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Zero Account Registration Wall</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. WHY JIGSY IS HOSTING THIS BUILDER (MISSION & IMPACT) */}
      <section
        className={`py-16 px-4 sm:px-6 lg:px-8 border-b transition-colors ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800/80'
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 cols: Corporate Ethos & Student Impact */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono font-bold bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-400 uppercase">
                <Heart className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                <span>Our Founding Mission &bull; JIGSY INDIA</span>
              </div>

              <h2
                className={`text-2xl sm:text-3xl lg:text-4xl font-serif font-extrabold leading-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                Why JIGSY Hosts This Portfolio Builder For Students
              </h2>

              <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Every year, millions of undergraduate students, apprentices, and young engineering aspirants in India and
                worldwide spend hours drafting their resumes on commercial platforms—only to be blocked by unexpected ₹500–₹1,500
                paywalls when attempting to download their finished PDF.
              </p>

              <blockquote
                className={`border-l-4 border-amber-500 pl-4 py-2 my-2 font-serif italic text-sm sm:text-base ${
                  isLight ? 'text-slate-800 bg-amber-50/70' : 'text-amber-200 bg-amber-950/20'
                }`}
              >
                &ldquo;Offering an opportunity to students to build free, quick, ATS-compliant resumes and portfolios to
                make an impact in the world and society.&rdquo;
              </blockquote>

              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                Under the visionary leadership of corporate founder <strong>Mr. Jigyasu Vatsa</strong>, JIGSY INDIA
                (Jigyasu Integrated Global Services Private Limited) committed to democratizing this vital career tooling.
                Through our verified student access program, genuine students receive 100% free portfolio access,
                unlimited PDF generation, and complete client-side data privacy with zero harvesting.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onNavigateToFounder}
                  className={`text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  <span>Meet Founder Mr. Jigyasu Vatsa (jigyasu.jigsy.in)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateToJigsy}
                  className={`text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer ${
                    isLight ? 'text-cyan-700' : 'text-cyan-400'
                  }`}
                >
                  <span>Explore JIGSY Ecosystem (jigsy.in)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right 5 cols: Impact Stat Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800 shadow-lg'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h4 className={`text-lg font-bold font-serif ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  100% Free
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  For students, interns, and early scholars with unlimited PDF exports.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800 shadow-lg'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 flex items-center justify-center mb-3">
                  <Lock className="w-5 h-5" />
                </div>
                <h4 className={`text-lg font-bold font-serif ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Zero Data Leak
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Saved only in your browser cache. Zero server profile tracking.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800 shadow-lg'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 flex items-center justify-center mb-3">
                  <FileText className="w-5 h-5" />
                </div>
                <h4 className={`text-lg font-bold font-serif ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  ATS Compliant
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Structured headers that pass automated corporate applicant filters.
                </p>
              </div>

              <div
                className={`p-5 rounded-2xl border transition-all ${
                  isLight ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800 shadow-lg'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-3">
                  <Zap className="w-5 h-5" />
                </div>
                <h4 className={`text-lg font-bold font-serif ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Micro-Passes
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Single-browser passes at ₹5, ₹10, and ₹15 without login hurdles.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS: 3-STEP WORKFLOW */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <span className={`text-xs font-mono font-bold uppercase tracking-widest block ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
            HOW IT WORKS &bull; INSTANT WORKFLOW
          </span>
          <h2 className={`text-2xl sm:text-4xl font-serif font-extrabold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Build Your Job-Ready Resume in 3 Simple Steps
          </h2>
          <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            No account creation required. Everything happens instantly inside your current browser session.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div
            className={`p-6 rounded-2xl border transition-all relative ${
              isLight ? 'bg-white border-slate-200 shadow-md' : 'bg-slate-900/80 border-slate-800 shadow-xl'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono font-extrabold text-lg flex items-center justify-center mb-4 border border-amber-300 dark:border-amber-500/30">
              1
            </div>
            <h3 className={`text-lg font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Select Your Template
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Choose from 8 distinct corporate, academic, tech-terminal, and minimal designs engineered for readability
              and automated HR tracking.
            </p>
            <div className={`mt-4 pt-3 border-t text-[11px] font-mono ${isLight ? 'border-slate-200 text-cyan-700 font-semibold' : 'border-slate-800/60 text-cyan-400'}`}>
              Free: #1 Clean &bull; Premium: 1-3 &bull; Elite: 1-5
            </div>
          </div>

          {/* Step 2 */}
          <div
            className={`p-6 rounded-2xl border transition-all relative ${
              isLight ? 'bg-white border-slate-200 shadow-md' : 'bg-slate-900/80 border-slate-800 shadow-xl'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 font-mono font-extrabold text-lg flex items-center justify-center mb-4 border border-cyan-300 dark:border-cyan-500/30">
              2
            </div>
            <h3 className={`text-lg font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Fill or Import Details
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Enter education, projects, skills, and work history using live form sections or reload standard demo data in
              one click. Optional AI suggestions on Elite.
            </p>
            <div className={`mt-4 pt-3 border-t text-[11px] font-mono ${isLight ? 'border-slate-200 text-emerald-700 font-semibold' : 'border-slate-800/60 text-emerald-400'}`}>
              JSON Backup &bull; Revision Restore Enabled
            </div>
          </div>

          {/* Step 3 */}
          <div
            className={`p-6 rounded-2xl border transition-all relative ${
              isLight ? 'bg-white border-slate-200 shadow-md' : 'bg-slate-900/80 border-slate-800 shadow-xl'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono font-extrabold text-lg flex items-center justify-center mb-4 border border-emerald-300 dark:border-emerald-500/30">
              3
            </div>
            <h3 className={`text-lg font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Preview &amp; Export PDF
            </h3>
            <p className={`text-xs mt-2 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Inspect formatting with the interactive zoom preview slider (50%–150%). Trigger system print or download a
              standalone HTML resume file instantly.
            </p>
            <div className={`mt-4 pt-3 border-t text-[11px] font-mono ${isLight ? 'border-slate-200 text-purple-700 font-semibold' : 'border-slate-800/60 text-purple-400'}`}>
              Unlimited Downloads on All Tiers
            </div>
          </div>
        </div>
      </section>

      {/* 4. TEMPLATE HIGHLIGHTS REEL */}
      <section
        className={`py-16 px-4 sm:px-6 lg:px-8 border-t border-b transition-colors ${
          isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900/40 border-slate-800'
        }`}
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className={`text-xs font-mono font-bold uppercase tracking-widest block mb-1 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                PROFESSIONAL DESIGNS
              </span>
              <h2 className={`text-2xl sm:text-3xl font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Engineered for Modern Hiring Pipelines
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenTemplates}
              className={`text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              <span>Explore All 8 Templates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1 */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30">
                  Free Student
                </span>
                <h4 className={`text-base font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  #1 Classic Clean
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Academic serif typography, traditional divider rules, and optimal margin density.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBuilding}
                className={`mt-4 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isLight ? 'text-amber-700 hover:text-amber-800' : 'text-amber-400 hover:text-amber-300'
                }`}
              >
                <span>Try Template #1</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Card 2 */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30">
                  Premium
                </span>
                <h4 className={`text-base font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  #2 Minimalist Slate
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Contemporary sans-serif with two-column split for skills and experience.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBuilding}
                className={`mt-4 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isLight ? 'text-amber-700 hover:text-amber-800' : 'text-amber-400 hover:text-amber-300'
                }`}
              >
                <span>Try Template #2</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Card 3 */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30">
                  Premium
                </span>
                <h4 className={`text-base font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  #3 Academic Student
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Collegiate blue headings highlighting Education, GPA/Percentage, and Capstone projects.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBuilding}
                className={`mt-4 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isLight ? 'text-amber-700 hover:text-amber-800' : 'text-amber-400 hover:text-amber-300'
                }`}
              >
                <span>Try Template #3</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Card 4 */}
            <div
              className={`p-4 rounded-xl border flex flex-col justify-between ${
                isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-950 border-slate-800'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30">
                  Elite Tier
                </span>
                <h4 className={`text-base font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  #4 Modern Executive
                </h4>
                <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Executive header banner, amber accents, photo crop attachment, and AI-enhanced bullets.
                </p>
              </div>
              <button
                type="button"
                onClick={onStartBuilding}
                className={`mt-4 text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  isLight ? 'text-amber-700 hover:text-amber-800' : 'text-amber-400 hover:text-amber-300'
                }`}
              >
                <span>Try Template #4</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRICING & MICRO-PASSES OVERVIEW */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <span className={`text-xs font-mono font-bold uppercase tracking-widest block ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
            AFFORDABLE MICRO-PASSES &bull; NO LOGIN HURDLES
          </span>
          <h2 className={`text-2xl sm:text-3xl font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Simple, Transparent Career Subscriptions
          </h2>
          <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            Pay once and unlock instant 1-week single-browser access via Paytm (0% fee Direct UPI, Debit Cards &amp; Netbanking).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Plan 1: Free Student */}
          <div
            className={`p-5 rounded-2xl border flex flex-col justify-between ${
              isLight ? 'bg-white border-slate-200 shadow-md' : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div>
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-500/10 text-cyan-800 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30">
                Free for Students
              </span>
              <h3 className={`text-xl font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Basic / Student
              </h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-2xl font-black font-mono ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>₹0</span>
                <span className={`text-xs ml-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Free for Students</span>
              </div>
              <p className={`text-xs mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                100% Free for genuine students, or ₹5 for a 1-week pass on this browser. Includes 1 standard ATS template and unlimited PDF downloads with JIGSY watermark.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenStudentVerify}
              className="mt-5 w-full py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow cursor-pointer"
            >
              Verify Student Status (Free)
            </button>
          </div>

          {/* Plan 2: Premium */}
          <div
            className={`p-5 rounded-2xl border flex flex-col justify-between ${
              isLight ? 'bg-white border-blue-300 shadow-md ring-1 ring-blue-300' : 'bg-slate-900 border-blue-500/40 ring-1 ring-blue-500/30'
            }`}
          >
            <div>
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border border-blue-300 dark:border-blue-500/30">
                Most Popular
              </span>
              <h3 className={`text-xl font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Premium Plan
              </h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-2xl font-black font-mono ${isLight ? 'text-blue-700' : 'text-blue-400'}`}>₹10</span>
                <span className={`text-xs ml-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>/ 1-week</span>
              </div>
              <p className={`text-xs mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                3 Templates, 2 post-creation revisions, and <strong>no watermark</strong> on your exported resumes.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPricing}
              className="mt-5 w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow cursor-pointer"
            >
              Choose Premium (₹10)
            </button>
          </div>

          {/* Plan 3: Elite */}
          <div
            className={`p-5 rounded-2xl border flex flex-col justify-between ${
              isLight ? 'bg-white border-purple-300 shadow-md ring-1 ring-purple-300' : 'bg-slate-900 border-purple-500/40 ring-1 ring-purple-500/30'
            }`}
          >
            <div>
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30">
                AI Powered
              </span>
              <h3 className={`text-xl font-bold font-serif mt-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Elite Plan
              </h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`text-2xl font-black font-mono ${isLight ? 'text-purple-700' : 'text-purple-400'}`}>₹15</span>
                <span className={`text-xs ml-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>/ 1-week</span>
              </div>
              <p className={`text-xs mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                5 Templates, unlimited edits, unlimited AI suggestions, and 5 revision snapshots on client cache.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPricing}
              className="mt-5 w-full py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white transition-colors shadow cursor-pointer"
            >
              Choose Elite (₹15)
            </button>
          </div>

          {/* Plan 4: Diamond (Available soon) */}
          <div
            className={`p-5 rounded-2xl border flex flex-col justify-between opacity-85 ${
              isLight ? 'bg-slate-100 border-slate-300' : 'bg-slate-950/80 border-slate-800'
            }`}
          >
            <div>
              <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30">
                Available soon
              </span>
              <h3 className={`text-xl font-bold font-serif mt-2 ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                Diamond Plan
              </h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-black text-amber-600 dark:text-amber-500 font-mono">
                  {formatInr(PLANS_CONFIG.diamond.priceInr)}
                </span>
                <span className={`text-xs ml-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  /{PLANS_CONFIG.diamond.durationLabel}
                </span>
              </div>
              <p className={`text-xs mt-2 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                All 8 templates, VIP server backup, custom shareable slug, and expert review.
              </p>
            </div>
            <button
              type="button"
              disabled
              className={`mt-5 w-full py-2.5 rounded-xl text-xs font-bold cursor-not-allowed border ${
                isLight
                  ? 'bg-slate-200 text-amber-800 border-slate-300'
                  : 'bg-slate-800 text-amber-400/80 border-slate-700'
              }`}
            >
              Available soon
            </button>
          </div>
        </div>
      </section>

      {/* 6. CALLOUT: DATA PRIVACY & ZERO-SERVER RETENTION */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div
          className={`p-6 sm:p-8 rounded-3xl border text-center space-y-3 ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-slate-800'
              : 'bg-amber-950/20 border-amber-500/30 text-amber-200'
          }`}
        >
          <div className={`flex items-center justify-center gap-2 font-bold text-xs uppercase font-mono ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
            <ShieldCheck className="w-4 h-4" />
            <span>Important Data Storage Notice</span>
          </div>
          <h3 className={`text-xl font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Zero Server Retention &bull; Use Responsibly
          </h3>
          <p className={`text-xs leading-relaxed max-w-2xl mx-auto ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            JIGSY INDIA does not store your portfolio entries, student ID cards, or uploaded resumes on our server
            databases. All data lives inside your local browser cache. We are not responsible for data loss due to
            browser cache clearing. Please use the <strong>"JSON Backup"</strong> button inside My Portfolio to export
            and keep your offline copy safe!
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartBuilding}
              className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-400/20 cursor-pointer"
            >
              Launch My Portfolio Workspace &rarr;
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
