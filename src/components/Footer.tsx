import React from 'react';
import {
  MapPin,
  Mail,
  Phone,
  ChevronRight,
  Linkedin,
  Facebook,
  Shield,
  FileText,
  Lock,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

interface FooterProps {
  onNavigate: (tab: string) => void;
  onOpenHostingGuide: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenHostingGuide,
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}) => {
  return (
    <footer className="app-footer w-full bg-[#171b21] border-t border-slate-800 text-slate-300 select-none no-print">
      {/* Top green-to-magenta gradient accent line */}
      <div className="h-1 bg-gradient-to-r from-teal-500 via-emerald-500 via-purple-600 to-indigo-600"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Clean 3-Column Layout without redundant visitor counts or unavailable chat */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Col 1: JIGSY INDIA Brand, Direct Coordinates & Verified Socials */}
          <div id="footer-contact-info" className="space-y-3 scroll-mt-24">
            <h3 className="text-xl font-serif font-black tracking-wider text-white">
              JIGSY <span className="text-amber-400">INDIA</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Jigyasu Integrated Global Services Private Limited &bull; Multi-sector engineering, foundational R&amp;D,
              and democratized career tooling.
            </p>

            <div className="space-y-2 text-xs pt-1">
              <div className="flex items-center gap-2.5 text-slate-300">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Darbhanga, Bihar, India</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-300">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a
                  href="mailto:jigsy25@gmail.com?subject=Inquiry%20to%20JIGSY%20INDIA"
                  className="hover:text-cyan-300 text-cyan-400 font-medium"
                >
                  jigsy25@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-slate-300">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href="tel:+919431400022" className="hover:text-cyan-300 font-semibold text-cyan-400">
                  +91 94314 00022
                </a>
              </div>
            </div>

            {/* Official Online Corporate Links */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://linkedin.com/company/jigsy"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white text-slate-900 flex items-center justify-center hover:opacity-90 transition-all shadow-md group"
                title="JIGSY on LinkedIn"
              >
                <Linkedin className="w-4 h-4 fill-current text-[#0077b5] group-hover:scale-110 transition-transform" />
              </a>
              <a
                href="https://facebook.com/jigsy25"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white text-slate-900 flex items-center justify-center hover:opacity-90 transition-all shadow-md group"
                title="JIGSY on Facebook"
              >
                <Facebook className="w-4 h-4 fill-current text-[#1877f2] group-hover:scale-110 transition-transform" />
              </a>
            </div>
          </div>

          {/* Col 2: Our Sectors - Redirects to jigsy.in & active verticals */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-white mb-2">Our Sectors</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://jigsy.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-amber-300 font-bold hover:text-amber-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>All Offerings (jigsy.in) &rarr;</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY R&amp;D (Foundational Systems)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY DigiTech (Books &amp; Publishing)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY Consult (Corporate Advisory)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY Tech (ATS Software)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY Youth (Internships &amp; Mentorship)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>JIGSY EduTech (Algorithms &amp; AI)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Help & Legal - Strictly relevant to this portfolio builder */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-white mb-2">Help &amp; Legal</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('jigsy-india')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>About JIGSY INDIA</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('founder')}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  <span>About Founder (Mr. Jigyasu Vatsa)</span>
                </button>
              </li>
              <li>
                <a
                  href="mailto:jigsy25@gmail.com?subject=Mail%20to%20JIGSY%20INDIA%20Support"
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Mail Us (jigsy25@gmail.com)</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPrivacyPolicy?.()}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Privacy Policy (DPDP Act 2023)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenTermsOfService?.()}
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Terms of Service</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Regulatory Band with Sanskrit Motto - Exact 3-column, 2-row layout from image_66f1e17d.png */}
        <div className="border-t border-slate-800/80 pt-6 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-y-3.5 gap-x-4 text-center text-xs text-slate-400">
            {/* Row 1 */}
            <div className="font-serif text-slate-300 font-medium tracking-wide">
              जिज्ञासु ईक्षण ग्रंथि समृद्धि युक्ति
            </div>
            <div>
              DPIIT: DIPP228528
            </div>
            <div>
              GSTIN: 10AAHCJ0404B1ZN
            </div>

            {/* Row 2 */}
            <div>
              MSME: UDYAM-BR-34-0051280
            </div>
            <div>
              CIN: U62099BR2025PTC078592
            </div>
            <div className="text-slate-300 font-serif">
              Jigyasu Integrated Global Services with You
            </div>
          </div>
        </div>

        {/* Attribution & Official Seal */}
        <div className="border-t border-slate-800/80 pt-5 flex items-center justify-between text-[11px] text-slate-400">
          <div className="text-center sm:text-left mx-auto sm:mx-0">
            <p>Developed &amp; Maintained by Mr. Jigyasu Vatsa</p>
            <p>&copy; 2025 - {new Date().getFullYear()} All rights reserved. Jigyasu Integrated Global Services Private Limited</p>
          </div>
          <div className="hidden sm:block">
            <img
              src="/assets/aistudio/image_bdd66c74.png"
              alt="Official Seal"
              className="w-9 h-9 object-contain rounded-full opacity-90 hover:opacity-100 transition-opacity"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};
