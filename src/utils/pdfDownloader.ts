import { jsPDF } from 'jspdf';
import { PortfolioData, SubscriptionTier } from '../types';
import { shouldShowWatermark } from './tierRules';

/**
 * Generates an ATS-compliant, high-resolution vector PDF document using jsPDF.
 * Guaranteed to execute cleanly on any device and inside iframe sandboxes.
 */
export function buildAtsVectorPdf(portfolio: PortfolioData, tier: SubscriptionTier): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin - 12) {
      doc.addPage();
      y = margin;
    }
  };

  const { personal, aboutMe, experience, education, skills, projects, certifications } = portfolio;
  const showWatermark = shouldShowWatermark(tier);

  // 1. Header: Full Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  const name = personal.fullName || 'Professional Resume';
  doc.text(name, pageWidth / 2, y, { align: 'center' });
  y += 7;

  // Headline
  if (personal.headline) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105); // slate-600
    doc.text(personal.headline, pageWidth / 2, y, { align: 'center' });
    y += 5.5;
  }

  // Contact Info Line
  const contactParts: string[] = [];
  if (personal.email) contactParts.push(personal.email);
  if (personal.phone) contactParts.push(personal.phone);
  if (personal.location) contactParts.push(personal.location);
  if (personal.linkedin) contactParts.push(personal.linkedin);
  if (personal.github) contactParts.push(personal.github);
  if (personal.website) contactParts.push(personal.website);

  if (contactParts.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139); // slate-500
    const contactLine = contactParts.join('  •  ');
    const splitContact = doc.splitTextToSize(contactLine, contentWidth);
    doc.text(splitContact, pageWidth / 2, y, { align: 'center' });
    y += splitContact.length * 4.2 + 2;
  }

  // Header separator line
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // Helper for Section Titles
  const drawSectionHeader = (title: string) => {
    checkPageBreak(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(title.toUpperCase(), margin, y);
    y += 1.5;
    doc.setDrawColor(30, 41, 59); // slate-800
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4.5;
  };

  // 2. Professional Summary (from aboutMe)
  if (aboutMe && aboutMe.trim().length > 0) {
    drawSectionHeader('Professional Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const splitSummary = doc.splitTextToSize(aboutMe.trim(), contentWidth);
    checkPageBreak(splitSummary.length * 4 + 2);
    doc.text(splitSummary, margin, y);
    y += splitSummary.length * 4 + 4;
  }

  // 3. Work Experience
  if (experience && experience.length > 0) {
    drawSectionHeader('Experience');
    experience.forEach((exp) => {
      checkPageBreak(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      const roleText = exp.title || 'Role';
      doc.text(roleText, margin, y);

      // Duration on right
      if (exp.duration) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(exp.duration, pageWidth - margin, y, { align: 'right' });
      }
      y += 4;

      // Company & Location
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const companyLine = [exp.company, exp.location].filter(Boolean).join(', ');
      if (companyLine) {
        doc.text(companyLine, margin, y);
        y += 4;
      }

      // Description
      if (exp.description) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        const splitDesc = doc.splitTextToSize(exp.description, contentWidth);
        checkPageBreak(splitDesc.length * 3.8);
        doc.text(splitDesc, margin, y);
        y += splitDesc.length * 3.8 + 2;
      }
    });
  }

  // 4. Education
  if (education && education.length > 0) {
    drawSectionHeader('Education');
    education.forEach((edu) => {
      checkPageBreak(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.degree || 'Degree', margin, y);

      // Duration on right
      if (edu.duration) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.duration, pageWidth - margin, y, { align: 'right' });
      }
      y += 4;

      // Institution & Score
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const subParts = [edu.institution, edu.score ? `Score: ${edu.score}` : null, edu.details].filter(Boolean);
      doc.text(subParts.join('  •  '), margin, y);
      y += 5;
    });
  }

  // 5. Skills
  if (skills && skills.length > 0) {
    drawSectionHeader('Technical & Professional Skills');
    checkPageBreak(12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);

    const skillNames = skills.map((s) => s.name).filter(Boolean);
    const skillText = skillNames.join('  •  ');
    const splitSkills = doc.splitTextToSize(skillText, contentWidth);
    doc.text(splitSkills, margin, y);
    y += splitSkills.length * 4 + 3;
  }

  // 6. Projects
  if (projects && projects.length > 0) {
    drawSectionHeader('Key Projects');
    projects.forEach((proj) => {
      checkPageBreak(14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(15, 23, 42);
      doc.text(proj.title || 'Project', margin, y);

      if (proj.technologies) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(2, 132, 199); // cyan-600
        doc.text(`[${proj.technologies}]`, pageWidth - margin, y, { align: 'right' });
      }
      y += 4;

      if (proj.description) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(51, 65, 85);
        const splitProj = doc.splitTextToSize(proj.description, contentWidth);
        checkPageBreak(splitProj.length * 3.8);
        doc.text(splitProj, margin, y);
        y += splitProj.length * 3.8 + 1;
      }
      y += 2;
    });
  }

  // 7. Certifications
  if (certifications && certifications.length > 0) {
    drawSectionHeader('Certifications & Honors');
    certifications.forEach((cert) => {
      checkPageBreak(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(cert.name || 'Certification', margin, y);

      const certInfo = [cert.issuer, cert.issueDate].filter(Boolean).join(' • ');
      if (certInfo) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(certInfo, pageWidth - margin, y, { align: 'right' });
      }
      y += 4.5;
    });
  }

  // Watermark for Free Student Edition
  if (showWatermark) {
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      const watermarkText =
        'Created with JIGSY Student Portfolio Builder • jigsy.in • Free Student Edition • JIGYASU INTEGRATED GLOBAL SERVICES PRIVATE LIMITED • CIN: U62099BR2025PTC078592';
      doc.text(watermarkText, pageWidth / 2, pageHeight - 7, { align: 'center' });
    }
  }

  return doc;
}

/**
 * Downloads a reliable PDF directly to the client browser.
 */
export async function downloadResumePdf(
  portfolio: PortfolioData,
  tier: SubscriptionTier
): Promise<{ success: boolean; filename: string }> {
  const cleanName = (portfolio.personal.fullName || 'Resume').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${cleanName}_JIGSY_Resume.pdf`;

  // Always generate ATS Vector PDF
  const doc = buildAtsVectorPdf(portfolio, tier);

  // Trigger browser download via Blob URL
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { success: true, filename };
}
