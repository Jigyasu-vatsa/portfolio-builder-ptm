import { PortfolioData } from '../types';

export const INITIAL_PORTFOLIO: PortfolioData = {
  id: 'portfolio-jigsy-demo',
  userSlug: 'jigyasu-vatsa',
  selectedTemplateId: 1,
  updatedAt: new Date().toISOString(),
  personal: {
    fullName: 'Jigyasu Vatsa',
    headline: 'Software Engineer & Algorithmic Systems Researcher',
    email: 'jigsy25@gmail.com',
    phone: '+91 94314 00022',
    location: 'Darbhanga, Bihar, India',
    website: 'https://jigsy.in',
    linkedin: 'https://linkedin.com/in/jigyasu-vatsa',
    github: 'https://github.com/jigyasu-vatsa',
    profilePhotoUrl: '/assets/aistudio/image_bdd66c74.png',
  },
  aboutMe:
    'Dedicated Software Architect and Algorithmic Systems Researcher with proven expertise in high-concurrency architectures, circular economy resource allocation heuristics, and full-stack software development. Author of "Mastering DSA Without Fear" (published on Amazon) and founder of JIGSY INDIA.',
  education: [
    {
      id: 'edu-1',
      degree: 'Bachelor of Technology (B.Tech) in Computer Science & Engineering',
      institution: 'APJ Abdul Kalam Technological University / Engineering Institute',
      duration: '2020 - 2024',
      score: '8.9 CGPA / First Class with Distinction',
      details: 'Specialized in Design & Analysis of Algorithms, Distributed Databases, and Compiler Systems.',
    },
    {
      id: 'edu-2',
      degree: 'Senior Secondary Certificate (Class XII, PCM & CS)',
      institution: 'Central Board of Secondary Education (CBSE)',
      duration: '2018 - 2020',
      score: '92.4%',
      details: 'Gold Medalist in Regional Science Olympiad & Inter-School Mathematics Competition.',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      title: 'Founder & Principal Software Engineer',
      company: 'Jigyasu Integrated Global Services Pvt. Ltd. (JIGSY INDIA)',
      location: 'Darbhanga, India',
      duration: 'Jan 2024 - Present',
      description:
        'Architected high-throughput Applicant Tracking System (ATS) and real-time collaboration messenger. Spearheaded R&D on Priority-Based Decay Allocation Heuristics published with Springer Nature.',
    },
    {
      id: 'exp-2',
      title: 'Systems Research Fellow & Algorithm Engineer',
      company: 'Advanced Computational Heuristics Lab',
      location: 'Remote',
      duration: 'Aug 2022 - Dec 2023',
      description:
        'Developed cryptographic supply verification algorithms and simulated Tatkal high-concurrency ticket locking mechanisms under millisecond race conditions using MySQL & Redis locks.',
    },
  ],
  skills: [
    { id: 'sk-1', name: 'Python & FastAPI', category: 'technical', level: 'Expert' },
    { id: 'sk-2', name: 'React & TypeScript', category: 'technical', level: 'Expert' },
    { id: 'sk-3', name: 'Data Structures & Algorithms', category: 'technical', level: 'Expert' },
    { id: 'sk-4', name: 'MySQL & PostgreSQL Tuning', category: 'technical', level: 'Intermediate' },
    { id: 'sk-5', name: 'Distributed Systems & Microservices', category: 'technical', level: 'Intermediate' },
    { id: 'sk-6', name: 'Git & CI/CD GitHub Actions', category: 'tools', level: 'Intermediate' },
    { id: 'sk-7', name: 'Technical Textbook Authoring', category: 'soft', level: 'Expert' },
    { id: 'sk-8', name: 'Mentorship & Capstone Co-Guidance', category: 'soft', level: 'Expert' },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Jigs Portfolio Builder & Resume Engine',
      technologies: 'React, TypeScript, Tailwind CSS, Local Storage, Print Engine',
      description:
        'Multi-tier portfolio and resume builder enabling students to build verified portfolios for free with custom template renderers and export to high-res PDF.',
      link: 'https://jigsy.in',
      githubLink: 'https://github.com/jigyasu-vatsa/jigs-portfolio-builder',
    },
    {
      id: 'proj-2',
      title: 'Springer Nature Decay Allocation Heuristic Simulator',
      technologies: 'Python, NumPy, Matplotlib, Distributed Queue',
      description:
        'Simulated priority-decay resource distribution across circular economy nodes, achieving 34% reduction in systemic waste under constrained supply.',
      link: 'https://jigsy.in/rnd',
      githubLink: 'https://github.com/jigyasu-vatsa/decay-allocation-heuristics',
    },
    {
      id: 'proj-3',
      title: 'Real-Time WebSocket Enterprise Messenger',
      technologies: 'Node.js, WebSockets, Redis Pub/Sub, React',
      description:
        'Sub-15ms latency enterprise chat platform with end-to-end payload encryption and channels for corporate advisory and candidate tracking.',
      link: 'https://jigsy.in/tech',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Springer Nature Published Author in Computer Science',
      issuer: 'Springer Nature Research Proceedings',
      issueDate: '2024',
    },
    {
      id: 'cert-2',
      name: 'Class 3 Digital Signature Certification (DSC)',
      issuer: 'JIGSY Consult Advisory Cell',
      issueDate: '2024',
    },
    {
      id: 'cert-3',
      name: 'Global ISBN Registered Author ("Mastering DSA Without Fear")',
      issuer: 'Raja Rammohun Roy National Agency for ISBN',
      issueDate: '2023',
    },
  ],
};
