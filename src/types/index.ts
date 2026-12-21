export type SubscriptionTier = 'free' | 'premium' | 'elite' | 'diamond';

export interface PlanDetail {
  id: SubscriptionTier;
  name: string;
  badge: string;
  priceInr: number;
  marketPriceInr: number;
  discountPercent: number;
  durationLabel: string;
  popular?: boolean;
  color: string;
  accentBg: string;
  description: string;
  features: {
    text: string;
    included: boolean;
    highlight?: boolean;
  }[];
  editLimit: number | 'unlimited';
  templateCount: number;
  aiSuggestions: boolean;
  expertSuggestions: boolean;
  customSlug: boolean;
  revisionsLimit: number;
  watermark: boolean;
  isAvailable?: boolean;
  microPriceInr?: number;
  microLabel?: string;
  monthlyAdvertisedInr?: number;
}

export interface PaymentTransaction {
  id: string;
  userId: string;
  username: string;
  tier: SubscriptionTier;
  amountInr: number;
  marketPriceInr: number;
  utrOrRefNumber: string;
  status: 'pending' | 'verified' | 'rejected';
  paymentMethod: 'UPI' | 'QR_CODE' | 'DIRECT_MERCHANT';
  createdAt: string;
  verifiedAt?: string;
  adminNotes?: string;
}

export interface PersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
  profilePhotoUrl?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  duration: string;
  score?: string;
  details?: string;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location?: string;
  duration: string;
  description: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: 'technical' | 'soft' | 'tools' | 'languages';
  level?: 'Beginner' | 'Intermediate' | 'Expert';
}

export interface ProjectItem {
  id: string;
  title: string;
  technologies: string;
  description: string;
  link?: string;
  githubLink?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  credentialUrl?: string;
}

export interface PortfolioData {
  id: string;
  userSlug: string;
  selectedTemplateId: number;
  updatedAt: string;
  personal: PersonalInfo;
  aboutMe: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
}

export interface PortfolioRevision {
  id: string;
  timestamp: string;
  revisionNumber: number;
  summary: string;
  data: PortfolioData;
}

export interface StudentVerification {
  isVerified: boolean;
  institutionName: string;
  studentIdNumber: string;
  degreeDepartment: string;
  graduationYear: string;
  idCardPhotoUrl?: string;
  submittedAt: string;
}

export interface UpiPaymentOrder {
  orderId: string;
  tier: SubscriptionTier;
  amountInr: number;
  upiUri: string;
  qrPayload: string;
  createdAt: string;
  expiresAt: string;
}

export interface UserAccount {
  id: string;
  username: string;
  email: string;
  tier: SubscriptionTier;
  createdAt: string;
  expiresAt?: string;
  activeUntil?: string;
  editsUsed: number;
  isInitialSaveDone: boolean;
  customSlug?: string;
  studentVerification?: StudentVerification;
}

export interface CorporateVertical {
  id: string;
  code: string;
  name: string;
  divisionTitle: string;
  focusArea: string;
  tagline: string;
  description: string;
  coreOperations: string[];
  deliverables: string;
  colorScheme: string;
  iconName: string;
  status: 'Active Operations' | 'Under Active Development' | 'Specialized Cell';
}
