import React from 'react';
import {
  Award,
  BookOpen,
  Code,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Sparkles,
  FileText,
  CheckCircle2,
  Share2,
  Linkedin,
  Github,
} from 'lucide-react';

interface FounderPageProps {
  onNavigateToBuilder: () => void;
  onNavigateToJigsy: () => void;
  themeMode?: 'dark' | 'light';
}

export const FounderPage: React.FC<FounderPageProps> = ({
  onNavigateToBuilder,
  onNavigateToJigsy,
  themeMode = 'dark',
}) => {
  const isLight = themeMode === 'light';
  return (
    <div
      className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300 ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Sub-header badge */}
        <div
          className={`flex flex-wrap items-center justify-between gap-4 border-b pb-4 ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}
        >
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 text-xs font-mono font-bold rounded-full border ${
              isLight
                ? 'text-purple-700 bg-purple-50 border-purple-200'
                : 'text-purple-300 bg-purple-950/60 border-purple-800/60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
            PORTAL: jigyasu.jigsy.in &bull; FOUNDER &amp; CHAIRPERSON PROFILE
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateToJigsy}
              className={`text-xs transition-colors ${
                isLight ? 'text-slate-600 hover:text-cyan-600' : 'text-slate-400 hover:text-cyan-400'
              }`}
            >
              &larr; Back to JIGSY INDIA Ecosystem
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden transition-colors ${
            isLight
              ? 'bg-white border-slate-200 text-slate-900'
              : 'bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/60 border-slate-800 text-slate-100'
          }`}
        >
          {/* Subtle Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

          {/* Left Avatar / Corporate Seal */}
          <div className="lg:col-span-4 flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full p-2 bg-gradient-to-tr from-amber-400 via-purple-500 to-cyan-400 shadow-2xl">
                <img
                  src="/assets/aistudio/image_bf221e9d.png"
                  alt="Mr. Jigyasu Vatsa, Founder & Chairperson"
                  className="w-full h-full object-cover rounded-full shadow-inner"
                />
              </div>
              <span className="absolute bottom-2 right-2 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-slate-950 rounded-full shadow-lg">
                Founder
              </span>
            </div>

            <div>
              <h2 className={`text-2xl font-serif font-black ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Mr. Jigyasu Vatsa
              </h2>
              <p className={`text-xs font-bold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
                Founder, Developer &amp; Chairperson, JIGSY INDIA
              </p>
              <p className={`text-[11px] mt-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                Darbhanga, Bihar &bull; Springer Nature Author
              </p>
            </div>

            {/* Social / Direct coordinates */}
            <div className="flex items-center gap-2 pt-1">
              <a
                href="mailto:jigsy25@gmail.com"
                className={`p-2 rounded-lg transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="tel:+919431400022"
                className={`p-2 rounded-lg transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title="Phone"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className={`p-2 rounded-lg transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-blue-600 hover:text-white text-blue-600'
                    : 'bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white'
                }`}
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className={`p-2 rounded-lg transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white'
                }`}
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Bio & Core Mandate */}
          <div className="lg:col-span-8 space-y-5">
            <div>
              <span
                className={`text-[11px] uppercase font-mono tracking-widest font-bold block mb-1 ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                VISIONARY &bull; RESEARCHER &bull; ARCHITECT
              </span>
              <h1
                className={`text-3xl sm:text-4xl font-serif font-extrabold leading-tight ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                Pioneering Heuristic Architectures &amp; Empowering Next-Gen Engineers
              </h1>
            </div>

            <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Mr. Jigyasu Vatsa is an Indian software engineer, academic author, and corporate founder with deep
              specialization in high-concurrency algorithmic heuristics, distributed database isolation, and circular
              economy resource redistribution models.
            </p>

            <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              Driven by the philosophical ethos of{' '}
              <em className={`font-semibold ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
                &ldquo;Adaptive ethical interpersonal collaborative commitment to excellence&rdquo;
              </em>
              , he created JIGSY INDIA to unite commercial IT engineering with youth mentorship and academic textbook
              publishing, eliminating unnecessary paywalls for student portfolio creation.
            </p>

            {/* Credential Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div
                className={`p-3 rounded-xl flex items-start gap-2.5 border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800'
                    : 'bg-slate-950/80 border-slate-800 text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Global ISBN Author
                  </h4>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    "Mastering DSA Without Fear" (Amazon published)
                  </p>
                </div>
              </div>

              <div
                className={`p-3 rounded-xl flex items-start gap-2.5 border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800'
                    : 'bg-slate-950/80 border-slate-800 text-white'
                }`}
              >
                <Award className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Springer Nature
                  </h4>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Published Research on Priority Decay Allocation
                  </p>
                </div>
              </div>

              <div
                className={`p-3 rounded-xl flex items-start gap-2.5 border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800'
                    : 'bg-slate-950/80 border-slate-800 text-white'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className={`text-xs font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Capstone Co-Guide
                  </h4>
                  <p className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    Guiding B.Tech final-year major engineering projects
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onNavigateToBuilder}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors shadow-lg shadow-amber-400/20"
              >
                Experience Jigs Portfolio Builder &rarr;
              </button>
              <a
                href="mailto:jigsy25@gmail.com?subject=Consultation%20with%20Mr.%20Jigyasu%20Vatsa"
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                Book Research / Capstone Advisory
              </a>
            </div>
          </div>
        </div>

        {/* Core Pillars & Scholarly Work */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Key Research & Inventions */}
          <div
            className={`border rounded-2xl p-6 space-y-4 transition-colors ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm text-slate-900'
                : 'bg-slate-900/80 border-slate-800 text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5 text-blue-500">
              <Code className="w-5 h-5" />
              <h3 className={`text-lg font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Foundational Research &amp; Inventions
              </h3>
            </div>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              Spearheading active algorithmic initiatives within the JIGSY R&amp;D division:
            </p>
            <ul className="space-y-3 text-xs">
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Priority-Based Decay Allocation Heuristics:
                  </strong>
                  Mathematical formulation for dynamic resource routing published in Springer Nature proceedings.
                </div>
              </li>
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    High-Concurrency Database Isolation (Tatkal Engine):
                  </strong>
                  Zero-deadlock distributed row-locking simulations handling high spikes without starvation.
                </div>
              </li>
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Cryptographic Supply Verification:
                  </strong>
                  Tamper-resistant supply line verification ensuring authentic product traceability.
                </div>
              </li>
            </ul>
          </div>

          {/* Card 2: Educational Publications & Youth Empowerment */}
          <div
            className={`border rounded-2xl p-6 space-y-4 transition-colors ${
              isLight
                ? 'bg-white border-slate-200 shadow-sm text-slate-900'
                : 'bg-slate-900/80 border-slate-800 text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5 text-purple-500">
              <BookOpen className="w-5 h-5" />
              <h3 className={`text-lg font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Authoring &amp; Mentorship
              </h3>
            </div>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              Creating accessible technical literature and cultivating the next generation of engineers through JIGSY
              DigiTech and JIGSY Youth:
            </p>
            <ul className="space-y-3 text-xs">
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    "Mastering DSA Without Fear" (ISBN Registered):
                  </strong>
                  Pedagogical textbook decomposing complex Dynamic Programming, Graph Theory, and Tree traversal for
                  undergraduate students without mathematical anxiety.
                </div>
              </li>
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Student Developer Apprenticeships:
                  </strong>
                  Mentoring undergraduates in real Git branching, CI/CD pipelines, and Python/React full-stack
                  production systems.
                </div>
              </li>
              <li
                className={`flex items-start gap-2 p-3 rounded-xl border transition-colors ${
                  isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700'
                    : 'bg-slate-950 border-slate-850 text-slate-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <strong className={`block ${isLight ? 'text-slate-900' : 'text-white'}`}>
                    Democratic Portfolio Tooling:
                  </strong>
                  Committed to keeping baseline professional resume templates 100% free with unlimited downloads for
                  students.
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
