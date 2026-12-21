export interface PasswordStrengthResult {
  score: number; // 0 to 100
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  color: string;
  hasLength: boolean; // >= 8 chars
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

/**
 * Real-time password strength calculation.
 */
export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      score: 0,
      label: 'Very Weak',
      color: 'bg-slate-600 text-slate-400',
      hasLength: false,
      hasUpper: false,
      hasLower: false,
      hasNumber: false,
      hasSpecial: false,
    };
  }

  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  let score = 0;
  if (hasLength) score += 25;
  if (hasUpper) score += 20;
  if (hasLower) score += 15;
  if (hasNumber) score += 20;
  if (hasSpecial) score += 20;

  let label: PasswordStrengthResult['label'] = 'Very Weak';
  let color = 'bg-rose-500 text-rose-400';

  if (score >= 85) {
    label = 'Strong';
    color = 'bg-emerald-500 text-emerald-400';
  } else if (score >= 60) {
    label = 'Good';
    color = 'bg-cyan-500 text-cyan-400';
  } else if (score >= 40) {
    label = 'Fair';
    color = 'bg-amber-500 text-amber-400';
  } else if (score >= 20) {
    label = 'Weak';
    color = 'bg-orange-500 text-orange-400';
  }

  return {
    score,
    label,
    color,
    hasLength,
    hasUpper,
    hasLower,
    hasNumber,
    hasSpecial,
  };
}

/**
 * Real-time username validation and availability check against registered database.
 */
export function checkUsernameAvailability(
  username: string,
  existingUsernames: string[],
  currentUserId?: string
): { available: boolean; message: string } {
  const clean = username.trim().toLowerCase();
  if (!clean) {
    return { available: false, message: 'Username is required.' };
  }

  if (clean.length < 3) {
    return { available: false, message: 'Username must be at least 3 characters.' };
  }

  if (!/^[a-z0-9_-]+$/.test(clean)) {
    return { available: false, message: 'Only lowercase letters, numbers, hyphens, and underscores allowed.' };
  }

  const taken = existingUsernames.some((u) => u.toLowerCase() === clean);
  if (taken) {
    return { available: false, message: `Username "${username}" is already taken.` };
  }

  return { available: true, message: `Username "${username}" is available!` };
}

/**
 * Real-time email validation and availability check.
 */
export function checkEmailAvailability(
  email: string,
  existingEmails: string[]
): { available: boolean; message: string } {
  const clean = email.trim().toLowerCase();
  if (!clean) {
    return { available: false, message: 'Email address is required.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(clean)) {
    return { available: false, message: 'Please enter a valid email address.' };
  }

  const taken = existingEmails.some((e) => e.toLowerCase() === clean);
  if (taken) {
    return { available: false, message: 'This email is already registered.' };
  }

  return { available: true, message: 'Email address is valid and available.' };
}

export interface CaptchaChallenge {
  id: string;
  question: string;
  expectedAnswer: string;
  codeDisplay: string;
}

/**
 * Generates an interactive visual or math Captcha challenge.
 */
export function generateCaptchaChallenge(): CaptchaChallenge {
  const types = ['math', 'code'] as const;
  const chosenType = types[Math.floor(Math.random() * types.length)];

  if (chosenType === 'math') {
    const a = Math.floor(Math.random() * 15) + 3;
    const b = Math.floor(Math.random() * 9) + 2;
    return {
      id: `cap-${Date.now()}`,
      question: `Calculate: ${a} + ${b} = ?`,
      expectedAnswer: String(a + b),
      codeDisplay: `${a} + ${b} =`,
    };
  } else {
    // Alphanumeric security token
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return {
      id: `cap-${Date.now()}`,
      question: `Enter the 5-character security code shown:`,
      expectedAnswer: code.toLowerCase(),
      codeDisplay: code,
    };
  }
}

/**
 * Verifies the user's captcha response.
 */
export function verifyCaptchaInput(userInput: string, expectedAnswer: string): boolean {
  if (!userInput) return false;
  return userInput.trim().toLowerCase() === expectedAnswer.trim().toLowerCase();
}
