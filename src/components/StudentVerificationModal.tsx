import React, { useState } from 'react';
import { UserAccount } from '../types';
import { resolveStudentTierPreservation } from '../utils/paymentHelpers';
import {
  GraduationCap,
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  FileCheck,
  Building,
  Calendar,
  BookOpen,
} from 'lucide-react';

interface StudentVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  onVerificationComplete: (updatedUser: UserAccount) => void;
}

export const StudentVerificationModal: React.FC<StudentVerificationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onVerificationComplete,
}) => {
  const [institutionName, setInstitutionName] = useState(
    currentUser.studentVerification?.institutionName || ''
  );
  const [studentIdNumber, setStudentIdNumber] = useState(
    currentUser.studentVerification?.studentIdNumber || ''
  );
  const [degreeDepartment, setDegreeDepartment] = useState(
    currentUser.studentVerification?.degreeDepartment || ''
  );
  const [graduationYear, setGraduationYear] = useState(
    currentUser.studentVerification?.graduationYear || '2026'
  );
  const [idCardPhotoUrl, setIdCardPhotoUrl] = useState(
    currentUser.studentVerification?.idCardPhotoUrl || ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Student ID image should be under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setIdCardPhotoUrl(event.target?.result as string);
      setErrorMsg('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionName.trim()) {
      setErrorMsg('Please enter your College / University name.');
      return;
    }
    if (!studentIdNumber.trim()) {
      setErrorMsg('Please enter your Roll / Student ID Number.');
      return;
    }
    if (!degreeDepartment.trim()) {
      setErrorMsg('Please enter your Degree & Department.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    setTimeout(() => {
      const { tier: preservedTier, activeUntil } = resolveStudentTierPreservation(
        currentUser.tier,
        currentUser.activeUntil || currentUser.expiresAt
      );
      const updated: UserAccount = {
        ...currentUser,
        tier: preservedTier,
        expiresAt: activeUntil,
        activeUntil,
        studentVerification: {
          isVerified: true,
          institutionName: institutionName.trim(),
          studentIdNumber: studentIdNumber.trim(),
          degreeDepartment: degreeDepartment.trim(),
          graduationYear,
          idCardPhotoUrl,
          submittedAt: new Date().toISOString(),
        },
      };

      onVerificationComplete(updated);
      setSuccessMsg(
        preservedTier !== 'free'
          ? `Student Verified! Your active ${preservedTier.toUpperCase()} Plan is preserved with official Student Scholar status.`
          : 'Student Verification Successful! Free 7-Day Student Scholar Plan activated on this browser.'
      );
      setSubmitting(false);

      setTimeout(() => {
        onClose();
      }, 1400);
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-xl w-full p-5 sm:p-8 shadow-2xl relative my-6 animate-scaleUp text-slate-800 dark:text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Free Student Status Verification
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                100% Free 1-Week Pass for Students &bull; Or Pay ₹5/wk Basic Pass
              </p>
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

        {successMsg ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-300 dark:border-emerald-500/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">{successMsg}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Your Student Scholar status is active in this browser cache. Export JSON backups anytime for safekeeping.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-300 dark:border-cyan-500/30 rounded-xl text-cyan-900 dark:text-cyan-200 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                Verify your academic credentials below to unlock the Free Student Plan for 7 days in your browser cache, or upgrade anytime via Paytm (0% MDR modes).
              </div>
            </div>

            {/* College Name */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                College / University / Institute Name <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Indian Institute of Technology / LNMU / NIT / State University"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Roll Number & Passing Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Student ID / Roll / Reg. Number <span className="text-rose-600 dark:text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2022BCSE045"
                  value={studentIdNumber}
                  onChange={(e) => setStudentIdNumber(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Expected Graduation Year <span className="text-rose-600 dark:text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                  <select
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400"
                  >
                    <option value="2024">2024 (Recent Graduate)</option>
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028</option>
                    <option value="2029">2029</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Department / Degree */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Degree &amp; Branch / Department <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <div className="relative">
                <BookOpen className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  placeholder="e.g. B.Tech Computer Science & Engineering / BCA / MCA"
                  value={degreeDepartment}
                  onChange={(e) => setDegreeDepartment(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400"
                />
              </div>
            </div>

            {/* ID Card Document Upload */}
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                Student ID Card / Bonafide Photo (Optional)
              </label>
              <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-4 bg-slate-50 dark:bg-slate-950/60 flex flex-col sm:flex-row items-center gap-4">
                {idCardPhotoUrl ? (
                  <div className="relative shrink-0">
                    <img
                      src={idCardPhotoUrl}
                      alt="Student ID Card Preview"
                      className="w-24 h-16 object-cover rounded-lg border border-cyan-500/40 shadow-md"
                    />
                    <button
                      type="button"
                      onClick={() => setIdCardPhotoUrl('')}
                      className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                    <FileCheck className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 text-center sm:text-left">
                  <input
                    type="file"
                    id="studentIdUpload"
                    accept="image/*"
                    onChange={handleIdUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="studentIdUpload"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-cyan-700 dark:text-cyan-300 border border-slate-300 dark:border-slate-700 cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload ID Card Photo</span>
                  </label>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">PNG, JPG, or WEBP up to 5MB (held locally only).</p>
                </div>
              </div>
            </div>

            {errorMsg && (
              <p className="text-rose-700 dark:text-rose-400 text-xs flex items-center gap-1 mt-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errorMsg}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{submitting ? 'Verifying...' : 'Verify & Activate Free Tier'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
