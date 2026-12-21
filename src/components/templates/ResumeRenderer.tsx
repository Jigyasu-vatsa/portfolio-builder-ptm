import React from 'react';
import { PortfolioData, SubscriptionTier } from '../../types';
import { shouldShowWatermark } from '../../utils/tierRules';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Github,
  Calendar,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Terminal,
  ExternalLink,
} from 'lucide-react';

interface ResumeRendererProps {
  portfolio: PortfolioData;
  tier: SubscriptionTier;
  overrideTemplateId?: number;
}

export const ResumeRenderer: React.FC<ResumeRendererProps> = ({
  portfolio,
  tier,
  overrideTemplateId,
}) => {
  const activeTemplateId = overrideTemplateId ?? portfolio.selectedTemplateId ?? 1;
  const showWatermark = shouldShowWatermark(tier);
  const showPhoto = (tier === 'elite' || tier === 'diamond') && !!portfolio.personal.profilePhotoUrl;

  const { personal, aboutMe, education, experience, skills, projects, certifications } = portfolio;

  const FreeWatermarkFooter: React.FC = () => (
    <div className="watermark-bottom-strip mt-8 pt-4 border-t border-slate-200 text-center font-sans text-[11px] text-slate-500 select-none">
      Created with <strong>JIGSY Student Portfolio Builder</strong> • <a href="https://jigsy.in" target="_blank" rel="noreferrer" className="text-cyan-700 underline font-medium">jigsy.in</a> • Free Student Edition • JIGYASU INTEGRATED GLOBAL SERVICES PRIVATE LIMITED • CIN: U62099BR2025PTC078592
    </div>
  );

  // Render Template based on activeTemplateId
  switch (activeTemplateId) {
    /* ----------------------------------------------------
       TEMPLATE 1: CLASSIC CLEAN (Free Tier)
       Traditional serif academic & corporate presentation
    ---------------------------------------------------- */
    case 1:
    default:
      return (
        <div className="resume-print-target bg-white text-slate-900 p-8 sm:p-12 shadow-xl border border-slate-200 rounded-xl max-w-4xl mx-auto font-serif min-h-[1050px] relative text-left">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-5 mb-6 text-center">
            {showPhoto && (
              <div className="mb-3 flex justify-center">
                <img
                  src={personal.profilePhotoUrl}
                  alt={personal.fullName}
                  className="w-24 h-24 rounded-full object-cover border-2 border-slate-800 shadow-md"
                />
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-wide text-slate-950 font-serif">
              {personal.fullName}
            </h1>
            <p className="text-sm font-sans font-semibold text-slate-700 mt-1 uppercase tracking-wider">
              {personal.headline}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-sans text-slate-600 mt-3">
              {personal.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" />
                  {personal.email}
                </span>
              )}
              {personal.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  {personal.phone}
                </span>
              )}
              {personal.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {personal.location}
                </span>
              )}
              {personal.linkedin && (
                <span className="flex items-center gap-1">
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn
                </span>
              )}
              {personal.github && (
                <span className="flex items-center gap-1">
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </span>
              )}
            </div>
          </div>

          {/* Professional Summary */}
          {aboutMe && (
            <div className="mb-6">
              <h2 className="text-xs uppercase font-sans font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Professional Profile
              </h2>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-sans">{aboutMe}</p>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs uppercase font-sans font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
                Work Experience &amp; Positions
              </h2>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline font-sans text-xs sm:text-sm">
                      <strong className="text-slate-950 font-bold">{exp.title}</strong>
                      <span className="text-slate-600 italic">{exp.duration}</span>
                    </div>
                    <div className="text-xs font-sans text-slate-700 italic mb-1">
                      {exp.company} {exp.location ? `• ${exp.location}` : ''}
                    </div>
                    <p className="text-xs text-slate-800 font-sans leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs uppercase font-sans font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
                Education &amp; Qualifications
              </h2>
              <div className="space-y-3 font-sans">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex justify-between items-baseline text-xs sm:text-sm">
                      <strong className="text-slate-950 font-bold">{edu.degree}</strong>
                      <span className="text-slate-600 italic text-xs">{edu.duration}</span>
                    </div>
                    <div className="text-xs text-slate-700">
                      {edu.institution} {edu.score ? `— Score: ${edu.score}` : ''}
                    </div>
                    {edu.details && <p className="text-xs text-slate-600 mt-0.5">{edu.details}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="mb-6 font-sans">
              <h2 className="text-xs uppercase font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
                Key Engineering Projects
              </h2>
              <div className="space-y-3">
                {projects.map((proj) => (
                  <div key={proj.id} className="text-xs">
                    <div className="flex justify-between items-baseline font-semibold text-slate-950">
                      <span>{proj.title}</span>
                      {proj.technologies && (
                        <span className="text-[11px] font-normal text-slate-600 font-mono">
                          [{proj.technologies}]
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div className="mb-6 font-sans">
              <h2 className="text-xs uppercase font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Technical Competencies &amp; Skills
              </h2>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 text-[11px] bg-slate-100 border border-slate-300 text-slate-800 rounded font-medium"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div className="mb-6 font-sans">
              <h2 className="text-xs uppercase font-bold tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Certifications &amp; Accreditations
              </h2>
              <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
                {certifications.map((c) => (
                  <li key={c.id}>
                    <strong>{c.name}</strong> • {c.issuer} {c.issueDate ? `(${c.issueDate})` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Watermark for Free Plan */}
          {showWatermark && <FreeWatermarkFooter />}
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 2: MINIMALIST SLATE (Free Tier)
       Clean modern sans-serif with subtle slate line accents
    ---------------------------------------------------- */
    case 2:
      return (
        <div className="resume-print-target bg-white text-slate-900 p-8 sm:p-12 shadow-xl border border-slate-200 rounded-xl max-w-4xl mx-auto font-sans min-h-[1050px] relative text-left">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b-2 border-slate-200 pb-6 mb-6">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">{personal.fullName}</h1>
              <p className="text-sm font-medium text-cyan-700 mt-0.5">{personal.headline}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-2">
                {personal.email && <span>{personal.email}</span>}
                {personal.phone && <span>• {personal.phone}</span>}
                {personal.location && <span>• {personal.location}</span>}
              </div>
            </div>

            {showPhoto && (
              <img
                src={personal.profilePhotoUrl}
                alt={personal.fullName}
                className="w-20 h-20 rounded-xl object-cover border border-slate-300 shadow-sm shrink-0"
              />
            )}
          </div>

          {/* Grid Layout: Left Col (Skills/Edu) & Right Col (Exp/Projects) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left 1 Col */}
            <div className="space-y-6">
              {aboutMe && (
                <div>
                  <h3 className="text-xs uppercase font-bold text-slate-950 tracking-wider mb-2">About</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{aboutMe}</p>
                </div>
              )}

              {/* Skills */}
              <div>
                <h3 className="text-xs uppercase font-bold text-slate-950 tracking-wider mb-2">Skills</h3>
                <div className="flex flex-wrap gap-1">
                  {skills.map((s) => (
                    <span key={s.id} className="px-2 py-0.5 text-[11px] bg-slate-100 text-slate-800 rounded">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Education */}
              <div>
                <h3 className="text-xs uppercase font-bold text-slate-950 tracking-wider mb-2">Education</h3>
                <div className="space-y-2 text-xs">
                  {education.map((edu) => (
                    <div key={edu.id} className="border-l-2 border-slate-300 pl-2">
                      <div className="font-semibold text-slate-900">{edu.degree}</div>
                      <div className="text-slate-600 text-[11px]">{edu.institution}</div>
                      <div className="text-slate-500 text-[10px]">{edu.duration}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 2 Cols */}
            <div className="md:col-span-2 space-y-6">
              {/* Experience */}
              {experience.length > 0 && (
                <div>
                  <h3 className="text-xs uppercase font-bold text-slate-950 tracking-wider mb-3">Experience</h3>
                  <div className="space-y-4">
                    {experience.map((exp) => (
                      <div key={exp.id} className="text-xs">
                        <div className="flex justify-between font-semibold text-slate-950">
                          <span>{exp.title}</span>
                          <span className="text-slate-500 text-[11px]">{exp.duration}</span>
                        </div>
                        <div className="text-cyan-800 font-medium mb-1">{exp.company}</div>
                        <p className="text-slate-700 leading-relaxed">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {projects.length > 0 && (
                <div>
                  <h3 className="text-xs uppercase font-bold text-slate-950 tracking-wider mb-3">Key Projects</h3>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                        <div className="font-semibold text-slate-950">{proj.title}</div>
                        {proj.technologies && (
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{proj.technologies}</div>
                        )}
                        <p className="text-slate-700 mt-1 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {showWatermark && <FreeWatermarkFooter />}
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 3: ACADEMIC STUDENT (Free Tier)
       Emphasizes Education, Capstone, GPA & Skills
    ---------------------------------------------------- */
    case 3:
      return (
        <div className="resume-print-target bg-white text-slate-900 p-8 sm:p-12 shadow-xl border border-slate-200 rounded-xl max-w-4xl mx-auto font-sans min-h-[1050px] relative text-left">
          {/* Header with collegiate blue banner accent */}
          <div className="border-b-4 border-blue-900 pb-4 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold tracking-widest text-blue-900 block">
                  CANDIDATE CURRICULUM VITAE
                </span>
                <h1 className="text-3xl font-serif font-black text-blue-950">{personal.fullName}</h1>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{personal.headline}</p>
              </div>
              {showPhoto && (
                <img
                  src={personal.profilePhotoUrl}
                  alt={personal.fullName}
                  className="w-20 h-20 rounded-full object-cover border-2 border-blue-900 shadow"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-600 mt-3 pt-2 border-t border-slate-100">
              <span>{personal.email}</span>
              <span>{personal.phone}</span>
              <span>{personal.location}</span>
            </div>
          </div>

          {/* Academic Education First */}
          <div className="mb-6">
            <h2 className="text-xs uppercase font-bold tracking-wider text-blue-950 bg-blue-50 px-2 py-1 rounded mb-3">
              1. Academic Qualifications &amp; Scholastic Standing
            </h2>
            <div className="space-y-3 text-xs pl-2">
              {education.map((edu) => (
                <div key={edu.id} className="border-b border-slate-100 pb-2">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{edu.degree}</span>
                    <span className="text-slate-500 font-normal">{edu.duration}</span>
                  </div>
                  <div className="text-blue-900 font-medium">
                    {edu.institution} {edu.score ? `| Score: ${edu.score}` : ''}
                  </div>
                  {edu.details && <p className="text-slate-600 mt-1">{edu.details}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Academic Projects & Capstone */}
          <div className="mb-6">
            <h2 className="text-xs uppercase font-bold tracking-wider text-blue-950 bg-blue-50 px-2 py-1 rounded mb-3">
              2. Capstone Projects &amp; Software Implementations
            </h2>
            <div className="space-y-3 text-xs pl-2">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="font-bold text-slate-950 flex justify-between">
                    <span>{proj.title}</span>
                    <span className="text-[11px] font-mono text-slate-500 font-normal">{proj.technologies}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5 leading-relaxed">{proj.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Work / Apprenticeships */}
          {experience.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs uppercase font-bold tracking-wider text-blue-950 bg-blue-50 px-2 py-1 rounded mb-3">
                3. Industrial Apprenticeships &amp; Experience
              </h2>
              <div className="space-y-3 text-xs pl-2">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{exp.title}</span>
                      <span className="text-slate-500 font-normal">{exp.duration}</span>
                    </div>
                    <div className="text-slate-700 font-medium">{exp.company}</div>
                    <p className="text-slate-600 mt-0.5 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technical Skills */}
          <div className="mb-6">
            <h2 className="text-xs uppercase font-bold tracking-wider text-blue-950 bg-blue-50 px-2 py-1 rounded mb-2">
              4. Technical &amp; Computational Skills
            </h2>
            <div className="flex flex-wrap gap-1.5 pl-2">
              {skills.map((s) => (
                <span
                  key={s.id}
                  className="px-2 py-1 text-[11px] bg-slate-100 border border-slate-200 rounded font-medium text-slate-800"
                >
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          {showWatermark && <FreeWatermarkFooter />}
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 4: MODERN EXECUTIVE (Premium Tier+)
       Deep navy banner, dual-column structure, executive polish
    ---------------------------------------------------- */
    case 4:
      return (
        <div className="resume-print-target bg-white text-slate-900 shadow-xl border border-slate-200 rounded-xl max-w-4xl mx-auto font-sans min-h-[1050px] relative text-left overflow-hidden">
          {/* Executive Header Banner */}
          <div className="bg-slate-950 text-white p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-[10px] font-mono tracking-widest text-amber-400 uppercase font-bold">
                EXECUTIVE RESUME PROFILE
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1 text-white">
                {personal.fullName}
              </h1>
              <p className="text-sm font-medium text-cyan-300 mt-1">{personal.headline}</p>

              <div className="flex flex-wrap gap-4 text-xs text-slate-300 mt-4">
                <span>{personal.email}</span>
                <span>{personal.phone}</span>
                <span>{personal.location}</span>
              </div>
            </div>

            {personal.profilePhotoUrl && (
              <img
                src={personal.profilePhotoUrl}
                alt={personal.fullName}
                className="w-24 h-24 rounded-2xl object-cover ring-2 ring-amber-400 shadow-2xl shrink-0"
              />
            )}
          </div>

          <div className="p-8 sm:p-10 space-y-8">
            {aboutMe && (
              <div>
                <h3 className="text-xs uppercase font-bold text-slate-950 tracking-widest border-b border-slate-200 pb-1 mb-2">
                  Executive Summary
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{aboutMe}</p>
              </div>
            )}

            {/* Experience */}
            <div>
              <h3 className="text-xs uppercase font-bold text-slate-950 tracking-widest border-b border-slate-200 pb-1 mb-4">
                Leadership &amp; Professional Experience
              </h3>
              <div className="space-y-5">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative pl-4 border-l-2 border-amber-500">
                    <div className="flex justify-between items-baseline font-bold text-xs sm:text-sm text-slate-950">
                      <span>{exp.title}</span>
                      <span className="text-xs text-slate-500 font-normal">{exp.duration}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 mb-1">{exp.company}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Projects & Education in 2 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs uppercase font-bold text-slate-950 tracking-widest border-b border-slate-200 pb-1 mb-3">
                  Key Projects &amp; Implementations
                </h3>
                <div className="space-y-3 text-xs">
                  {projects.map((proj) => (
                    <div key={proj.id} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div className="font-bold text-slate-950">{proj.title}</div>
                      <p className="text-slate-600 mt-1 leading-relaxed">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase font-bold text-slate-950 tracking-widest border-b border-slate-200 pb-1 mb-3">
                  Education &amp; Core Credentials
                </h3>
                <div className="space-y-3 text-xs">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="font-bold text-slate-950">{edu.degree}</div>
                      <div className="text-slate-600">{edu.institution}</div>
                      <div className="text-slate-500 text-[11px]">{edu.duration}</div>
                    </div>
                  ))}

                  <div className="pt-2">
                    <div className="font-bold text-slate-950 mb-1 text-xs">Core Competencies:</div>
                    <div className="flex flex-wrap gap-1">
                      {skills.map((s) => (
                        <span key={s.id} className="px-2 py-0.5 text-[10px] bg-slate-200 text-slate-800 rounded">
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 5: CREATIVE VISUAL GRID (Premium Tier+)
       Modern colorful tags, clean card blocks, design-forward
    ---------------------------------------------------- */
    case 5:
      return (
        <div className="resume-print-target bg-white text-slate-900 p-8 sm:p-10 shadow-xl border border-slate-200 rounded-xl max-w-4xl mx-auto font-sans min-h-[1050px] relative text-left">
          <div className="flex items-center justify-between border-b-2 border-purple-100 pb-6 mb-8">
            <div>
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-700 rounded-full">
                Creative Portfolio Profile
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mt-2">{personal.fullName}</h1>
              <p className="text-sm font-semibold text-purple-700 mt-0.5">{personal.headline}</p>
            </div>
            {personal.profilePhotoUrl && (
              <img
                src={personal.profilePhotoUrl}
                alt={personal.fullName}
                className="w-20 h-20 rounded-2xl object-cover ring-2 ring-purple-500 shadow-md shrink-0"
              />
            )}
          </div>

          <div className="space-y-6">
            {aboutMe && (
              <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100 text-xs sm:text-sm text-slate-800 leading-relaxed">
                {aboutMe}
              </div>
            )}

            <div>
              <h3 className="text-xs uppercase font-extrabold tracking-wider text-purple-950 mb-3">
                Experience Timeline
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="font-bold text-slate-950 text-sm">{exp.title}</div>
                    <div className="text-purple-700 font-semibold mb-1">{exp.company}</div>
                    <div className="text-[10px] text-slate-500 mb-2">{exp.duration}</div>
                    <p className="text-slate-600 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase font-extrabold tracking-wider text-purple-950 mb-3">Featured Works</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm text-xs">
                    <div className="font-bold text-slate-950">{proj.title}</div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-3">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase font-extrabold tracking-wider text-purple-950 mb-2">Skill Arsenal</h3>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 text-xs font-medium rounded-lg bg-purple-50 text-purple-800 border border-purple-200"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 6: TECH DEVELOPER TERMINAL (Premium Tier+)
       Monospace, CLI prompt tags, engineered for devs
    ---------------------------------------------------- */
    case 6:
      return (
        <div className="resume-print-target bg-slate-950 text-slate-200 p-8 sm:p-10 shadow-2xl border border-slate-800 rounded-xl max-w-4xl mx-auto font-mono min-h-[1050px] relative text-left">
          {/* Terminal Title Bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span className="text-xs text-slate-400 ml-2">~/{portfolio.userSlug}/resume.sh</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-bold">STATUS: COMPILED</div>
          </div>

          <div className="space-y-6 text-xs sm:text-sm">
            {/* Developer Banner */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <div>
                <span className="text-emerald-400 text-xs">$ whoami</span>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-wide mt-1">
                  {personal.fullName}
                </h1>
                <p className="text-cyan-400 text-xs mt-0.5">{personal.headline}</p>
                <div className="text-[11px] text-slate-400 mt-2">
                  <span>{personal.email}</span> • <span>{personal.phone}</span> •{' '}
                  <span>{personal.location}</span>
                </div>
              </div>
              {personal.profilePhotoUrl && (
                <img
                  src={personal.profilePhotoUrl}
                  alt={personal.fullName}
                  className="w-20 h-20 rounded-xl object-cover border border-emerald-500 shadow-md shrink-0"
                />
              )}
            </div>

            {aboutMe && (
              <div>
                <span className="text-emerald-400 text-xs">$ cat about_me.md</span>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">{aboutMe}</p>
              </div>
            )}

            <div>
              <span className="text-emerald-400 text-xs">$ git log --experience</span>
              <div className="space-y-4 mt-2">
                {experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-emerald-500 pl-3">
                    <div className="text-white font-bold text-xs">{exp.title}</div>
                    <div className="text-cyan-300 text-[11px]">
                      {exp.company} • {exp.duration}
                    </div>
                    <p className="text-slate-400 text-xs mt-1 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-emerald-400 text-xs">$ ls -la ./projects/</span>
              <div className="space-y-2 mt-2">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-slate-900 p-2.5 rounded border border-slate-800 text-xs">
                    <span className="text-amber-400 font-bold">{proj.title}</span>
                    <span className="text-slate-500 ml-2 text-[10px]">({proj.technologies})</span>
                    <p className="text-slate-400 text-xs mt-1">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-emerald-400 text-xs">$ echo $STACK_SKILLS</span>
              <div className="flex flex-wrap gap-1 mt-2">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="px-2 py-0.5 text-[11px] bg-slate-900 border border-slate-700 text-emerald-300 rounded font-mono"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 7: ELEGANT CORPORATE NAVY (Elite Tier+)
       Dual-tone layout, executive serif, luxury corporate
    ---------------------------------------------------- */
    case 7:
      return (
        <div className="resume-print-target bg-slate-50 text-slate-900 shadow-2xl border border-slate-300 rounded-xl max-w-4xl mx-auto font-serif min-h-[1050px] relative text-left overflow-hidden">
          <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-950 text-white p-8 sm:p-12 text-center relative">
            {personal.profilePhotoUrl && (
              <div className="mb-4 flex justify-center">
                <img
                  src={personal.profilePhotoUrl}
                  alt={personal.fullName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-amber-400 shadow-xl"
                />
              </div>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-wide uppercase text-amber-300 font-serif">
              {personal.fullName}
            </h1>
            <p className="text-xs sm:text-sm font-sans font-medium text-slate-300 mt-1 uppercase tracking-widest">
              {personal.headline}
            </p>
            <div className="flex justify-center gap-4 text-xs font-sans text-slate-400 mt-3">
              <span>{personal.email}</span>
              <span>•</span>
              <span>{personal.phone}</span>
              <span>•</span>
              <span>{personal.location}</span>
            </div>
          </div>

          <div className="p-8 sm:p-12 space-y-6">
            {aboutMe && (
              <div>
                <h3 className="text-xs uppercase font-sans font-bold tracking-widest text-blue-950 border-b border-blue-200 pb-1 mb-2">
                  Executive Brief
                </h3>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-sans">{aboutMe}</p>
              </div>
            )}

            <div>
              <h3 className="text-xs uppercase font-sans font-bold tracking-widest text-blue-950 border-b border-blue-200 pb-1 mb-3">
                Professional Experience
              </h3>
              <div className="space-y-4 font-sans text-xs">
                {experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between font-bold text-slate-950">
                      <span>{exp.title}</span>
                      <span className="text-slate-500 font-normal">{exp.duration}</span>
                    </div>
                    <div className="text-blue-900 font-semibold mb-1">{exp.company}</div>
                    <p className="text-slate-700 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase font-sans font-bold tracking-widest text-blue-950 border-b border-blue-200 pb-1 mb-3">
                Education &amp; Academic Credentials
              </h3>
              <div className="space-y-2 font-sans text-xs">
                {education.map((edu) => (
                  <div key={edu.id} className="flex justify-between">
                    <div>
                      <strong className="text-slate-950">{edu.degree}</strong> • {edu.institution}
                    </div>
                    <span className="text-slate-500">{edu.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );

    /* ----------------------------------------------------
       TEMPLATE 8: DIAMOND GLASSMORPHIC (Diamond Tier Exclusive)
       Luxury dark glassmorphism, gold accents, VIP founder grade
    ---------------------------------------------------- */
    case 8:
      return (
        <div className="resume-print-target bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 p-8 sm:p-12 shadow-2xl border-2 border-amber-500/50 rounded-2xl max-w-4xl mx-auto font-sans min-h-[1050px] relative text-left">
          {/* Diamond Badge */}
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300 font-bold">
                DIAMOND GRADE VERIFIED PORTFOLIO
              </span>
            </div>
            <span className="text-xs font-mono text-cyan-400">JIGSY VIP PORTAL</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <h1 className="text-3xl sm:text-4xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-300">
                {personal.fullName}
              </h1>
              <p className="text-sm font-medium text-amber-300 mt-1">{personal.headline}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 mt-3 font-mono">
                <span>{personal.email}</span>
                <span>{personal.phone}</span>
                <span>{personal.location}</span>
              </div>
            </div>

            {personal.profilePhotoUrl && (
              <img
                src={personal.profilePhotoUrl}
                alt={personal.fullName}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-amber-400 shadow-2xl shrink-0"
              />
            )}
          </div>

          <div className="space-y-6 pt-6">
            {aboutMe && (
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {aboutMe}
              </div>
            )}

            <div>
              <h3 className="text-xs font-mono uppercase font-bold text-amber-300 tracking-wider mb-3">
                // EXECUTIVE EXPERIENCE
              </h3>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                    <div className="flex justify-between font-bold text-white text-sm">
                      <span>{exp.title}</span>
                      <span className="text-amber-400 font-normal">{exp.duration}</span>
                    </div>
                    <div className="text-cyan-400 font-semibold mb-1">{exp.company}</div>
                    <p className="text-slate-300 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase font-bold text-amber-300 tracking-wider mb-3">
                // FLAGSHIP INITIATIVES &amp; PROJECTS
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                    <div className="font-bold text-white text-sm">{proj.title}</div>
                    <p className="text-slate-400 mt-1 leading-relaxed">{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase font-bold text-amber-300 tracking-wider mb-2">
                // VERIFIED CAPABILITIES
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
  }
};
