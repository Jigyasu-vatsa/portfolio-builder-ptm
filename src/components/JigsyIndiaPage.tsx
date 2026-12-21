import React, { useState } from 'react';
import { JIGSY_VERTICALS } from '../data/verticals';
import { CorporateVertical } from '../types';
import {
  Shield,
  ExternalLink,
  Mail,
  Phone,
  Building2,
  Atom,
  BookOpen,
  Scale,
  Code,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FileText,
  Users,
  Search,
} from 'lucide-react';

interface JigsyIndiaPageProps {
  onNavigateToBuilder: () => void;
  onNavigateToFounder: () => void;
  themeMode?: 'dark' | 'light';
}

export const JigsyIndiaPage: React.FC<JigsyIndiaPageProps> = ({
  onNavigateToBuilder,
  onNavigateToFounder,
  themeMode = 'dark',
}) => {
  const isLight = themeMode === 'light';
  const [selectedVertical, setSelectedVertical] = useState<CorporateVertical | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const getVerticalIcon = (name: string) => {
    switch (name) {
      case 'Atom':
        return <Atom className="w-6 h-6 text-blue-500" />;
      case 'BookOpen':
        return <BookOpen className="w-6 h-6 text-purple-500" />;
      case 'Scale':
        return <Scale className="w-6 h-6 text-amber-500" />;
      case 'Code':
        return <Code className="w-6 h-6 text-emerald-500" />;
      case 'GraduationCap':
        return <GraduationCap className="w-6 h-6 text-rose-500" />;
      case 'Sparkles':
      default:
        return <Sparkles className="w-6 h-6 text-cyan-500" />;
    }
  };

  const filteredVerticals = JIGSY_VERTICALS.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.divisionTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.focusArea.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Hero Section matching official portal screenshot */}
      <section
        className={`relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b transition-colors ${
          isLight
            ? 'bg-gradient-to-b from-white via-slate-50 to-slate-100 border-slate-200'
            : 'bg-gradient-to-b from-slate-900/90 via-slate-950 to-slate-950 border-slate-800'
        }`}
      >
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none"></div>

        <div className="relative max-w-7xl mx-auto">
          {/* Top category label */}
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider mb-4 border ${
              isLight
                ? 'text-cyan-700 bg-cyan-50 border-cyan-200'
                : 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
            FOUNDED ENTERPRISE ECOSYSTEM &bull; DEDICATED DOMAIN: jigsy.in
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 8 cols: Title, description, regulatory credentials */}
            <div className="lg:col-span-8 space-y-6">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-lg border ${
                  isLight
                    ? 'bg-slate-100 border-slate-300 text-cyan-800'
                    : 'bg-slate-800 border-slate-700 text-cyan-300'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                <span>DPIIT Recognised Startup &bull; CIN: U62099BR2025PTC078592</span>
              </div>

              <h1
                className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-serif ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                Jigyasu Integrated Global <br />
                <span
                  className={`text-transparent bg-clip-text bg-gradient-to-r ${
                    isLight
                      ? 'from-amber-600 via-emerald-600 to-cyan-600'
                      : 'from-amber-300 via-emerald-300 to-cyan-300'
                  }`}
                >
                  Services Private Limited
                </span>
              </h1>

              <div
                className={`text-sm sm:text-base font-semibold tracking-wide uppercase ${
                  isLight ? 'text-cyan-800' : 'text-cyan-300'
                }`}
              >
                JIGSY INDIA &bull; Adaptive Innovation &amp; Ethical Technology
              </div>

              <p className={`text-sm sm:text-base leading-relaxed max-w-3xl ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Founded and directed by{' '}
                <strong className={isLight ? 'text-slate-900 font-bold' : 'text-white'}>Mr. Jigyasu Vatsa</strong>, JIGSY
                INDIA operates as a multi-sector technology and advisory enterprise structured across specialized brand
                divisions:{' '}
                <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>JIGSY R&amp;D</strong>,{' '}
                <strong className={isLight ? 'text-purple-700' : 'text-purple-300'}>JIGSY DigiTech</strong>,{' '}
                <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>JIGSY Consult</strong>,{' '}
                <strong className={isLight ? 'text-emerald-700' : 'text-emerald-300'}>JIGSY Tech</strong>,{' '}
                <strong className={isLight ? 'text-rose-700' : 'text-rose-300'}>JIGSY Youth</strong>, and{' '}
                <strong className={isLight ? 'text-cyan-700' : 'text-cyan-300'}>JIGSY EduTech</strong>.
              </p>

              {/* Regulatory Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <span className={`text-[10px] uppercase font-mono block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    DPIIT STARTUP
                  </span>
                  <span className={`text-xs sm:text-sm font-mono font-bold ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
                    DIPP228528
                  </span>
                </div>
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <span className={`text-[10px] uppercase font-mono block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    GSTIN REGISTRATION
                  </span>
                  <span className={`text-xs sm:text-sm font-mono font-bold ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    10AAHCJ0404B1ZN
                  </span>
                </div>
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <span className={`text-[10px] uppercase font-mono block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    MSME UDYAM
                  </span>
                  <span className={`text-xs sm:text-sm font-mono font-bold ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                    UDYAM-BR-34-0051280
                  </span>
                </div>
                <div
                  className={`p-3 rounded-xl border transition-colors ${
                    isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <span className={`text-[10px] uppercase font-mono block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    OFFICIAL PORTAL
                  </span>
                  <span className={`text-xs sm:text-sm font-mono font-bold flex items-center gap-1 ${isLight ? 'text-cyan-700' : 'text-cyan-300'}`}>
                    jigsy.in <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onNavigateToBuilder}
                  className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Launch Free Resume Builder
                </button>
                <button
                  type="button"
                  onClick={() => setInquiryModalOpen(true)}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-sm border transition-colors flex items-center gap-2 ${
                    isLight
                      ? 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
                  }`}
                >
                  <Users className="w-4 h-4 text-emerald-500" />
                  Corporate Inquiry &amp; Consultation
                </button>
                <button
                  type="button"
                  onClick={onNavigateToFounder}
                  className={`px-4 py-2.5 rounded-xl font-semibold text-sm border transition-colors ${
                    isLight
                      ? 'text-amber-700 hover:bg-amber-50 border-amber-300'
                      : 'text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 border-amber-500/30'
                  }`}
                >
                  Meet the Founder &rarr;
                </button>
              </div>
            </div>

            {/* Right 4 cols: Corporate Seal Graphic */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-amber-500 to-cyan-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <img
                  src="/assets/aistudio/image_bdd66c74.png"
                  alt="Official Corporate Seal"
                  className={`relative w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-full border-4 p-2 shadow-2xl transition-colors ${
                    isLight
                      ? 'border-amber-400/60 bg-white'
                      : 'border-amber-400/40 bg-slate-900/80'
                  }`}
                />
              </div>
              <h3 className={`mt-4 text-sm font-serif font-bold tracking-wider uppercase ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>
                Official Corporate Seal
              </h3>
              <p className={`text-xs mt-1 font-serif italic ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                Jigyasu Ikshan Granthi Samriddhi Yukti
              </p>
            </div>
          </div>

          {/* Corporate Ethos & Mission Statement */}
          <div
            className={`mt-12 p-6 sm:p-8 rounded-2xl border shadow-2xl text-center relative overflow-hidden transition-colors ${
              isLight
                ? 'bg-gradient-to-r from-slate-50 via-white to-slate-50 border-cyan-400/40'
                : 'bg-gradient-to-r from-slate-900/90 via-slate-900/95 to-slate-900/90 border-cyan-500/30'
            }`}
          >
            <span
              className={`text-[10px] uppercase font-mono tracking-widest font-bold block mb-2 ${
                isLight ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              CORPORATE ETHOS &amp; MISSION STATEMENT
            </span>
            <blockquote
              className={`text-base sm:text-xl lg:text-2xl font-serif italic max-w-4xl mx-auto leading-relaxed ${
                isLight ? 'text-slate-900 font-medium' : 'text-white'
              }`}
            >
              &ldquo;Adaptive ethical interpersonal collaborative commitment to excellence for contributions to the
              growth and development of Mankind.&rdquo;
            </blockquote>
            <p className={`mt-4 text-xs sm:text-sm font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              &mdash;{' '}
              <strong className={isLight ? 'text-amber-700' : 'text-amber-300'}>Mr. Jigyasu Vatsa</strong>, Founder,
              Developer &amp; Chairperson, JIGSY INDIA
            </p>
          </div>
        </div>
      </section>

      {/* 6 Specialized Brand Verticals Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span
              className={`text-xs font-mono font-bold uppercase tracking-wider block mb-1 ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              SPECIALIZED BRAND VERTICALS
            </span>
            <h2
              className={`text-2xl sm:text-3xl font-extrabold font-serif ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              The JIGSY INDIA Corporate Ecosystem
            </h2>
            <p className={`text-sm mt-1 max-w-2xl ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Explore our distinct operating divisions spanning foundational research, digital media publishing,
              business consultancy, IT engineering, and youth development.
            </p>
          </div>

          {/* Search filter */}
          <div className="relative w-full md:w-72">
            <Search className={`w-4 h-4 absolute left-3 top-3 ${isLight ? 'text-slate-400' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder="Search verticals or capabilities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl focus:outline-none transition-colors ${
                isLight
                  ? 'bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:border-cyan-600 shadow-sm'
                  : 'bg-slate-900 border border-slate-800 text-slate-200 placeholder-slate-500 focus:border-cyan-500'
              }`}
            />
          </div>
        </div>

        {/* 6 Verticals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVerticals.map((vert) => (
            <div
              key={vert.id}
              className={`group border rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-slate-300 shadow-md hover:shadow-lg text-slate-900'
                  : 'bg-slate-900/80 hover:bg-slate-900 border-slate-800 hover:border-slate-700 shadow-lg text-slate-100 hover:shadow-cyan-500/10'
              }`}
            >
              {/* Top Accent Gradient Bar */}
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${vert.colorScheme}`} />

              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`p-3 rounded-xl border ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    {getVerticalIcon(vert.iconName)}
                  </div>
                  <span
                    className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                      vert.status === 'Under Active Development'
                        ? isLight
                          ? 'bg-amber-50 border-amber-300 text-amber-700 font-bold'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : isLight
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 font-bold'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    }`}
                  >
                    {vert.status}
                  </span>
                </div>

                <h3
                  className={`text-xl font-bold font-serif transition-colors ${
                    isLight ? 'text-slate-900 group-hover:text-amber-700' : 'text-white group-hover:text-amber-300'
                  }`}
                >
                  {vert.name}
                </h3>
                <h4 className={`text-xs font-semibold mt-0.5 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
                  {vert.divisionTitle}
                </h4>
                <p className={`text-xs font-medium mt-1 mb-4 italic ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {vert.focusArea}
                </p>

                <p className={`text-xs leading-relaxed mb-4 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  {vert.description}
                </p>

                {/* Core Operations bullet list */}
                <div className={`space-y-1.5 mb-5 border-t pt-3 ${isLight ? 'border-slate-200' : 'border-slate-800/80'}`}>
                  <span className={`text-[11px] font-bold uppercase tracking-wider block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    Core Operations:
                  </span>
                  {vert.coreOperations.map((op, idx) => (
                    <div key={idx} className={`flex items-start gap-2 text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{op}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deliverables footer */}
              <div className={`pt-4 border-t ${isLight ? 'border-slate-200' : 'border-slate-800'}`}>
                <div className={`text-[11px] mb-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  <strong className={isLight ? 'text-slate-900' : 'text-slate-300'}>Deliverables:</strong> {vert.deliverables}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVertical(vert)}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <span>Connect with {vert.code}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Vertical Detail & Connect Modal */}
      {selectedVertical && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-xl w-full p-6 shadow-2xl relative animate-scaleUp ${
              isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className={`text-[10px] uppercase font-mono font-bold ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
                  {selectedVertical.divisionTitle}
                </span>
                <h3 className={`text-2xl font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {selectedVertical.name}
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{selectedVertical.focusArea}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVertical(null)}
                className={`p-1 rounded-lg ${isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
              >
                ✕
              </button>
            </div>

            <p className={`text-xs sm:text-sm mb-4 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>{selectedVertical.description}</p>

            <div
              className={`p-4 rounded-xl border mb-4 space-y-2 ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <h5 className={`text-xs font-bold uppercase tracking-wider ${isLight ? 'text-amber-800' : 'text-amber-300'}`}>
                Operational Scope:
              </h5>
              {selectedVertical.coreOperations.map((op, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600 shrink-0 mt-0.5" />
                  <span>{op}</span>
                </div>
              ))}
            </div>

            <div className={`text-xs mb-6 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              <strong className={isLight ? 'text-slate-900' : 'text-white'}>Deliverables:</strong> {selectedVertical.deliverables}
            </div>

            <div className="flex items-center gap-3">
              <a
                href={`mailto:jigsy25@gmail.com?subject=Inquiry%20regarding%20${encodeURIComponent(
                  selectedVertical.name
                )}`}
                className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Official Email Dispatch
              </a>
              <a
                href="tel:+919431400022"
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors ${
                  isLight
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                <Phone className="w-4 h-4 text-emerald-500" />
                Call +91 94314 00022
              </a>
            </div>
          </div>
        </div>
      )}

      {/* General Corporate Inquiry Modal */}
      {inquiryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-scaleUp ${
              isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className={`text-xl font-serif font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Corporate Inquiry &amp; Advisory
                </h3>
                <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  JIGSY INDIA Corporate Cell &bull; Darbhanga, Bihar
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquiryModalOpen(false)}
                className={`p-1 rounded-lg cursor-pointer ${
                  isLight ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                ✕
              </button>
            </div>

            {inquirySubmitted ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className={`text-base font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>Inquiry Received</h4>
                <p className={`text-xs max-w-sm mx-auto ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  Thank you for reaching out to JIGSY INDIA. Our advisory division will review your request and contact you
                  within 24 business hours at your provided coordinates.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInquirySubmitted(false);
                    setInquiryModalOpen(false);
                  }}
                  className={`mt-4 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-900' : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInquirySubmitted(true);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className={`block font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Your Name / Organization
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Ramesh Kumar / ABC Tech Ltd."
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-cyan-500 ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-cyan-500 ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Interested Division
                  </label>
                  <select
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-cyan-500 ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-950 border-slate-800 text-white'
                    }`}
                  >
                    <option value="rnd">JIGSY R&amp;D (Algorithmic Research &amp; Heuristics)</option>
                    <option value="digitech">JIGSY DigiTech (Textbook &amp; Media Publishing)</option>
                    <option value="consult">JIGSY Consult (Company Formation &amp; GST/DSC)</option>
                    <option value="tech">JIGSY Tech (ATS Software &amp; Enterprise Web)</option>
                    <option value="youth">JIGSY Youth (Internships &amp; Capstone Mentorship)</option>
                    <option value="edutech">JIGSY EduTech (Structured Coursework)</option>
                  </select>
                </div>
                <div>
                  <label className={`block font-semibold mb-1 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Requirements / Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Briefly describe your objectives or institutional project..."
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-cyan-500 ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                        : 'bg-slate-950 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Submit Inquiry to JIGSY INDIA
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
