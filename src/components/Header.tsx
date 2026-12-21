import React, { useState, useEffect } from 'react';
import { SubscriptionTier, UserAccount } from '../types';
import { PLANS_CONFIG } from '../utils/tierRules';
import {
  Sparkles,
  User,
  ShieldCheck,
  Globe,
  Menu,
  X,
  CreditCard,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  PhoneCall,
  LayoutTemplate,
  Home,
  GraduationCap,
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: UserAccount;
  onOpenPricing: () => void;
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  currentUser,
  onOpenPricing,
  themeMode,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [subTextIndex, setSubTextIndex] = useState(0);

  const handleScrollToFooterContact = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const footerElem = document.getElementById('footer-contact-info') || document.querySelector('.app-footer');
    if (footerElem) {
      footerElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const plan = PLANS_CONFIG[currentUser.tier];

  // Alternates between "Jigyasu Integrated Global Services with You" and "जिज्ञासु ईक्षण ग्रंथि समृद्धि युक्ति" every 3 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSubTextIndex((prev) => (prev === 0 ? 1 : 0));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const subTitles = [
    'Jigyasu Integrated Global Services with You',
    'जिज्ञासु ईक्षण ग्रंथि समृद्धि युक्ति',
  ];

  const handleNavClick = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    setServicesDropdownOpen(false);
  };

  const isLight = themeMode === 'light';

  return (
    <header className="app-header w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 sticky top-0 z-40 select-none shadow-2xl transition-colors duration-300">
      {/* 0. Moving Notice Marquee Strip */}
      <div className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 py-1.5 px-3 overflow-hidden shadow-inner flex items-center border-b border-amber-600/40 select-none">
        <div className="flex-shrink-0 flex items-center gap-1.5 px-2 py-0.5 bg-slate-950 text-amber-300 rounded-md font-mono text-[10px] uppercase font-bold tracking-wider mr-2 sm:mr-3 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
          <span>URGENT NOTICE</span>
        </div>
        <div className="relative w-full overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-marquee whitespace-nowrap text-slate-950 font-bold tracking-wide text-[11px] sm:text-xs">
            ⚠️ Internship &amp; Apprenticeship seats are limited at JIGSY INDIA (2025–2026 Batch)! To ensure your seat, book/contact immediately at jigsy25@gmail.com or +91 94314 00022. &nbsp;&nbsp;&bull;&nbsp;&nbsp; 🚀 100% Free Verified Student ATS Resume Builder with Instant Downloads Live! &nbsp;&nbsp;&bull;&nbsp;&nbsp; ⚠️ Internship &amp; Apprenticeship seats are limited at JIGSY INDIA (2025–2026 Batch)! To ensure your seat, book/contact immediately at jigsy25@gmail.com or +91 94314 00022. &nbsp;&nbsp;&bull;&nbsp;&nbsp; 🚀 100% Free Verified Student ATS Resume Builder with Instant Downloads Live!
          </div>
        </div>
      </div>

      {/* 1. Official Corporate Banner - Single-line company title with 3-second alternating tagline */}
      <div
        className={`w-full relative overflow-hidden px-2 sm:px-4 py-2 sm:py-2.5 transition-colors duration-500 border-b ${
          isLight
            ? 'bg-gradient-to-r from-[#b3e5fc] via-[#b2dfdb] to-[#f8bbd0] border-slate-200 shadow-sm'
            : 'bg-gradient-to-r from-[#00382b] via-[#054337] to-[#450a3f] border-amber-500/30 shadow-md'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Actual Corporate Logo as clickable link to jigsy.in */}
          <a
            href="https://jigsy.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 group flex items-center"
            title="Visit official portal jigsy.in"
          >
            <img
              src="/assets/aistudio/company_logo_9f4f4bb5.png"
              alt="JIGSY Corporate Logo"
              className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] group-hover:scale-105 transition-transform"
            />
          </a>

          {/* Center: Perfectly fitted, single-line corporate name & 3-second alternating subtitle */}
          <div className="flex-1 text-center min-w-0 px-1 sm:px-2">
            <h1
              className={`font-serif font-black tracking-wide uppercase sm:whitespace-nowrap leading-tight text-[10.5px] sm:text-base md:text-lg lg:text-xl xl:text-2xl transition-colors duration-300 ${
                isLight
                  ? 'text-rose-700 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]'
                  : 'text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'
              }`}
            >
              JIGYASU INTEGRATED GLOBAL SERVICES PRIVATE LIMITED
            </h1>

            {/* Alternating Tagline every 3s */}
            <div className="h-4 sm:h-5 flex items-center justify-center overflow-hidden mt-0.5">
              <p
                key={subTextIndex}
                className={`font-serif tracking-wider whitespace-nowrap text-[9px] xs:text-[10px] sm:text-xs md:text-sm transition-all duration-700 ease-in-out animate-fadeIn ${
                  isLight
                    ? 'text-slate-800 font-semibold drop-shadow-sm'
                    : 'text-slate-100 opacity-95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                }`}
              >
                {subTitles[subTextIndex]}
              </p>
            </div>
          </div>

          {/* Right: Make In India Image */}
          <div className="flex-shrink-0 flex items-center justify-end">
            <img
              src="/assets/aistudio/MadeInIndia2_9a914348.png"
              alt="Make in India"
              className="w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
            />
          </div>
        </div>
      </div>

      {/* 2. Menu Bar - Strictly Single-Line "JIGSY INDIA" Brand and Clean One-Word Buttons */}
      <div
        className={`border-b transition-colors duration-300 ${
          isLight
            ? 'bg-white border-slate-200 text-slate-800 shadow-sm'
            : 'bg-[#171b21] border-slate-800 text-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-11 sm:h-12">
            {/* Left: JIGSY INDIA Brand - strictly ONE line */}
            <div
              className="flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 cursor-pointer"
              onClick={() => handleNavClick('landing')}
            >
              <span
                className={`font-serif font-black tracking-wider text-sm sm:text-base md:text-lg whitespace-nowrap ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                JIGSY <span className={isLight ? 'text-amber-600' : 'text-amber-400'}>INDIA</span>
              </span>
            </div>

            {/* Middle: Clean Single-Word Menu Buttons */}
            <nav className="hidden md:flex items-center gap-1 sm:gap-2 text-xs font-semibold whitespace-nowrap">
              {/* 1. Home (Landing Page) */}
              <button
                type="button"
                onClick={() => handleNavClick('landing')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  currentTab === 'landing'
                    ? isLight
                      ? 'bg-slate-100 text-amber-600 font-bold'
                      : 'bg-slate-800 text-amber-400 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Home
              </button>

              {/* 2. My Portfolio (Builder Workspace) */}
              <button
                type="button"
                onClick={() => handleNavClick('builder')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  currentTab === 'builder'
                    ? isLight
                      ? 'bg-slate-100 text-cyan-600 font-bold'
                      : 'bg-slate-800 text-cyan-400 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                My Portfolio
              </button>

              {/* 2. Services (Hover-based dropdown with zero-gap trigger) */}
              <div
                className="relative group py-2"
                onMouseEnter={() => setServicesDropdownOpen(true)}
                onMouseLeave={() => setServicesDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => handleNavClick('jigsy-india')}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap ${
                    currentTab === 'jigsy-india'
                      ? isLight
                        ? 'bg-slate-100 text-cyan-600 font-bold'
                        : 'bg-slate-800 text-cyan-400 font-bold'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown className="w-3 h-3 opacity-60 transition-transform group-hover:rotate-180" />
                </button>

                {servicesDropdownOpen && (
                  <div
                    className="absolute left-0 top-full pt-1.5 w-80 z-50 animate-fadeIn text-left whitespace-normal select-none"
                    onMouseEnter={() => setServicesDropdownOpen(true)}
                    onMouseLeave={() => setServicesDropdownOpen(false)}
                  >
                    <div
                      className={`rounded-2xl shadow-2xl p-3 border flex flex-col space-y-1 w-full ${
                        isLight
                          ? 'bg-white border-slate-200 text-slate-800'
                          : 'bg-slate-900 border-slate-700 text-slate-200 shadow-slate-950/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between ${
                          isLight ? 'bg-cyan-50 text-cyan-800 hover:bg-cyan-100' : 'bg-cyan-950/40 text-cyan-300 hover:bg-cyan-900/50'
                        }`}
                      >
                        <span>All 6 Brand Verticals</span>
                        <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                      </button>
                      <div className={`border-t my-1 w-full ${isLight ? 'border-slate-200' : 'border-slate-800'}`}></div>
                      
                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY R&amp;D</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">Foundational Systems &amp; Core Architecture</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY DigiTech</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">Books, Publications &amp; Digital Media</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY Consult</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">Corporate Advisory &amp; Legal Compliance</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY Tech</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">ATS Portfolio Engine &amp; Web Systems</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY Youth</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">Apprenticeships, Mentorship &amp; Training</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavClick('jigsy-india')}
                        className={`w-full block text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                          isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0"></span>
                          <span>JIGSY EduTech</span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block pl-3">Algorithmic Systems &amp; Career Education</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Founder */}
              <button
                type="button"
                onClick={() => handleNavClick('founder')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  currentTab === 'founder'
                    ? isLight
                      ? 'bg-slate-100 text-purple-700 font-bold'
                      : 'bg-slate-800 text-purple-400 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Founder
              </button>

              {/* 4. Templates */}
              <button
                type="button"
                onClick={() => handleNavClick('templates')}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  currentTab === 'templates'
                    ? isLight
                      ? 'bg-slate-100 text-amber-600 font-bold'
                      : 'bg-slate-800 text-amber-400 font-bold'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Templates
              </button>

              {/* 5. Pricing */}
              <button
                type="button"
                onClick={onOpenPricing}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  isLight
                    ? 'text-slate-600 hover:text-amber-700 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-amber-300 hover:bg-slate-800/60'
                }`}
              >
                Pricing
              </button>

              {/* 6. Contact - Drags / scrolls down to footer contact section */}
              <button
                type="button"
                onClick={handleScrollToFooterContact}
                className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isLight
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                Contact
              </button>
            </nav>

            {/* Right: Plan Badge (Click to Upgrade), Student Badge, Cache Indicator, Theme Toggle */}
            <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap flex-shrink-0">
              {/* Authenticated Tier Display (Click to Upgrade) */}
              <button
                type="button"
                onClick={onOpenPricing}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border shadow-sm transition-all whitespace-nowrap ${plan.accentBg} hover:opacity-90 cursor-pointer`}
                title="Your active verified plan. Click to view or upgrade tier."
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Tier: {plan.name}</span>
              </button>

              {/* Verified Student Scholar Badge */}
              {currentUser.studentVerification?.isVerified && (
                <span
                  className="hidden md:inline-flex items-center gap-1 px-2 py-1 text-[10px] font-bold rounded-lg border border-cyan-300 dark:border-cyan-500/30 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-800 dark:text-cyan-300"
                  title="100% Free Verified Student Scholar Edition Active"
                >
                  <GraduationCap className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>Verified Student</span>
                </span>
              )}

              {/* Client-End Browser Storage Indicator (No server login required) */}
              <div
                className={`hidden lg:flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded-lg border ${
                  isLight
                    ? 'bg-slate-100 text-slate-700 border-slate-300'
                    : 'bg-slate-900/90 text-slate-300 border-slate-800'
                }`}
                title="Zero server login needed. All resume drafts and weekly passes are held securely in your local browser cache."
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Local Cache</span>
              </div>

              {/* Theme Toggle Button matching user's screenshot */}
              <button
                type="button"
                onClick={onToggleTheme}
                className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  isLight
                    ? 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'
                    : 'bg-slate-900 text-amber-300 border-slate-700 hover:bg-slate-800'
                }`}
                title="Toggle Light / Dark Mode"
              >
                {isLight ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Light</span>
                  </>
                )}
              </button>

              {/* Mobile menu hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`md:hidden p-1.5 rounded-lg ${
                  isLight ? 'text-slate-600 hover:bg-slate-100' : 'text-slate-400 hover:bg-slate-800'
                }`}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-t px-4 py-3 space-y-2 animate-fadeIn text-xs ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('landing')}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold ${
              currentTab === 'landing'
                ? isLight
                  ? 'bg-slate-100 text-amber-600'
                  : 'bg-slate-800 text-amber-400'
                : isLight
                ? 'text-slate-700'
                : 'text-slate-300'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('builder')}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold ${
              currentTab === 'builder'
                ? isLight
                  ? 'bg-slate-100 text-cyan-600'
                  : 'bg-slate-800 text-cyan-400'
                : isLight
                ? 'text-slate-700'
                : 'text-slate-300'
            }`}
          >
            My Portfolio
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('jigsy-india')}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold ${
              currentTab === 'jigsy-india'
                ? isLight
                  ? 'bg-slate-100 text-cyan-600'
                  : 'bg-slate-800 text-cyan-400'
                : isLight
                ? 'text-slate-700'
                : 'text-slate-300'
            }`}
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('founder')}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold ${
              currentTab === 'founder'
                ? isLight
                  ? 'bg-slate-100 text-purple-700'
                  : 'bg-slate-800 text-purple-400'
                : isLight
                ? 'text-slate-700'
                : 'text-slate-300'
            }`}
          >
            Founder
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('templates')}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold ${
              currentTab === 'templates'
                ? isLight
                  ? 'bg-slate-100 text-amber-600'
                  : 'bg-slate-800 text-amber-400'
                : isLight
                ? 'text-slate-700'
                : 'text-slate-300'
            }`}
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenPricing();
            }}
            className="w-full text-left px-3 py-2 rounded-lg font-bold text-amber-500"
          >
            Pricing &amp; Plans
          </button>
          <button
            type="button"
            onClick={handleScrollToFooterContact}
            className={`w-full text-left px-3 py-2 rounded-lg font-bold block transition-colors ${
              isLight
                ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Contact
          </button>
        </div>
      )}
    </header>
  );
};
