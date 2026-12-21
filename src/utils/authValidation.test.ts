import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePasswordStrength,
  checkUsernameAvailability,
  checkEmailAvailability,
  generateCaptchaChallenge,
  verifyCaptchaInput,
} from './authValidation';

test('Password strength scores increase with complexity', () => {
  const weak = calculatePasswordStrength('123');
  assert.equal(weak.label, 'Weak');
  assert.equal(weak.hasLength, false);

  const fair = calculatePasswordStrength('pass1234');
  assert.equal(fair.hasLength, true);
  assert.ok(fair.score >= 40);

  const strong = calculatePasswordStrength('P@ssw0rd2026!');
  assert.equal(strong.label, 'Strong');
  assert.equal(strong.hasLength, true);
  assert.equal(strong.hasUpper, true);
  assert.equal(strong.hasLower, true);
  assert.equal(strong.hasNumber, true);
  assert.equal(strong.hasSpecial, true);
  assert.ok(strong.score >= 85);
});

test('Real-time username availability catches collisions and invalid patterns', () => {
  const existing = ['jigyasu', 'student_dev', 'admin_jigsy'];

  // Already taken
  const taken = checkUsernameAvailability('jigyasu', existing);
  assert.equal(taken.available, false);
  assert.match(taken.message, /already taken/i);

  // Too short
  const tooShort = checkUsernameAvailability('ab', existing);
  assert.equal(tooShort.available, false);

  // Invalid characters
  const invalid = checkUsernameAvailability('user name!', existing);
  assert.equal(invalid.available, false);

  // Available
  const available = checkUsernameAvailability('new_student_2026', existing);
  assert.equal(available.available, true);
});

test('Real-time email availability validates formatting and uniqueness', () => {
  const existing = ['jigsy25@gmail.com', 'test@example.com'];

  const taken = checkEmailAvailability('jigsy25@gmail.com', existing);
  assert.equal(taken.available, false);

  const invalid = checkEmailAvailability('notanemail', existing);
  assert.equal(invalid.available, false);

  const available = checkEmailAvailability('fresh.student@university.edu', existing);
  assert.equal(available.available, true);
});

test('Captcha challenges validate accurately', () => {
  const captcha = generateCaptchaChallenge();
  assert.ok(captcha.question.length > 0);
  assert.ok(captcha.expectedAnswer.length > 0);

  // Valid match (case-insensitive)
  assert.equal(verifyCaptchaInput(captcha.expectedAnswer.toUpperCase(), captcha.expectedAnswer), true);

  // Invalid response
  assert.equal(verifyCaptchaInput('wrong_answer', captcha.expectedAnswer), false);
  assert.equal(verifyCaptchaInput('', captcha.expectedAnswer), false);
});
