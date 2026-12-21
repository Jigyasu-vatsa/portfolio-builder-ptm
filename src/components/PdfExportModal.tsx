import React, { useRef, useState } from 'react';
import { PortfolioData, SubscriptionTier } from '../types';
import { ResumeRenderer } from './templates/ResumeRenderer';
import { downloadResumePdf } from '../utils/pdfDownloader';
import { buildStandaloneResumeHtmlDocument } from '../utils/htmlExport';
import {
  Printer,
  X,
  FileCheck,
  FileDown,
  ZoomIn,
  ZoomOut,
  Sliders,
} from 'lucide-react';

interface PdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolio: PortfolioData;
  tier: SubscriptionTier;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  onClose,
  portfolio,
  tier,
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(0.95);
  const [printingStatus, setPrintingStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const getEmbeddedDocumentStyles = (): string => {
    try {
      const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
        .map((el) => el.outerHTML)
        .join('\n');
      return styles;
    } catch {
      return '';
    }
  };

  const getFullResumeHtmlDocument = (resumeInnerHtml: string): string => {
    return buildStandaloneResumeHtmlDocument({
      fullName: portfolio.personal.fullName,
      resumeInnerHtml,
      embeddedStylesHtml: getEmbeddedDocumentStyles(),
    });
  };

  const handlePrint = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setPrintingStatus('Executing Print Engine: Preparing A4 document for print...');
    const resumeNode = printAreaRef.current;
    const resumeHtml = resumeNode?.innerHTML || '';
    fallbackIframePrint(resumeHtml);
  };

  const fallbackIframePrint = (content: string) => {
    try {
      const existingFrame = document.getElementById('jigsy-isolated-print-frame');
      if (existingFrame) existingFrame.remove();

      const printFrame = document.createElement('iframe');
      printFrame.id = 'jigsy-isolated-print-frame';
      printFrame.style.position = 'fixed';
      printFrame.style.left = '-9999px';
      printFrame.style.top = '0';
      printFrame.style.width = '210mm';
      printFrame.style.height = '297mm';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);

      const frameDoc = printFrame.contentWindow?.document;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write(getFullResumeHtmlDocument(content));
        frameDoc.close();

        setTimeout(() => {
          printFrame.contentWindow?.focus();
          try {
            printFrame.contentWindow?.print();
          } catch (_) {}
          setPrintingStatus(null);
          setTimeout(() => {
            try {
              document.getElementById('jigsy-isolated-print-frame')?.remove();
            } catch (_) {}
          }, 4000);
        }, 500);
      }
    } catch (err) {
      downloadResumePdf(portfolio, tier);
      setPrintingStatus(null);
    }
  };

  const handleDownloadStandaloneHtml = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const resumeContent = printAreaRef.current?.innerHTML || '';
    const cleanName = (portfolio.personal.fullName || 'Resume').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fullHtml = getFullResumeHtmlDocument(resumeContent);

    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cleanName}_JIGSY_ATS_Resume.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 dark:bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-5xl w-full shadow-2xl relative my-auto max-h-[94vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-200 pointer-events-auto">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/98 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex items-center justify-between shrink-0 no-print">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Print &amp; High-Resolution PDF Export
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Template #{portfolio.selectedTemplateId || 1} &bull; ATS-Calibrated A4 Format with Exact Font &amp; Color Rendering
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close Print Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Controls & Zoom Slider Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 no-print">
          <div className="flex items-center gap-2 text-cyan-800 dark:text-cyan-300 text-[11px]">
            <FileCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Select <strong>Destination: Save as PDF</strong> &bull; <strong>Background graphics: ON</strong> in browser print dialog</span>
          </div>

          <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 px-3 py-1.5 rounded-xl ml-auto">
            <Sliders className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Preview Zoom:</span>
            
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.05"
              value={zoomLevel}
              onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
              className="w-24 sm:w-32 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />

            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <span className="font-mono text-amber-700 dark:text-amber-300 text-[11px] w-10 text-right font-bold">
              {Math.round(zoomLevel * 100)}%
            </span>

            <button
              type="button"
              onClick={() => setZoomLevel(1.0)}
              className="text-[10px] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer ml-1"
              title="Reset Zoom to 100%"
            >
              Reset
            </button>
          </div>
        </div>

        {printingStatus && (
          <div className="mx-4 sm:mx-6 mt-2 p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-fadeIn shrink-0 no-print">
            <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping"></div>
            <span>{printingStatus}</span>
          </div>
        )}

        {/* Live Scaled Preview Window */}
        <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 p-4 sm:p-6 flex justify-center shadow-inner overscroll-contain print-body-scroll">
          <div
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'top center',
              transition: 'transform 0.15s ease-out',
            }}
            className="w-full max-w-[820px] pb-12 print-preview-scale-wrapper"
          >
            <div
              ref={printAreaRef}
              id="printable-resume-node"
              className="resume-print-target w-full bg-white rounded-lg shadow-2xl overflow-hidden text-black border border-slate-300"
            >
              <ResumeRenderer portfolio={portfolio} tier={tier} />
            </div>
          </div>
        </div>

        {/* Sticky Actions Bar at Bottom */}
        <div className="sticky bottom-0 z-30 bg-white/95 dark:bg-slate-900/98 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 no-print">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 hidden sm:inline">
            A4 ATS Printable Specification &bull; High Resolution 300 DPI Rendering
          </span>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-slate-800 hover:bg-amber-100 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-300 border border-amber-400 dark:border-amber-500/30 flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
              title="Download standalone HTML resume file with embedded fonts & styles"
            >
              <FileDown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Download HTML</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white dark:text-slate-950 flex items-center gap-1.5 transition-colors shadow-lg shadow-cyan-500/25 cursor-pointer"
              title="Print resume or save as PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
