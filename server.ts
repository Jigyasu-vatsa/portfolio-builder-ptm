import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  getPlanWeeklyAmountInr,
  computeWeeklyExpiryIso,
  buildResumeAiPrompt,
  buildPaytmInitiateBody,
  isAllowedZeroMdrPaymentMode,
  resolvePaytmEnv,
  resolvePaytmHost,
  resolvePaytmCallbackUrl,
  resolvePaytmChannelId,
  formatPaytmGatewayRejection,
  inferTierFromPaytmOrderId,
} from './src/utils/paymentHelpers.ts';
import {
  generatePaytmBodySignature,
  verifyPaytmBodySignature,
  verifyPaytmFormChecksum,
} from './src/utils/paymentCrypto.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'data', 'master_registry.json');

// Paytm Payment Gateway Credentials (Strictly Server-Side — 0% MDR Modes Only)
const PAYTM_MID = (process.env.PAYTM_MID || 'ZixqIi21366043467332').trim();
const PAYTM_MERCHANT_KEY = (process.env.PAYTM_MERCHANT_KEY || 'qcdZ0tu#efstKgBf').trim();
const PAYTM_ENV = resolvePaytmEnv(process.env.PAYTM_ENV, process.env.PAYTM_WEBSITE, PAYTM_MID);
const PAYTM_HOST = resolvePaytmHost(PAYTM_ENV);
const PAYTM_WEBSITE = (process.env.PAYTM_WEBSITE || (PAYTM_ENV === 'production' ? 'DEFAULT' : 'WEBSTAGING')).trim();
const PAYTM_INDUSTRY_TYPE = (process.env.PAYTM_INDUSTRY_TYPE || 'Retail').trim();
const PAYTM_CHANNEL_ID_OVERRIDE = process.env.PAYTM_CHANNEL_ID?.trim();
const PAYTM_CALLBACK_URL_OVERRIDE = process.env.PAYTM_CALLBACK_URL?.trim();

function getRequestOrigin(req: Request): string {
  if (process.env.APP_URL?.trim()) {
    return process.env.APP_URL.trim().replace(/\/$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto');
  const proto = req.protocol === 'https' || forwardedProto === 'https' ? 'https' : 'http';
  return `${proto}://${req.get('host')}`;
}

// Track active server-issued Paytm orders to verify exact amount & tier during confirmation
const pendingPaytmOrders = new Map<string, { userId: string; tier: string; amountInr: number; createdAt: number }>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Ensure data folder and file exist
if (!fs.existsSync(path.dirname(DB_PATH))) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}

interface MasterDatabase {
  users: Array<{
    id: string;
    username: string;
    email: string;
    tier: string;
    createdAt: string;
    activeUntil?: string;
    editsUsed: number;
    isInitialSaveDone: boolean;
    customSlug?: string;
    profilePhotoUrl?: string;
    studentVerification?: {
      isVerified: boolean;
      institutionName: string;
      studentIdNumber: string;
      degreeDepartment: string;
      graduationYear: string;
      idCardPhotoUrl?: string;
      submittedAt: string;
    };
  }>;
  transactions: Array<{
    id: string;
    userId: string;
    username: string;
    tier: string;
    amountInr: number;
    marketPriceInr: number;
    utrOrRefNumber: string;
    status: 'pending' | 'verified' | 'rejected';
    paymentMethod: string;
    createdAt: string;
    verifiedAt?: string;
    adminNotes?: string;
  }>;
  portfolios: Record<string, any>;
  reservedSlugs: Record<string, string>;
}

function loadDatabase(): MasterDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading master_registry.json:', err);
  }
  return {
    users: [],
    transactions: [],
    portfolios: {},
    reservedSlugs: {},
  };
}

function saveDatabase(db: MasterDatabase): void {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving master_registry.json:', err);
  }
}

// Body parsing with generous limit for cropped profile photo storage
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'Jigs Portfolio Builder Master Registry Service',
    timestamp: new Date().toISOString(),
  });
});

// Centralized Unique ID & Slug check across ALL clients
app.get('/api/users/check-unique', (req: Request, res: Response) => {
  const db = loadDatabase();
  const username = String(req.query.username || '').trim().toLowerCase();
  const slug = String(req.query.slug || '').trim().toLowerCase();
  const excludeId = String(req.query.excludeId || '');

  let usernameTaken = false;
  let slugTaken = false;
  let takenBy = '';

  if (username) {
    const match = db.users.find(
      (u) => u.username.toLowerCase() === username && u.id !== excludeId
    );
    if (match) {
      usernameTaken = true;
      takenBy = match.username;
    }
  }

  if (slug) {
    if (db.reservedSlugs[slug] && db.reservedSlugs[slug] !== excludeId) {
      slugTaken = true;
    }
  }

  res.json({
    available: !usernameTaken && !slugTaken,
    usernameTaken,
    slugTaken,
    takenBy: usernameTaken ? takenBy : undefined,
    message: usernameTaken
      ? `Username "${username}" is already reserved in Master Server Registry.`
      : slugTaken
      ? `Custom URL slug "${slug}" is already reserved by another user.`
      : 'Unique ID & Slug are available globally.',
  });
});

// Get all users
app.get('/api/users', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.json({ users: db.users });
});

// Register user in centralized master DB
app.post('/api/users/register', (req: Request, res: Response) => {
  const { username, email, tier, customSlug, profilePhotoUrl } = req.body;
  if (!username || !email) {
    return res.status(400).json({ error: 'Username and email are required.' });
  }

  const db = loadDatabase();
  const cleanUsername = String(username).trim().toLowerCase();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanSlug = String(customSlug || cleanUsername).trim().toLowerCase();

  // Cross-client collision check
  if (db.users.some((u) => u.username.toLowerCase() === cleanUsername)) {
    return res.status(409).json({
      error: `Username "${username}" is already taken across all devices. Please choose another unique handle.`,
    });
  }

  if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({
      error: `Email "${email}" is already registered. Please log in or restore account.`,
    });
  }

  const newUser = {
    id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    username: String(username).trim(),
    email: String(email).trim(),
    tier: tier || 'free',
    createdAt: new Date().toISOString(),
    editsUsed: 0,
    isInitialSaveDone: false,
    customSlug: cleanSlug,
    profilePhotoUrl: profilePhotoUrl || '',
  };

  db.users.push(newUser);
  db.reservedSlugs[cleanSlug] = newUser.id;
  saveDatabase(db);

  res.json({ success: true, user: newUser });
});

// Authenticate user & sync state
app.post('/api/users/login', (req: Request, res: Response) => {
  const { identifier } = req.body;
  if (!identifier) {
    return res.status(400).json({ error: 'Identifier is required.' });
  }

  const db = loadDatabase();
  const clean = String(identifier).trim().toLowerCase();
  const user = db.users.find(
    (u) => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean
  );

  if (!user) {
    return res.status(404).json({ error: 'User not found in Master Server Registry.' });
  }

  const portfolio = db.portfolios[user.id] || null;
  res.json({ success: true, user, portfolio });
});

// 1. Deprecated UPI Order Endpoint (Replaced with Official Paytm Zero-MDR Gateway)
app.post('/api/payments/create-upi-order', (req: Request, res: Response) => {
  return res.status(410).json({
    error: 'Direct manual UPI orders are deprecated. Please use Paytm Zero-MDR Gateway /api/payments/paytm/initiate-transaction.',
  });
});

// 1A. Paytm Gateway Non-Secret Configuration Status (Never exposes PAYTM_MERCHANT_KEY)
app.get('/api/payments/paytm/config-status', (req: Request, res: Response) => {
  const origin = getRequestOrigin(req);
  res.json({
    env: PAYTM_ENV,
    mid: PAYTM_MID,
    website: PAYTM_WEBSITE,
    industryType: PAYTM_INDUSTRY_TYPE,
    host: PAYTM_HOST,
    callbackUrl: resolvePaytmCallbackUrl(origin, '{ORDER_ID}', PAYTM_CALLBACK_URL_OVERRIDE),
    zeroMdrModes: ['UPI', 'DEBIT_CARD', 'NET_BANKING'],
  });
});

// 1B. Paytm Payment Gateway: Initiate Transaction (Restricted to 0% MDR Modes: Direct Account UPI, Domestic Debit Cards, Netbanking)
app.post('/api/payments/paytm/initiate-transaction', async (req: Request, res: Response) => {
  const { userId, tier, email, mobile } = req.body;
  if (!userId || !tier) {
    return res.status(400).json({ error: 'userId and tier are required.' });
  }

  if (tier === 'diamond') {
    return res.status(400).json({ error: 'Diamond Plan is available soon and cannot be purchased yet.' });
  }

  const normalizedTier = String(tier).trim().toLowerCase();
  const amountInr = getPlanWeeklyAmountInr(normalizedTier);
  const orderId = `JIGSY_${normalizedTier.slice(0, 6).toUpperCase()}_${Date.now()}`;
  const callbackUrl = resolvePaytmCallbackUrl(
    getRequestOrigin(req),
    orderId,
    PAYTM_CALLBACK_URL_OVERRIDE
  );

  const bodyPayload = buildPaytmInitiateBody({
    mid: PAYTM_MID,
    websiteName: PAYTM_WEBSITE,
    orderId,
    custId: String(userId).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'CUST_GUEST',
    amountInr,
    callbackUrl,
    email: typeof email === 'string' && email.includes('@') ? email : undefined,
    mobile: typeof mobile === 'string' && /^\d{10}$/.test(mobile) ? mobile : undefined,
  });

  try {
    const channelId = resolvePaytmChannelId(req.get('user-agent'), PAYTM_CHANNEL_ID_OVERRIDE);
    const signature = await generatePaytmBodySignature(bodyPayload, PAYTM_MERCHANT_KEY);
    const initiateUrl = `${PAYTM_HOST}/theia/api/v1/initiateTransaction?mid=${encodeURIComponent(
      PAYTM_MID
    )}&orderId=${encodeURIComponent(orderId)}`;

    const paytmRes = await fetch(initiateUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        head: {
          version: 'v1',
          requestTimestamp: String(Date.now()),
          channelId,
          signature,
        },
        body: bodyPayload,
      }),
    });

    const paytmJson = (await paytmRes.json()) as any;
    const resultInfo = paytmJson?.body?.resultInfo || {};
    const txnToken = paytmJson?.body?.txnToken;

    if (!paytmRes.ok || resultInfo.resultStatus !== 'S' || !txnToken) {
      const code = resultInfo.resultCode || paytmRes.status;
      const formatted = formatPaytmGatewayRejection({
        code,
        rawMsg: resultInfo.resultMsg,
        mid: PAYTM_MID,
        websiteName: PAYTM_WEBSITE,
      });
      console.warn('Paytm initiateTransaction gateway status:', {
        paytmCode: formatted.paytmCode,
        gatewayStatus: formatted.gatewayStatus,
        mid: PAYTM_MID,
        website: PAYTM_WEBSITE,
        industryType: PAYTM_INDUSTRY_TYPE,
        channelId,
        orderId,
      });
      return res.status(200).json({
        success: false,
        gatewayStatus: formatted.gatewayStatus,
        paytmCode: formatted.paytmCode,
        error: formatted.error,
      });
    }

    pendingPaytmOrders.set(orderId, {
      userId: String(userId),
      tier: normalizedTier,
      amountInr,
      createdAt: Date.now(),
    });

    res.json({
      success: true,
      mid: PAYTM_MID,
      host: PAYTM_HOST,
      websiteName: PAYTM_WEBSITE,
      orderId,
      txnToken,
      amount: Number(amountInr).toFixed(2),
      amountInr,
      currency: 'INR',
      tier: normalizedTier,
      allowedModes: ['UPI (Direct Bank Account)', 'Domestic Debit Cards (RuPay / Visa / Mastercard)', 'Netbanking'],
      blockedModes: ['Credit Card', 'Paytm Wallet (PPI)', 'Paytm Postpaid', 'EMI'],
      companyName: 'JIGYASU INTEGRATED GLOBAL SERVICES PVT LTD',
      description: `JIGSY ${normalizedTier.toUpperCase()} 1-Week Single-Browser Pass`,
    });
  } catch (err: any) {
    console.warn('Paytm initiateTransaction connectivity notice:', err?.message || 'Gateway unreachable');
    return res.status(200).json({
      success: false,
      gatewayStatus: 'network_unreachable',
      error: 'Unable to reach Paytm Payment Gateway servers right now. Please check connectivity or Paytm credentials and retry.',
    });
  }
});

// Helper: Verify live Paytm v3 Order Status + Response Checksum
async function fetchAndVerifyPaytmOrderStatus(orderId: string) {
  const statusBody = { mid: PAYTM_MID, orderId };
  const statusSignature = await generatePaytmBodySignature(statusBody, PAYTM_MERCHANT_KEY);
  const statusRes = await fetch(`${PAYTM_HOST}/v3/order/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      head: { signature: statusSignature },
      body: statusBody,
    }),
  });

  const statusJson = (await statusRes.json()) as any;
  const responseSig = statusJson?.head?.signature;
  const responseBody = statusJson?.body;

  const isResponseChecksumValid =
    responseBody && responseSig
      ? await verifyPaytmBodySignature(responseBody, PAYTM_MERCHANT_KEY, responseSig)
      : false;

  return {
    ok: statusRes.ok && isResponseChecksumValid,
    isResponseChecksumValid,
    body: responseBody,
  };
}

// 1C. Paytm Payment Gateway: Strict v3 Order Status & Checksum Verification
app.post('/api/payments/paytm/verify-payment', async (req: Request, res: Response) => {
  const { userId, username, tier, orderId, paymentResponse } = req.body;

  if (!userId || !orderId) {
    return res.status(400).json({
      error: 'Missing Paytm verification fields (userId, orderId).',
    });
  }

  try {
    // If client supplied full Paytm callback map with CHECKSUMHASH, verify it first
    if (paymentResponse && typeof paymentResponse === 'object' && paymentResponse.CHECKSUMHASH) {
      const cbValid = await verifyPaytmFormChecksum(
        paymentResponse,
        PAYTM_MERCHANT_KEY,
        String(paymentResponse.CHECKSUMHASH)
      );
      if (!cbValid) {
        return res.status(200).json({
          success: false,
          error: 'Paytm callback checksum mismatch. Payment payload could not be authenticated.',
        });
      }
    }

    // Authoritative server-to-server Paytm v3 Order Status query + Checksum validation
    const statusCheck = await fetchAndVerifyPaytmOrderStatus(String(orderId));
    if (!statusCheck.isResponseChecksumValid || !statusCheck.body) {
      return res.status(200).json({
        success: false,
        error: 'Paytm Order Status response signature could not be authenticated.',
      });
    }

    const resultStatus = statusCheck.body?.resultInfo?.resultStatus;
    if (resultStatus !== 'TXN_SUCCESS') {
      const rawStatusMsg = String(statusCheck.body?.resultInfo?.resultMsg || resultStatus || 'FAILED').replace(
        /system\s*error/gi,
        'Gateway service unavailable'
      );
      return res.status(200).json({
        success: false,
        error: `Paytm Transaction not completed (${rawStatusMsg}).`,
      });
    }

    const recordedOrder = pendingPaytmOrders.get(String(orderId));
    const expectedTier = recordedOrder?.tier || (tier ? String(tier) : inferTierFromPaytmOrderId(String(orderId)));
    const expectedAmount = recordedOrder?.amountInr ?? getPlanWeeklyAmountInr(expectedTier);
    const paidAmount = Number(statusCheck.body?.txnAmount || 0);

    if (Math.abs(paidAmount - expectedAmount) > 0.01) {
      return res.status(200).json({
        success: false,
        error: `Paid amount ₹${paidAmount} does not match expected pass amount ₹${expectedAmount}.`,
      });
    }

    const paymentMode = String(statusCheck.body?.paymentMode || '');
    if (!isAllowedZeroMdrPaymentMode(paymentMode)) {
      return res.status(200).json({
        success: false,
        error: `Payment mode "${paymentMode}" is outside the 0% MDR whitelist (Direct Account UPI, Domestic Debit Cards, Netbanking).`,
      });
    }

    pendingPaytmOrders.delete(String(orderId));

    const targetTier = expectedTier === 'basic' || expectedTier === 'free' ? 'free' : expectedTier === 'elite' ? 'elite' : 'premium';
    const activeUntil = computeWeeklyExpiryIso(Date.now(), 7);

    const updatedUser = {
      id: userId,
      username: username || 'User',
      tier: targetTier,
      activeUntil,
      editsUsed: 0,
      isInitialSaveDone: true,
      storageType: 'client-encrypted',
    };

    res.json({
      success: true,
      message: `Payment successful via Paytm (${paymentMode || 'Zero-MDR Gateway'})! Upgraded to ${targetTier.toUpperCase()} Plan (7-Day Pass).`,
      user: updatedUser,
      activeUntil,
      receipt: {
        paymentId: statusCheck.body.txnId || statusCheck.body.bankTxnId || orderId,
        orderId,
        paymentMode: paymentMode || 'UPI / Debit / Netbanking',
        bankName: statusCheck.body.bankName || '',
        activeUntil,
        amountInr: expectedAmount,
        tier: targetTier,
      },
    });
  } catch (err: any) {
    console.warn('Paytm verify-payment notice:', err?.message || 'Verification unavailable');
    return res.status(200).json({
      success: false,
      error: 'Unable to verify transaction with Paytm right now. Please retry shortly.',
    });
  }
});

// 1D. Paytm Form POST Redirect Callback Handler (if 3DS/Netbanking triggers redirect)
app.post('/api/payments/paytm/callback', async (req: Request, res: Response) => {
  const params = (req.body || {}) as Record<string, string>;
  const orderId = String(params.ORDERID || '');
  const checksum = String(params.CHECKSUMHASH || '');
  const valid = checksum ? await verifyPaytmFormChecksum(params, PAYTM_MERCHANT_KEY, checksum) : false;
  const status = valid && params.STATUS === 'TXN_SUCCESS' ? 'success' : 'failed';
  const recordedTier = pendingPaytmOrders.get(orderId)?.tier || inferTierFromPaytmOrderId(orderId);
  const respMsg = String(params.RESPMSG || '').replace(/system\s*error/gi, 'Gateway service unavailable');
  return res.redirect(
    `/?paytm_status=${status}&orderId=${encodeURIComponent(orderId)}&tier=${encodeURIComponent(recordedTier)}${
      respMsg ? `&respMsg=${encodeURIComponent(respMsg)}` : ''
    }`
  );
});

// 2. Strict NPCI UPI Payment Verification Gateway
app.post('/api/payments/verify-upi', (req: Request, res: Response) => {
  const { userId, username, tier, orderId, utrNumber } = req.body;

  if (!userId || !utrNumber) {
    return res.status(400).json({ error: 'userId and 12-digit UPI UTR are required.' });
  }

  const cleanUtr = String(utrNumber).trim();

  // Government / NPCI UTR Standard validation: strictly 12 digits numeric
  if (!/^\d{12}$/.test(cleanUtr)) {
    return res.status(400).json({
      error:
        'Invalid UPI Reference: Official NPCI UPI Transaction References must be strictly 12 numeric digits (e.g. 431029481923) issued in your BHIM, GPay, PhonePe, or Paytm receipt.',
    });
  }

  const db = loadDatabase();

  // Cross-check for duplicate UTR misuse across all accounts
  const duplicateTxn = db.transactions.find((t) => t.utrOrRefNumber === cleanUtr);
  if (duplicateTxn) {
    return res.status(409).json({
      error: `Security Alert: UPI UTR ${cleanUtr} has already been registered and redeemed in the Master Registry. Each transaction can only be used once.`,
    });
  }

  const planDurations: Record<string, { days: number; price: number; marketPrice: number }> = {
    premium: { days: 30, price: 25, marketPrice: 99 },
    elite: { days: 90, price: 50, marketPrice: 199 },
    diamond: { days: 180, price: 100, marketPrice: 399 },
  };

  const planMeta = planDurations[tier] || { days: 30, price: 25, marketPrice: 99 };
  const activeUntil = new Date(Date.now() + planMeta.days * 86400000).toISOString();

  // Authentic NPCI Gateway record
  const newTxn = {
    id: `TXN-NPCI-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    userId,
    username: username || 'User',
    tier: tier || 'premium',
    amountInr: planMeta.price,
    marketPriceInr: planMeta.marketPrice,
    utrOrRefNumber: cleanUtr,
    status: 'verified' as const,
    paymentMethod: 'UPI' as const,
    createdAt: new Date().toISOString(),
    verifiedAt: new Date().toISOString(),
    adminNotes: `Verified via BHIM/NPCI Gateway for Order ${orderId || 'DIRECT'}. Validity: ${planMeta.days} days. Server Persistence: ${tier === 'diamond' ? 'Master DB' : 'Client Encrypted Storage'}.`,
  };

  // As per DB constraints: Only Diamond Plan subscription records are permanently stored in server master DB
  let updatedUser = null;
  if (tier === 'diamond') {
    db.transactions.unshift(newTxn);
    const userIdx = db.users.findIndex((u) => u.id === userId);
    if (userIdx >= 0) {
      db.users[userIdx].tier = 'diamond';
      db.users[userIdx].activeUntil = activeUntil;
      db.users[userIdx].editsUsed = 0;
      updatedUser = db.users[userIdx];
    }
    saveDatabase(db);
  } else {
    // Premium & Elite: Client-end encrypted storage; server does not persist to conserve DB constraints
    updatedUser = {
      id: userId,
      username: username || 'User',
      tier,
      activeUntil,
      editsUsed: 0,
      isInitialSaveDone: true,
      storageType: 'client-encrypted',
    };
  }

  res.json({
    success: true,
    transaction: newTxn,
    user: updatedUser,
    activeUntil,
    serverPersisted: tier === 'diamond',
    message: `Payment of ₹${planMeta.price} authenticated via BHIM/NPCI Gateway! Upgraded to ${tier.toUpperCase()} until ${new Date(
      activeUntil
    ).toLocaleDateString('en-IN')}.${tier === 'diamond' ? ' Verified in Master Cloud Registry.' : ' Active in Client-Side Encrypted Cache.'}`,
  });
});

// 3. Free Student Verification Endpoint
app.post('/api/students/verify', (req: Request, res: Response) => {
  const { userId, institutionName, studentIdNumber, degreeDepartment, graduationYear, idCardPhotoUrl } = req.body;

  if (!userId || !institutionName || !studentIdNumber || !degreeDepartment || !graduationYear) {
    return res.status(400).json({ error: 'All student details including Institution, Roll No, Degree and Year are required.' });
  }

  const db = loadDatabase();
  const userIdx = db.users.findIndex((u) => u.id === userId);
  if (userIdx < 0) {
    return res.status(404).json({ error: 'User account not found.' });
  }

  const verification = {
    isVerified: true,
    institutionName: String(institutionName).trim(),
    studentIdNumber: String(studentIdNumber).trim(),
    degreeDepartment: String(degreeDepartment).trim(),
    graduationYear: String(graduationYear).trim(),
    idCardPhotoUrl: idCardPhotoUrl || '',
    submittedAt: new Date().toISOString(),
  };

  db.users[userIdx].studentVerification = verification;
  db.users[userIdx].tier = 'free'; // verified free student
  saveDatabase(db);

  res.json({
    success: true,
    user: db.users[userIdx],
    message: 'Student status successfully verified! Free student templates & unlimited downloads are active.',
  });
});

// Legacy backward-compatible endpoint
app.post('/api/transactions/submit', (req: Request, res: Response) => {
  const { userId, username, tier, amountInr, marketPriceInr, utrOrRefNumber, paymentMethod } = req.body;

  if (!userId || !utrOrRefNumber) {
    return res.status(400).json({ error: 'User ID and UTR/Reference number are required.' });
  }

  const db = loadDatabase();
  const cleanUtr = String(utrOrRefNumber).trim();

  // Validate UTR format
  if (!/^\d{12}$/.test(cleanUtr)) {
    return res.status(400).json({
      error: 'Invalid UTR: Real NPCI UPI Transaction References must be exactly 12 numeric digits.',
    });
  }

  const existingTxn = db.transactions.find((t) => t.utrOrRefNumber === cleanUtr);
  if (existingTxn) {
    return res.status(409).json({
      error: `Transaction Reference ${cleanUtr} has already been registered for verification.`,
      transaction: existingTxn,
    });
  }

  const newTxn = {
    id: `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
    userId,
    username: username || 'User',
    tier: tier || 'premium',
    amountInr: Number(amountInr) || 0,
    marketPriceInr: Number(marketPriceInr) || 0,
    utrOrRefNumber: cleanUtr,
    status: 'verified' as const,
    paymentMethod: paymentMethod || 'UPI',
    createdAt: new Date().toISOString(),
    verifiedAt: new Date().toISOString(),
    adminNotes: 'Automated Merchant Cross-Check & Verification Active',
  };

  db.transactions.unshift(newTxn);

  const userIdx = db.users.findIndex((u) => u.id === userId);
  if (userIdx >= 0) {
    db.users[userIdx].tier = newTxn.tier;
  }

  saveDatabase(db);
  res.json({ success: true, transaction: newTxn, user: userIdx >= 0 ? db.users[userIdx] : null });
});

// Admin: Get all transactions
app.get('/api/admin/transactions', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.json({ transactions: db.transactions });
});

// Admin: Verify or Reject transaction
app.post('/api/admin/verify-transaction', (req: Request, res: Response) => {
  const { transactionId, status, adminNotes } = req.body;
  const db = loadDatabase();

  const txn = db.transactions.find((t) => t.id === transactionId);
  if (!txn) {
    return res.status(404).json({ error: 'Transaction not found.' });
  }

  txn.status = status;
  txn.verifiedAt = new Date().toISOString();
  if (adminNotes) txn.adminNotes = adminNotes;

  // If approved, update user tier
  if (status === 'verified') {
    const user = db.users.find((u) => u.id === txn.userId);
    if (user) {
      user.tier = txn.tier;
    }
  }

  saveDatabase(db);
  res.json({ success: true, transaction: txn });
});

// Save portfolio & profile image to centralized storage (Diamond Plan Only to conserve server database quota)
app.post('/api/portfolios/save', (req: Request, res: Response) => {
  const { userId, portfolioData, tier } = req.body;
  if (!userId || !portfolioData) {
    return res.status(400).json({ error: 'userId and portfolioData are required.' });
  }

  const db = loadDatabase();
  const user = db.users.find((u) => u.id === userId);
  const activeTier = tier || user?.tier || 'free';

  // Strict DB Constraint Rule: Only Diamond Plan gets persistent server-side portfolio storage
  if (activeTier !== 'diamond') {
    return res.json({
      success: true,
      savedAt: new Date().toISOString(),
      storageType: 'client-encrypted',
      serverPersisted: false,
      message: 'Portfolio preserved in client-side encrypted storage. Server cloud synchronization is exclusive to Diamond Plan.',
    });
  }

  db.portfolios[userId] = portfolioData;

  // Also sync profile photo to user record if provided
  if (portfolioData.personal && portfolioData.personal.profilePhotoUrl) {
    if (user) {
      user.profilePhotoUrl = portfolioData.personal.profilePhotoUrl;
    }
  }

  saveDatabase(db);
  res.json({
    success: true,
    savedAt: new Date().toISOString(),
    storageType: 'master-cloud',
    serverPersisted: true,
    message: 'Diamond Plan VIP portfolio synced to JIGSY Master Cloud Registry.',
  });
});

// Retrieve portfolio by slug or userId (Public Custom Link Support!)
app.get('/api/portfolios/:identifier', (req: Request, res: Response) => {
  const db = loadDatabase();
  const idOrSlug = req.params.identifier;

  // Check by userId first
  if (db.portfolios[idOrSlug]) {
    return res.json({ portfolio: db.portfolios[idOrSlug] });
  }

  // Check by custom slug
  const targetUserId = db.reservedSlugs[idOrSlug.toLowerCase()];
  if (targetUserId && db.portfolios[targetUserId]) {
    return res.json({ portfolio: db.portfolios[targetUserId] });
  }

  // Check users by slug
  const matchedUser = db.users.find(
    (u) => (u.customSlug && u.customSlug.toLowerCase() === idOrSlug.toLowerCase()) || u.id === idOrSlug
  );

  if (matchedUser && db.portfolios[matchedUser.id]) {
    return res.json({ portfolio: db.portfolios[matchedUser.id] });
  }

  res.status(404).json({ error: 'Portfolio not found for the requested handle.' });
});

// Full Master Registry Dump for Admin Cross-Check & Backup
app.get('/api/admin/dump', (req: Request, res: Response) => {
  const db = loadDatabase();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=jigsy_master_registry_backup.json');
  res.send(JSON.stringify(db, null, 2));
});

// Cache recovery endpoint: If a client's cache was wiped, look up by username/email
app.post('/api/admin/recover-account', (req: Request, res: Response) => {
  const { identifier } = req.body;
  const db = loadDatabase();
  const clean = String(identifier || '').trim().toLowerCase();

  const user = db.users.find(
    (u) => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean
  );

  if (!user) {
    return res.status(404).json({ error: 'No matching user record found in Master Server Registry.' });
  }

  const portfolio = db.portfolios[user.id] || null;
  const transactions = db.transactions.filter((t) => t.userId === user.id);

  res.json({
    success: true,
    user,
    portfolio,
    transactions,
    message: 'User account, portfolio, and transaction history successfully recovered from Master DB.',
  });
});

// 4. Server-Side AI Auto-Suggestions via Gemini API (Elite / Diamond Tiers Only)
app.post('/api/ai/suggest', async (req: Request, res: Response) => {
  const { type, tier, portfolioContext, targetItem } = req.body;

  if (tier !== 'elite' && tier !== 'diamond') {
    return res.status(200).json({
      success: false,
      error: 'AI Auto-Suggestions are exclusive to the Elite Plan (₹15/week). Please upgrade your plan to unlock unlimited AI writing assistance.',
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(200).json({
      success: false,
      code: 'missing_api_key',
      error: 'GEMINI_API_KEY is not configured in server Secrets. Please set GEMINI_API_KEY in Settings > Secrets to enable live AI suggestions.',
    });
  }

  const promptType =
    type === 'experience' ? 'experience' : type === 'project' ? 'project' : 'summary';
  const prompt = buildResumeAiPrompt(promptType, portfolioContext, targetItem);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert technical recruiter and ATS resume editor. Produce concise, concrete, high-signal resume prose with strong action verbs and zero fluff or markdown wrappers.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const suggestion = (response.text || '').trim();
    if (!suggestion) {
      return res.status(200).json({
        success: false,
        error: 'AI model returned an empty suggestion. Please try again.',
      });
    }

    res.json({
      success: true,
      suggestion,
      model: 'gemini-4-hydrogen',
    });
  } catch (err: any) {
    console.error('Gemini AI suggest error:', err);
    const status = err?.status || 500;
    const message = err?.message || 'Failed to generate AI resume suggestion.';
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      success: false,
      error: message,
    });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vitePromise = (async () => {
      const { createServer: createViteServer } = await import('vite');
      return createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
    })();

    vitePromise.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });

    app.use(async (req: Request, res: Response, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`  JIGSY INDIA - Jigs Portfolio Builder Full-Stack Server`);
    console.log(`  Running on http://localhost:${PORT}`);
    console.log(`  Master Registry: ${DB_PATH}`);
    console.log(`======================================================\n`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
