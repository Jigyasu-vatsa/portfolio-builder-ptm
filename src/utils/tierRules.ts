import { SubscriptionTier, PlanDetail } from '../types';

export const PLANS_CONFIG: Record<SubscriptionTier, PlanDetail> = {
  free: {
    id: 'free',
    name: 'Basic / Student Plan',
    badge: '100% Free for Students',
    priceInr: 0,
    marketPriceInr: 25,
    discountPercent: 100,
    durationLabel: '1-Week',
    microPriceInr: 5,
    microLabel: '₹5 / 1-Week (Free for Students)',
    isAvailable: true,
    color: '#06b6d4',
    accentBg: 'bg-cyan-50 dark:bg-cyan-500/10 border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-400',
    description: 'Essential starter tier. Opt as student for instant free access or proceed paying ₹5 weekly basic fee on this browser.',
    features: [
      { text: 'Basic Resume & Portfolio Builder', included: true },
      { text: '1 Standard ATS Template (#1 Classic Clean)', included: true },
      { text: 'Unlimited High-Resolution PDF Downloads', included: true },
      { text: 'Student Status Verification (Instant Free Access)', included: true, highlight: true },
      { text: '100% Client-Side Private Storage (Cache-Based)', included: true },
      { text: 'Locked after initial creation (0 post-save edits)', included: true, highlight: true },
      { text: 'Official JIGSY Educational Watermark', included: true },
      { text: 'AI Auto-Suggestions', included: false },
      { text: 'Custom Portfolio Link (/portfolio/slug)', included: false },
    ],
    editLimit: 0,
    templateCount: 1,
    aiSuggestions: false,
    expertSuggestions: false,
    customSlug: false,
    revisionsLimit: 0,
    watermark: true,
  },
  premium: {
    id: 'premium',
    name: 'Premium Plan',
    badge: '₹10/week',
    priceInr: 10,
    marketPriceInr: 40,
    discountPercent: 75,
    durationLabel: '1-Week',
    microPriceInr: 10,
    microLabel: '₹10 / 1-Week',
    isAvailable: true,
    popular: true,
    color: '#3b82f6',
    accentBg: 'bg-blue-50 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/30 text-blue-800 dark:text-blue-400',
    description: 'Ideal for early-career professionals. 3 Templates, 2 post-creation revisions, and No Watermark on exported resumes.',
    features: [
      { text: 'Everything in Basic / Student', included: true },
      { text: '3 Professional Templates (#1 Classic, #2 Minimalist, #3 Academic)', included: true },
      { text: '2 Times Limited Post-Creation Editing', included: true, highlight: true },
      { text: 'Unlimited High-Res PDF Downloads', included: true },
      { text: 'No Watermark on Resumes & Portfolios', included: true, highlight: true },
      { text: 'Client-End Encrypted Storage (Cache-Dependent, No Login)', included: true },
      { text: 'AI Auto-Suggestions', included: false },
      { text: 'Server-Side Cloud Backup', included: false },
    ],
    editLimit: 2,
    templateCount: 3,
    aiSuggestions: false,
    expertSuggestions: false,
    customSlug: false,
    revisionsLimit: 2,
    watermark: false,
  },
  elite: {
    id: 'elite',
    name: 'Elite Plan',
    badge: '₹15/week',
    priceInr: 15,
    marketPriceInr: 60,
    discountPercent: 75,
    durationLabel: '1-Week',
    microPriceInr: 15,
    microLabel: '₹15 / 1-Week',
    isAvailable: true,
    color: '#a855f7',
    accentBg: 'bg-purple-50 dark:bg-purple-500/10 border-purple-300 dark:border-purple-500/30 text-purple-800 dark:text-purple-400',
    description: 'For ambitious software engineers & professionals. 5 Templates, unlimited editing anytime, AI bullet suggestions, and photo upload & crop.',
    features: [
      { text: 'Everything in Premium Plan', included: true },
      { text: '5 Custom Professional Templates (#1 to #5)', included: true },
      { text: 'Unlimited Editing Anytime', included: true, highlight: true },
      { text: 'Unlimited AI Auto Suggestions for Bullet Points & Summaries', included: true, highlight: true },
      { text: 'Unlimited Downloads', included: true },
      { text: 'Up to 5 Portfolio Revision Restores (Client Cache)', included: true },
      { text: 'Professional Photo Upload Attachment & Crop', included: true },
      { text: 'Server-Side Cloud Backup', included: false },
    ],
    editLimit: 'unlimited',
    templateCount: 5,
    aiSuggestions: true,
    expertSuggestions: false,
    customSlug: false,
    revisionsLimit: 5,
    watermark: false,
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond Plan',
    badge: 'Available soon',
    priceInr: 50,
    marketPriceInr: 150,
    discountPercent: 67,
    durationLabel: 'Available soon',
    microPriceInr: 50,
    microLabel: 'Available soon',
    isAvailable: false,
    color: '#f59e0b',
    accentBg: 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-400',
    description: 'Executive & Founder Grade with central cloud DB sync and shareable link. Available soon.',
    features: [
      { text: 'All Elite Tier Features Included', included: true },
      { text: 'All 8 Custom Templates (inc. Exclusive Diamond Glassmorphic)', included: true },
      { text: 'Server-Verified Cloud Database & Multi-Device Sync', included: true, highlight: true },
      { text: 'Custom Link to Share (like jigsy.in/portfolio/your_unique_id)', included: true, highlight: true },
      { text: 'Expert Portfolio & Resume Building Suggestions', included: true, highlight: true },
      { text: 'Unlimited Revisions & Version Time-Travel', included: true },
      { text: 'Priority ATS Verification & Profile Auditing', included: true },
      { text: 'Direct Consultation Channel with JIGSY R&D / Youth Cell', included: true },
    ],
    editLimit: 'unlimited',
    templateCount: 8,
    aiSuggestions: true,
    expertSuggestions: true,
    customSlug: true,
    revisionsLimit: 10,
    watermark: false,
  },
};

/**
 * Checks if a user is allowed to edit their portfolio based on their tier and previous edit count.
 */
export function canEditPortfolio(
  tier: SubscriptionTier,
  editsUsed: number,
  isInitialSaveDone: boolean
): { allowed: boolean; remaining: number | 'unlimited'; message: string } {
  // If user hasn't made their initial save yet, anyone can fill out their initial resume
  if (!isInitialSaveDone) {
    return {
      allowed: true,
      remaining: tier === 'free' ? 0 : tier === 'premium' ? 2 : 'unlimited',
      message: 'Initial portfolio draft in progress.',
    };
  }

  if (tier === 'elite' || tier === 'diamond') {
    return {
      allowed: true,
      remaining: 'unlimited',
      message: 'Unlimited edits enabled with your plan.',
    };
  }

  if (tier === 'premium') {
    const remaining = Math.max(0, 2 - editsUsed);
    return {
      allowed: remaining > 0,
      remaining,
      message:
        remaining > 0
          ? `${remaining} of 2 edits remaining on Premium Plan.`
          : 'Premium edit quota exhausted (2/2 edits used). Upgrade to Elite (₹15/wk) for unlimited edits.',
    };
  }

  // Free tier: no post-save edits allowed
  return {
    allowed: false,
    remaining: 0,
    message: 'Basic / Student Plan allows 1 initial creation with 0 further edits. Upgrade to Premium (₹10/wk) or Elite (₹15/wk) to make changes.',
  };
}

/**
 * Returns allowed template IDs for a given tier.
 * Template IDs:
 * 1: Classic Clean (Free)
 * 2: Minimalist Slate (Premium+)
 * 3: Academic Student (Premium+)
 * 4: Modern Executive (Elite+)
 * 5: Creative Visual Grid (Elite+)
 * 6: Tech Developer Terminal (Diamond - Available soon)
 * 7: Elegant Corporate Navy (Diamond - Available soon)
 * 8: Diamond Glassmorphic (Diamond - Available soon)
 */
export function getAllowedTemplateIds(tier: SubscriptionTier): number[] {
  switch (tier) {
    case 'free':
      return [1];
    case 'premium':
      return [1, 2, 3];
    case 'elite':
      return [1, 2, 3, 4, 5];
    case 'diamond':
      return [1, 2, 3, 4, 5, 6, 7, 8];
    default:
      return [1];
  }
}

export function isTemplateAllowed(templateId: number, tier: SubscriptionTier): boolean {
  return getAllowedTemplateIds(tier).includes(templateId);
}

export function canUseAiSuggestions(tier: SubscriptionTier): boolean {
  return tier === 'elite' || tier === 'diamond';
}

export function canUploadProfilePhoto(tier: SubscriptionTier): boolean {
  return tier === 'elite' || tier === 'diamond';
}

export function canUseCustomSlug(tier: SubscriptionTier): boolean {
  return tier === 'diamond';
}

export function getMaxRevisions(tier: SubscriptionTier): number {
  return PLANS_CONFIG[tier].revisionsLimit;
}

export function shouldShowWatermark(tier: SubscriptionTier): boolean {
  return PLANS_CONFIG[tier].watermark;
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Checks if switching to targetTier is allowed given currentTier and remaining active validity.
 * Elite and Diamond tiers cannot be downgraded to Premium or Free while active subscription remains.
 */
export function canSwitchTier(
  currentTier: SubscriptionTier,
  targetTier: SubscriptionTier,
  activeUntil?: string
): { allowed: boolean; reason?: string } {
  // Diamond plan is currently available soon
  if (targetTier === 'diamond') {
    return {
      allowed: false,
      reason: 'Diamond Plan is currently unavailable for new activations (Available soon). Server-side cloud database sync is undergoing capacity scaling. Please use Elite Plan for full access.',
    };
  }

  const tierRanks: Record<SubscriptionTier, number> = {
    free: 0,
    premium: 1,
    elite: 2,
    diamond: 3,
  };

  const currentRank = tierRanks[currentTier] ?? 0;
  const targetRank = tierRanks[targetTier] ?? 0;

  if (targetRank >= currentRank) {
    return { allowed: true };
  }

  // Downgrade attempted
  if (currentTier === 'elite' || currentTier === 'diamond') {
    const isStillActive = !activeUntil || new Date(activeUntil).getTime() > Date.now();
    if (isStillActive) {
      const expiryFormatted = activeUntil
        ? new Date(activeUntil).toLocaleDateString('en-IN')
        : 'active subscription period';
      return {
        allowed: false,
        reason: `You are currently subscribed to ${PLANS_CONFIG[currentTier].name} (active until ${expiryFormatted}). ${PLANS_CONFIG[currentTier].name} already includes all features of ${PLANS_CONFIG[targetTier].name} plus unlimited edits, AI suggestions, and priority template rendering. Downgrading is disabled during active validity to protect your account benefits.`,
      };
    }
  }

  return { allowed: true };
}

