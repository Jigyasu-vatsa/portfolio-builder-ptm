import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canEditPortfolio,
  getAllowedTemplateIds,
  isTemplateAllowed,
  canUseAiSuggestions,
  canUploadProfilePhoto,
  canUseCustomSlug,
  getMaxRevisions,
  shouldShowWatermark,
  canSwitchTier,
  PLANS_CONFIG,
} from './tierRules';

test('Plan pricing and configurations match user specification', () => {
  assert.equal(PLANS_CONFIG.free.priceInr, 0);
  assert.equal(PLANS_CONFIG.free.marketPriceInr, 25);
  assert.equal(PLANS_CONFIG.free.discountPercent, 100);
  assert.equal(PLANS_CONFIG.free.microPriceInr, 5);
  assert.equal(PLANS_CONFIG.free.durationLabel, '1-Week');
  assert.equal(PLANS_CONFIG.free.badge, '100% Free for Students');

  assert.equal(PLANS_CONFIG.premium.priceInr, 10);
  assert.equal(PLANS_CONFIG.premium.marketPriceInr, 40);
  assert.equal(PLANS_CONFIG.premium.microPriceInr, 10);
  assert.equal(PLANS_CONFIG.premium.durationLabel, '1-Week');

  assert.equal(PLANS_CONFIG.elite.priceInr, 15);
  assert.equal(PLANS_CONFIG.elite.marketPriceInr, 60);
  assert.equal(PLANS_CONFIG.elite.microPriceInr, 15);
  assert.equal(PLANS_CONFIG.elite.durationLabel, '1-Week');

  assert.equal(PLANS_CONFIG.diamond.priceInr, 50);
  assert.equal(PLANS_CONFIG.diamond.marketPriceInr, 150);
  assert.equal(PLANS_CONFIG.diamond.isAvailable, false);
  assert.equal(PLANS_CONFIG.diamond.badge, 'Available soon');
  assert.equal(PLANS_CONFIG.diamond.name, 'Diamond Plan');
});

test('Free Student Tier has 1 template and watermark enabled', () => {
  const allowed = getAllowedTemplateIds('free');
  assert.deepEqual(allowed, [1]);
  assert.equal(isTemplateAllowed(1, 'free'), true);
  assert.equal(isTemplateAllowed(2, 'free'), false);
  assert.equal(shouldShowWatermark('free'), true);
});

test('Free Student Tier allows initial creation but 0 subsequent edits', () => {
  // Before initial save
  const initial = canEditPortfolio('free', 0, false);
  assert.equal(initial.allowed, true);

  // After initial save is completed
  const postSave = canEditPortfolio('free', 0, true);
  assert.equal(postSave.allowed, false);
  assert.equal(postSave.remaining, 0);
});

test('Premium Tier has 3 templates, 2 edits limit, and no watermark', () => {
  const templates = getAllowedTemplateIds('premium');
  assert.equal(templates.length, 3);
  assert.equal(isTemplateAllowed(3, 'premium'), true);
  assert.equal(isTemplateAllowed(4, 'premium'), false);
  assert.equal(shouldShowWatermark('premium'), false);

  // Edit quotas
  const zeroUsed = canEditPortfolio('premium', 0, true);
  assert.equal(zeroUsed.allowed, true);
  assert.equal(zeroUsed.remaining, 2);

  const oneUsed = canEditPortfolio('premium', 1, true);
  assert.equal(oneUsed.allowed, true);
  assert.equal(oneUsed.remaining, 1);

  const twoUsed = canEditPortfolio('premium', 2, true);
  assert.equal(twoUsed.allowed, false);
  assert.equal(twoUsed.remaining, 0);
});

test('Elite Tier allows unlimited edits, AI suggestions, and 5 revisions', () => {
  const elite = canEditPortfolio('elite', 15, true);
  assert.equal(elite.allowed, true);
  assert.equal(elite.remaining, 'unlimited');
  assert.equal(canUseAiSuggestions('elite'), true);
  assert.equal(canUploadProfilePhoto('elite'), true);
  assert.equal(getMaxRevisions('elite'), 5);
  assert.equal(canUseCustomSlug('elite'), false);
});

test('Super Elite / Diamond Tier allows custom slug, expert suggestions, and all templates', () => {
  assert.equal(canUseCustomSlug('diamond'), true);
  assert.equal(canUseAiSuggestions('diamond'), true);
  assert.equal(PLANS_CONFIG.diamond.expertSuggestions, true);
  assert.equal(getAllowedTemplateIds('diamond').length, 8);
  assert.equal(isTemplateAllowed(8, 'diamond'), true);
});

test('canSwitchTier protects active Elite and Diamond users from accidental downgrade', () => {
  const futureDate = new Date(Date.now() + 60 * 86400000).toISOString();

  // Elite user trying to downgrade to Premium while active
  const eliteToPremium = canSwitchTier('elite', 'premium', futureDate);
  assert.equal(eliteToPremium.allowed, false);
  assert.match(eliteToPremium.reason || '', /already includes all features of Premium/);

  // Elite user trying to downgrade to Free while active
  const eliteToFree = canSwitchTier('elite', 'free', futureDate);
  assert.equal(eliteToFree.allowed, false);

  // Diamond user trying to downgrade to Elite while active
  const diamondToElite = canSwitchTier('diamond', 'elite', futureDate);
  assert.equal(diamondToElite.allowed, false);

  // Upgrades are allowed
  const freeToPremium = canSwitchTier('free', 'premium', futureDate);
  assert.equal(freeToPremium.allowed, true);

  const premiumToElite = canSwitchTier('premium', 'elite', futureDate);
  assert.equal(premiumToElite.allowed, true);

  // Diamond is currently waitlist only, so upgrade to diamond is rejected
  const eliteToDiamond = canSwitchTier('elite', 'diamond', futureDate);
  assert.equal(eliteToDiamond.allowed, false);
  assert.match(eliteToDiamond.reason || '', /Diamond Plan is currently unavailable/);
});

