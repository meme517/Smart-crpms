// Shared password validation logic for both backend validation API and Mongoose schema.
// Rules are intentionally balanced for security without requiring overly complex strings.

export const SPECIAL_CHARS_REGEX = /[^a-zA-Z0-9]/;

export const getPasswordRules = () => [
  {
    key: 'length',
    label: 'At least 8 characters',
    test: (v) => v.length >= 8,
  },
  {
    key: 'lower',
    label: 'One lowercase letter',
    test: (v) => /[a-z]/.test(v),
  },
  {
    key: 'upper',
    label: 'One uppercase letter',
    test: (v) => /[A-Z]/.test(v),
  },
  {
    key: 'digit',
    label: 'One digit',
    test: (v) => /[0-9]/.test(v),
  },
  {
    key: 'special',
    label: 'One special character',
    test: (v) => SPECIAL_CHARS_REGEX.test(v),
  },
];

const commonWeak = new Set([
  'password',
  '12345678',
  '123456789',
  'qwerty',
  'admin',
  'smartpark',
  'welcome',
  'letmein',
]);

const isCommonWeak = (password) => commonWeak.has(password.trim().toLowerCase());

/**
 * Score is 0..4.
 * - Base score is how many of the 4 requirements are met (lower/upper/digit/special).
 * - Length (>=12) provides a small boost to avoid frustration while still encouraging strength.
 */
export const scorePassword = (password) => {
  if (typeof password !== 'string') {
    return { score: 0, details: { met: false, commonWeak: true, byRule: {}, rulesMetCount: 0 } };
  }

  const v = password;
  const rules = getPasswordRules();

  // Validate required minimum length floor.
  const lengthOk = rules.find((r) => r.key === 'length').test(v);
  const byRule = Object.fromEntries(
    rules.map((r) => [r.key, r.test(v)])
  );

  const requirementsMetCount = ['lower', 'upper', 'digit', 'special'].reduce(
    (acc, k) => acc + (byRule[k] ? 1 : 0),
    0
  );

  // Base score from the 4 balanced character-class requirements.
  let score = requirementsMetCount;

  // Encourage 12+ characters without being overly strict.
  // If minimum 8 is met, length 12+ can add +1 (capped to 4).
  if (lengthOk && v.length >= 12) score = Math.min(4, score + 1);

  // Clamp
  score = Math.max(0, Math.min(4, score));

  const commonWeak = isCommonWeak(v);

  // Final validation: must satisfy all 4 character-class rules AND min length.
  // The score-based UX requirement (>=3) is handled by the frontend UX.
  const valid = lengthOk && requirementsMetCount === 4 && !commonWeak;

  return {
    score,
    details: {
      valid,
      commonWeak,
      byRule,
      rulesMetCount: requirementsMetCount,
      lengthOk,
    },
  };
};

export const validatePassword = (password) => {
  const errors = [];

  if (typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required.');
    return { valid: false, score: 0, errors };
  }

  const { score, details } = scorePassword(password);

  const rules = getPasswordRules();

  // Enforce minimum length floor.
  const lengthRule = rules.find((r) => r.key === 'length');
  if (!lengthRule.test(password)) {
    errors.push(lengthRule.label);
  }

  for (const rule of rules) {
    if (rule.key === 'length') continue;
    if (!rule.test(password)) {
      errors.push(rule.label);
    }
  }

  if (details.commonWeak) {
    errors.push('Please choose a less common password.');
  }

  return {
    valid: errors.length === 0,
    score,
    errors,
  };
};

