import React, { useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Password UI component: strength meter (4 levels) + real-time checklist.
// Styling uses your project color tokens via Vite env vars.

const envColor = (key, fallback) => {
  // Vite tokens (configured in .env or server environment)
  const v = import.meta.env[`VITE_${key}`];
  return v || fallback;
};

const COLORS = {
  PRIMARY: envColor('PRIMARY_COLOR', '#4f46e5'),
  SECONDARY: envColor('SECONDARY_COLOR', '#06b6d4'),
  BG: envColor('BG_COLOR', '#f1f5f9'),
  TEXT: envColor('TEXT_COLOR', '#0f172a'),
  WEAK: envColor('WEAK_COLOR', '#e74c3c'),
  FAIR: envColor('FAIR_COLOR', '#f39c12'),
  GOOD: envColor('GOOD_COLOR', '#f1c40f'),
  STRONG: envColor('STRONG_COLOR', '#2ecc71'),
};

const SPECIAL_REGEX = /[^a-zA-Z0-9]/;

const getChecklistRules = () => [
  { key: 'length', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { key: 'lower', label: 'One lowercase letter', test: (v) => /[a-z]/.test(v) },
  { key: 'upper', label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { key: 'digit', label: 'One digit', test: (v) => /[0-9]/.test(v) },
  { key: 'special', label: 'One special character', test: (v) => SPECIAL_REGEX.test(v) },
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

const isCommonWeak = (v) => commonWeak.has(v.trim().toLowerCase());

const computeScore = (value) => {
  const v = typeof value === 'string' ? value : '';
  const rules = getChecklistRules();
  const byRule = Object.fromEntries(rules.map((r) => [r.key, r.test(v)]));

  const lengthOk = byRule.length;
  const requirementsMet = ['lower', 'upper', 'digit', 'special'].reduce(
    (acc, k) => acc + (byRule[k] ? 1 : 0),
    0
  );

  let score = requirementsMet; // 0..4
  if (lengthOk && v.length >= 12) score = Math.min(4, score + 1);
  score = Math.max(0, Math.min(4, score));

  const commonWeakFlag = isCommonWeak(v);
  const valid = lengthOk && requirementsMet === 4 && !commonWeakFlag;

  // 4-level mapping:
  // 0-1 => Very Weak
  // 2   => Weak
  // 3   => Good
  // 4   => Strong
  const level = score <= 1 ? 1 : score === 2 ? 2 : score === 3 ? 3 : 4;

  const levelColors = {
    1: COLORS.WEAK,
    2: COLORS.FAIR,
    3: COLORS.GOOD,
    4: COLORS.STRONG,
  };

  return { score, valid, byRule, level, levelColors, commonWeak: commonWeakFlag };
};

const levelMeta = {
  1: { label: 'Very Weak' },
  2: { label: 'Weak' },
  3: { label: 'Good' },
  4: { label: 'Strong' },
};

export default function PasswordStrengthInput({
  value,
  onChange,
  label = 'Password',
  name,
  id,
  disabled = false,
  required = false,
  ariaDescribedById,
  onValidChange,
}) {
  const [show, setShow] = useState(false);

  const analysis = useMemo(() => computeScore(value || ''), [value]);
  const { score, byRule, level, commonWeak } = analysis;

  const meterColor = analysis.levelColors[level];
  const mutedColor = (c, alpha = 0.18) => {
    // hex -> rgba
    const hex = c.replace('#', '');
    const full = hex.length === 3 ? hex.split('').map((x) => x + x).join('') : hex;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const criteria = getChecklistRules();
  const progressWidth = ((score / 4) * 100).toFixed(0);

  const handleToggleShow = () => setShow((s) => !s);

  const submitOk = score >= 3; // >= Good level

  // Optional callback to integrate with parent submit disabling.
  React.useEffect(() => {
    if (typeof onValidChange === 'function') onValidChange(submitOk);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitOk]);


  const statusTextId = `${id || name}-strength-status`;
  const listId = `${id || name}-password-checklist`;

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="space-y-1.5">
        <label
          htmlFor={id}
          className="text-[11px] uppercase font-bold tracking-wider"
          style={{ color: COLORS.TEXT }}
        >
          {label}
          {required ? <span style={{ color: COLORS.SECONDARY }}> *</span> : null}
        </label>

        <div className="relative">
          <input
            id={id}
            name={name}
            type={show ? 'text' : 'password'}
            className="input-field pr-10"
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            required={required}
            disabled={disabled}
            aria-describedby={ariaDescribedById || `${statusTextId} ${listId}`}
            aria-invalid={value ? !analysis.valid : undefined}
            style={{
              borderColor: submitOk ? mutedColor(meterColor, 0.35) : undefined,
              boxShadow: submitOk ? `0 0 0 2px ${mutedColor(meterColor, 0.25)}` : undefined,
            }}
          />

          <button
            type="button"
            onClick={handleToggleShow}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md"
            aria-label={show ? 'Hide password' : 'Show password'}
            disabled={disabled}
            style={{ color: submitOk ? meterColor : COLORS.TEXT }}
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* Strength meter */}
      <div className="space-y-1" role="group" aria-labelledby={statusTextId}>
        <div className="flex items-center justify-between">
          <p
            id={statusTextId}
            className="text-[10px] font-bold"
            style={{ color: COLORS.TEXT }}
          >
            Strength: <span style={{ color: meterColor }}>{levelMeta[level].label}</span>
          </p>
          <p className="text-[10px]" style={{ color: COLORS.TEXT, opacity: 0.7 }}>
            {score}/4
          </p>
        </div>

        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full rounded-full"
            style={{
              width: `${progressWidth}%`,
              background: `linear-gradient(90deg, ${mutedColor(meterColor, 0.6)}, ${meterColor})`,
              transition: 'width 180ms ease, background 180ms ease',
            }}
          />
        </div>

        <div
          className="sr-only"
          aria-live="polite"
        >
          Password strength is {levelMeta[level].label}.
        </div>
      </div>

      {/* Checklist */}
      <div id={listId} className="space-y-1">
        {criteria.map((r) => {
          const met = !!byRule[r.key];
          const c = meterColor;

          const itemColor = met ? meterColor : mutedColor(c, 0.45);
          const bg = met ? mutedColor(c, 0.22) : mutedColor(c, 0.12);
          const border = met ? mutedColor(c, 0.4) : mutedColor(c, 0.25);

          // Use strong color for completed items.
          const checkboxColor = met ? COLORS.STRONG : itemColor;

          return (
            <div key={r.key} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-4 h-4 rounded-sm border"
                style={{
                  background: bg,
                  borderColor: border,
                  color: checkboxColor,
                }}
              >
                <span style={{ fontSize: 12, lineHeight: 1, fontWeight: 900 }}>
                  {met ? '✓' : '•'}
                </span>
              </span>
              <span
                className="text-[10px] font-medium"
                style={{
                  color: met ? COLORS.TEXT : COLORS.TEXT,
                  opacity: met ? 0.95 : 0.65,
                  textDecoration: met ? 'none' : 'none',
                }}
              >
                {r.label}
              </span>
            </div>
          );
        })}

        {value ? (
          commonWeak ? (
            <p className="text-[10px] font-medium" style={{ color: COLORS.WEAK }}>
              Common password detected—please choose another.
            </p>
          ) : null
        ) : null}
      </div>

      {/* Small UX hint: allow submit at Good level */}
      <p className="text-[10px]" style={{ color: COLORS.TEXT, opacity: 0.7 }}>
        Submit unlocks at <span style={{ color: meterColor, fontWeight: 800 }}>Good</span> (score ≥ 3/4).
      </p>
    </div>
  );
}

