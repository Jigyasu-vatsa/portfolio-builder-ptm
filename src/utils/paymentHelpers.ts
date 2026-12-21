import type { SubscriptionTier } from '../types/index.ts';

export const WEEKLY_PLAN_PRICES_INR: Record<'free' | 'basic' | 'premium' | 'elite', number> = {
  free: 5,
  basic: 5,
  premium: 10,
  elite: 15,
};

export function getPlanWeeklyAmountInr(tier: string): number {
  const normalized = String(tier).trim().toLowerCase();
  if (normalized === 'free' || normalized === 'basic') return WEEKLY_PLAN_PRICES_INR.basic;
  if (normalized === 'elite') return WEEKLY_PLAN_PRICES_INR.elite;
  return WEEKLY_PLAN_PRICES_INR.premium;
}

export function computeWeeklyExpiryIso(nowMs: number = Date.now(), days: number = 7): string {
  return new Date(nowMs + days * 86400000).toISOString();
}

export function resolveStudentTierPreservation(
  currentTier: SubscriptionTier,
  currentActiveUntil?: string,
  nowMs: number = Date.now()
): { tier: SubscriptionTier; activeUntil: string } {
  const preservedTier: SubscriptionTier =
    currentTier === 'elite' || currentTier === 'premium' || currentTier === 'diamond'
      ? currentTier
      : 'free';

  const activeUntil =
    preservedTier !== 'free' && currentActiveUntil
      ? currentActiveUntil
      : computeWeeklyExpiryIso(nowMs, 7);

  return { tier: preservedTier, activeUntil };
}

export interface PaytmPaymentModeRule {
  mode: string;
  channels?: string[];
}

export const PAYTM_ZERO_MDR_ENABLE_MODES: PaytmPaymentModeRule[] = [
  { mode: 'UPI', channels: ['UPI', 'UPIPUSH', 'UPIPUSHEXPRESS'] },
  { mode: 'DEBIT_CARD', channels: ['VISA', 'MASTER', 'RUPAY'] },
  { mode: 'NET_BANKING' },
];

export const PAYTM_ZERO_MDR_DISABLE_MODES: PaytmPaymentModeRule[] = [
  { mode: 'CREDIT_CARD' },
  { mode: 'BALANCE' },
  { mode: 'PAYTM_DIGITAL_CREDIT' },
  { mode: 'EMI' },
];

export const ALLOWED_ZERO_MDR_RESPONSE_MODES = new Set([
  'UPI',
  'UPIPUSH',
  'UPIPUSHEXPRESS',
  'DEBIT_CARD',
  'DC',
  'NET_BANKING',
  'NB',
]);

export function resolvePaytmEnv(env?: string, websiteName?: string, mid?: string): 'staging' | 'production' {
  const normalizedEnv = String(env || '').trim().toLowerCase();
  if (normalizedEnv === 'production') return 'production';
  if (normalizedEnv === 'staging') {
    const normalizedSite = String(websiteName || '').trim().toUpperCase();
    if (normalizedSite === 'DEFAULT') return 'production';
    return 'staging';
  }
  const normalizedSite = String(websiteName || '').trim().toUpperCase();
  if (normalizedSite === 'DEFAULT') return 'production';
  const cleanMid = String(mid || '').trim();
  if (cleanMid && cleanMid !== 'ZixqIi21366043467332' && normalizedSite !== 'WEBSTAGING') {
    return 'production';
  }
  return 'staging';
}

export function resolvePaytmHost(env?: string): string {
  return String(env || '').trim().toLowerCase() === 'production'
    ? 'https://secure.paytmpayments.com'
    : 'https://securestage.paytmpayments.com';
}

export function resolvePaytmCallbackUrl(
  origin: string,
  orderId: string,
  customCallbackUrl?: string
): string {
  const custom = String(customCallbackUrl || '').trim();
  if (custom) {
    return custom.replace(/\{ORDER_ID\}/g, encodeURIComponent(orderId));
  }
  const cleanOrigin = String(origin || 'http://localhost:3000').trim().replace(/\/$/, '');
  return `${cleanOrigin}/api/payments/paytm/callback`;
}

export function resolvePaytmChannelId(userAgent?: string, override?: string): 'WEB' | 'WAP' {
  const normalizedOverride = String(override || '').trim().toUpperCase();
  if (normalizedOverride === 'WAP') return 'WAP';
  if (normalizedOverride === 'WEB') return 'WEB';
  if (userAgent && /android|iphone|ipad|ipod|mobile/i.test(userAgent)) {
    return 'WAP';
  }
  return 'WEB';
}

export function isAllowedZeroMdrPaymentMode(paymentMode?: string): boolean {
  if (!paymentMode) return true;
  const normalized = String(paymentMode).trim().toUpperCase();
  if (!normalized) return true;
  return ALLOWED_ZERO_MDR_RESPONSE_MODES.has(normalized);
}

export interface PaytmInitiateParams {
  mid: string;
  websiteName: string;
  orderId: string;
  custId: string;
  amountInr: number;
  callbackUrl: string;
  email?: string;
  mobile?: string;
}

export function buildPaytmInitiateBody(params: PaytmInitiateParams) {
  const userInfo: Record<string, string> = {
    custId: params.custId,
  };
  if (params.email) userInfo.email = params.email;
  if (params.mobile) userInfo.mobile = params.mobile;

  return {
    requestType: 'Payment',
    mid: params.mid,
    websiteName: params.websiteName,
    orderId: params.orderId,
    callbackUrl: params.callbackUrl,
    txnAmount: {
      value: Number(params.amountInr).toFixed(2),
      currency: 'INR',
    },
    userInfo,
    enablePaymentMode: PAYTM_ZERO_MDR_ENABLE_MODES,
    disablePaymentMode: PAYTM_ZERO_MDR_DISABLE_MODES,
  };
}

export interface PaytmGatewayRejection {
  gatewayStatus: 'merchant_not_activated' | 'checksum_invalid' | 'gateway_rejected';
  paytmCode: string;
  error: string;
}

export function formatPaytmGatewayRejection(params: {
  code: string | number;
  rawMsg?: string;
  mid: string;
  websiteName: string;
}): PaytmGatewayRejection {
  const paytmCode = String(params.code || 'GATEWAY_ERROR').trim();
  const rawMsg = String(params.rawMsg || '').trim();

  if (paytmCode === '239' || paytmCode === '501' || /system\s*error/i.test(rawMsg)) {
    return {
      gatewayStatus: 'merchant_not_activated',
      paytmCode,
      error: `Paytm Staging Error (Code ${paytmCode}): Your checksum & ${params.websiteName} config are valid, but Paytm's staging server has not activated JS Checkout transactions on Test MID ${params.mid}. To test payments right away, open "Production API Details" in Paytm Dashboard, map your Website callback URL (/api/payments/paytm/callback), and set PAYTM_ENV=production, PAYTM_MID, PAYTM_MERCHANT_KEY & PAYTM_WEBSITE=DEFAULT in Settings > Secrets — or ask Paytm Merchant Support to enable staging checkout on ${params.mid}.`,
    };
  }

  if (paytmCode === '2005') {
    return {
      gatewayStatus: 'checksum_invalid',
      paytmCode,
      error: `Paytm Checksum Mismatch (Code 2005): Verify that PAYTM_MERCHANT_KEY matches Merchant ID ${params.mid} in server Secrets.`,
    };
  }

  const sanitizedMsg = rawMsg
    ? rawMsg.replace(/system\s*error/gi, 'Gateway service unavailable')
    : 'Unable to generate Paytm transaction token.';

  return {
    gatewayStatus: 'gateway_rejected',
    paytmCode,
    error: `Paytm Gateway Response (${paytmCode}): ${sanitizedMsg}`,
  };
}

export function inferTierFromPaytmOrderId(orderId: string): 'free' | 'premium' | 'elite' {
  const upper = String(orderId || '').toUpperCase();
  if (upper.includes('_ELITE_') || upper.startsWith('JIGSY_ELITE')) return 'elite';
  if (upper.includes('_FREE_') || upper.includes('_BASIC_') || upper.startsWith('JIGSY_FREE')) return 'free';
  return 'premium';
}

export function buildPaytmShowPaymentPageUrl(host: string, mid: string, orderId: string): string {
  const cleanHost = String(host || 'https://securestage.paytmpayments.com').replace(/\/$/, '');
  return `${cleanHost}/theia/api/v1/showPaymentPage?mid=${encodeURIComponent(mid)}&orderId=${encodeURIComponent(orderId)}`;
}

export interface AiSuggestContext {
  headline?: string;
  aboutMe?: string;
  skills?: Array<{ name?: string } | string>;
  education?: Array<{ degree?: string; institution?: string }>;
  experience?: Array<{ title?: string; company?: string }>;
}

export interface AiTargetItem {
  title?: string;
  company?: string;
  duration?: string;
  technologies?: string;
  description?: string;
}

export function buildResumeAiPrompt(
  type: 'summary' | 'experience' | 'project',
  portfolioContext?: AiSuggestContext,
  targetItem?: AiTargetItem
): string {
  const headline = String(portfolioContext?.headline || 'Software Engineer').trim();
  const skills = Array.isArray(portfolioContext?.skills)
    ? portfolioContext.skills
        .map((s) => (typeof s === 'string' ? s : s?.name))
        .filter(Boolean)
        .slice(0, 14)
        .join(', ')
    : '';
  const educationSummary = Array.isArray(portfolioContext?.education)
    ? portfolioContext.education
        .map((e) => `${e?.degree || ''} at ${e?.institution || ''}`.trim())
        .filter((v) => v && v !== 'at')
        .slice(0, 2)
        .join('; ')
    : '';
  const expSummary = Array.isArray(portfolioContext?.experience)
    ? portfolioContext.experience
        .map((ex) => `${ex?.title || ''} at ${ex?.company || ''}`.trim())
        .filter((v) => v && v !== 'at')
        .slice(0, 3)
        .join('; ')
    : '';

  if (type === 'experience') {
    return `Rewrite and sharpen this resume work experience description into 2 concise, high-impact, ATS-friendly sentences highlighting measurable impact and technical ownership. Return ONLY the improved description text without markdown headings or bullet asterisks.

Candidate Role: ${headline}
Position Title: ${targetItem?.title || 'Engineer'}
Company: ${targetItem?.company || 'Organization'}
Duration: ${targetItem?.duration || ''}
Current Draft: ${targetItem?.description || 'Worked on software development and REST APIs.'}
Key Skills: ${skills}`;
  }

  if (type === 'project') {
    return `Write a crisp, recruiter-ready 2-sentence project description emphasizing architecture, problem solved, and technical outcomes for an ATS resume. Return ONLY the final description text without markdown formatting.

Project Title: ${targetItem?.title || 'Software Project'}
Technologies: ${targetItem?.technologies || skills}
Current Draft: ${targetItem?.description || 'Built a web application.'}`;
  }

  return `Write a compelling, ATS-optimized 3-sentence professional resume summary tailored to this candidate. Emphasize domain expertise, engineering impact, and technical strengths. Return ONLY the paragraph text without quotation marks or headings.

Target Role / Headline: ${headline}
Education: ${educationSummary || 'B.Tech / Undergraduate Studies'}
Experience Highlights: ${expSummary || 'Software Engineering & Projects'}
Core Skills: ${skills || 'Full-Stack Development, Data Structures & Algorithms'}
Existing Summary Draft: ${portfolioContext?.aboutMe || ''}`;
}
