import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPlanWeeklyAmountInr,
  computeWeeklyExpiryIso,
  resolveStudentTierPreservation,
  buildResumeAiPrompt,
  buildPaytmInitiateBody,
  isAllowedZeroMdrPaymentMode,
  resolvePaytmEnv,
  resolvePaytmHost,
  resolvePaytmCallbackUrl,
  resolvePaytmChannelId,
  formatPaytmGatewayRejection,
  inferTierFromPaytmOrderId,
  buildPaytmShowPaymentPageUrl,
  PAYTM_ZERO_MDR_ENABLE_MODES,
  PAYTM_ZERO_MDR_DISABLE_MODES,
} from './paymentHelpers';
import {
  generatePaytmBodySignature,
  verifyPaytmBodySignature,
} from './paymentCrypto';

test('getPlanWeeklyAmountInr returns exact weekly pricing for micro-passes', () => {
  assert.equal(getPlanWeeklyAmountInr('free'), 5);
  assert.equal(getPlanWeeklyAmountInr('basic'), 5);
  assert.equal(getPlanWeeklyAmountInr('premium'), 10);
  assert.equal(getPlanWeeklyAmountInr('elite'), 15);
});

test('Paytm AES-128-CBC checksum verifies untampered body and rejects modified body or key', async () => {
  const merchantKey = 'qcdZ0tu#efstKgBf';
  const body = {
    mid: 'ZixqIi21366043467332',
    orderId: 'JIGSY_ORD_123',
    txnAmount: { value: '10.00', currency: 'INR' },
  };
  const sig = await generatePaytmBodySignature(body, merchantKey);

  assert.equal(await verifyPaytmBodySignature(body, merchantKey, sig), true);
  assert.equal(
    await verifyPaytmBodySignature(
      { ...body, txnAmount: { value: '1.00', currency: 'INR' } },
      merchantKey,
      sig
    ),
    false
  );
  assert.equal(await verifyPaytmBodySignature(body, 'WRONG_KEY_123456', sig), false);
  assert.equal(await verifyPaytmBodySignature(body, merchantKey, ''), false);
});

test('buildPaytmInitiateBody enforces 0% MDR modes and explicitly blocks credit card, wallets, and EMI', () => {
  const payload = buildPaytmInitiateBody({
    mid: 'ZixqIi21366043467332',
    websiteName: 'WEBSTAGING',
    orderId: 'ORD_999',
    custId: 'usr-1',
    amountInr: 15,
    callbackUrl: 'https://example.com/api/payments/paytm/callback',
  });

  assert.equal(payload.txnAmount.value, '15.00');
  assert.equal(payload.txnAmount.currency, 'INR');
  assert.deepEqual(payload.enablePaymentMode, PAYTM_ZERO_MDR_ENABLE_MODES);
  assert.deepEqual(payload.disablePaymentMode, PAYTM_ZERO_MDR_DISABLE_MODES);

  const enabledModes = payload.enablePaymentMode.map((m) => m.mode);
  assert.deepEqual(enabledModes, ['UPI', 'DEBIT_CARD', 'NET_BANKING']);

  const disabledModes = payload.disablePaymentMode.map((m) => m.mode);
  assert.equal(disabledModes.includes('CREDIT_CARD'), true);
  assert.equal(disabledModes.includes('BALANCE'), true);
  assert.equal(disabledModes.includes('PAYTM_DIGITAL_CREDIT'), true);
  assert.equal(disabledModes.includes('EMI'), true);
});

test('isAllowedZeroMdrPaymentMode accepts UPI, DEBIT_CARD, NET_BANKING and rejects CREDIT_CARD / BALANCE', () => {
  assert.equal(isAllowedZeroMdrPaymentMode('UPI'), true);
  assert.equal(isAllowedZeroMdrPaymentMode('DEBIT_CARD'), true);
  assert.equal(isAllowedZeroMdrPaymentMode('NET_BANKING'), true);
  assert.equal(isAllowedZeroMdrPaymentMode('CREDIT_CARD'), false);
  assert.equal(isAllowedZeroMdrPaymentMode('BALANCE'), false);
  assert.equal(isAllowedZeroMdrPaymentMode('PAYTM_DIGITAL_CREDIT'), false);
  assert.equal(resolvePaytmEnv('staging', 'WEBSTAGING', 'ZixqIi21366043467332'), 'staging');
  assert.equal(resolvePaytmEnv('production', 'DEFAULT', 'LIVE_MID_123'), 'production');
  assert.equal(resolvePaytmEnv('staging', 'DEFAULT', 'LIVE_MID_123'), 'production');
  assert.equal(resolvePaytmEnv(undefined, undefined, 'LIVE_MID_123'), 'production');
  assert.equal(resolvePaytmEnv(undefined, 'WEBSTAGING', 'ZixqIi21366043467332'), 'staging');
  assert.equal(resolvePaytmHost('staging'), 'https://securestage.paytmpayments.com');
  assert.equal(resolvePaytmHost('production'), 'https://secure.paytmpayments.com');
  assert.equal(
    resolvePaytmCallbackUrl('https://jigsy.in/', 'ORD_123'),
    'https://jigsy.in/api/payments/paytm/callback'
  );
  assert.equal(
    resolvePaytmCallbackUrl('https://jigsy.in', 'ORD_123', 'https://securestage.paytmpayments.com/theia/paytmCallback?ORDER_ID={ORDER_ID}'),
    'https://securestage.paytmpayments.com/theia/paytmCallback?ORDER_ID=ORD_123'
  );
  assert.equal(resolvePaytmChannelId('Mozilla/5.0 (Windows NT 10.0)'), 'WEB');
  assert.equal(resolvePaytmChannelId('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)'), 'WAP');
  assert.equal(resolvePaytmChannelId('Mozilla/5.0', 'WAP'), 'WAP');
  assert.equal(inferTierFromPaytmOrderId('JIGSY_FREE_1700000000000'), 'free');
  assert.equal(inferTierFromPaytmOrderId('JIGSY_PREMIU_1700000000000'), 'premium');
  assert.equal(inferTierFromPaytmOrderId('JIGSY_ELITE_1700000000000'), 'elite');
  assert.equal(
    buildPaytmShowPaymentPageUrl('https://securestage.paytmpayments.com', 'ZixqIi21366043467332', 'JIGSY_123'),
    'https://securestage.paytmpayments.com/theia/api/v1/showPaymentPage?mid=ZixqIi21366043467332&orderId=JIGSY_123'
  );
});

test('formatPaytmGatewayRejection maps staging code 239 cleanly without raw System Error text', () => {
  const r239 = formatPaytmGatewayRejection({
    code: '239',
    rawMsg: 'System Error',
    mid: 'ZixqIi21366043467332',
    websiteName: 'WEBSTAGING',
  });
  assert.equal(r239.gatewayStatus, 'merchant_not_activated');
  assert.equal(r239.paytmCode, '239');
  assert.equal(/system error/i.test(r239.error), false);
  assert.match(r239.error, /ZixqIi21366043467332/);
  assert.match(r239.error, /WEBSTAGING/);

  const r2005 = formatPaytmGatewayRejection({
    code: '2005',
    rawMsg: 'Checksum provided is invalid',
    mid: 'ZixqIi21366043467332',
    websiteName: 'WEBSTAGING',
  });
  assert.equal(r2005.gatewayStatus, 'checksum_invalid');

  const rOther = formatPaytmGatewayRejection({
    code: '401',
    rawMsg: 'Unauthorized merchant',
    mid: 'ZixqIi21366043467332',
    websiteName: 'WEBSTAGING',
  });
  assert.equal(rOther.gatewayStatus, 'gateway_rejected');
  assert.match(rOther.error, /Unauthorized merchant/);
});

test('resolveStudentTierPreservation preserves active paid tiers and grants 7-day validity on free tier', () => {
  const now = 1_700_000_000_000;
  const existingPaidExpiry = '2026-12-31T00:00:00.000Z';

  const eliteRes = resolveStudentTierPreservation('elite', existingPaidExpiry, now);
  assert.equal(eliteRes.tier, 'elite');
  assert.equal(eliteRes.activeUntil, existingPaidExpiry);

  const premiumRes = resolveStudentTierPreservation('premium', existingPaidExpiry, now);
  assert.equal(premiumRes.tier, 'premium');
  assert.equal(premiumRes.activeUntil, existingPaidExpiry);

  const freeRes = resolveStudentTierPreservation('free', undefined, now);
  assert.equal(freeRes.tier, 'free');
  assert.equal(freeRes.activeUntil, computeWeeklyExpiryIso(now, 7));
});

test('buildResumeAiPrompt constructs contextual prompts for summary, experience, and project', () => {
  const ctx = {
    headline: 'Systems Engineer',
    aboutMe: 'Existing draft',
    skills: [{ name: 'TypeScript' }, { name: 'PostgreSQL' }],
    education: [{ degree: 'B.Tech CSE', institution: 'IIT' }],
    experience: [{ title: 'Backend Intern', company: 'JIGSY' }],
  };

  const summaryPrompt = buildResumeAiPrompt('summary', ctx);
  assert.match(summaryPrompt, /Systems Engineer/);
  assert.match(summaryPrompt, /TypeScript, PostgreSQL/);
  assert.match(summaryPrompt, /B\.Tech CSE at IIT/);

  const expPrompt = buildResumeAiPrompt('experience', ctx, {
    title: 'Lead Developer',
    company: 'JIGSY INDIA',
    duration: '2025 - Present',
    description: 'Built APIs.',
  });
  assert.match(expPrompt, /Lead Developer/);
  assert.match(expPrompt, /JIGSY INDIA/);
  assert.match(expPrompt, /Built APIs\./);

  const projPrompt = buildResumeAiPrompt('project', ctx, {
    title: 'Priority Queue Engine',
    technologies: 'Rust, Redis',
    description: 'Fast locking engine.',
  });
  assert.match(projPrompt, /Priority Queue Engine/);
  assert.match(projPrompt, /Rust, Redis/);
});
