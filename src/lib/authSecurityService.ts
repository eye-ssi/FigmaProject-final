import { supabase } from './supabase';

export interface LoginLockStatus {
  failed_count: number;
  is_locked: boolean;
  locked_until: string | null;
  remaining_seconds: number;
  show_forgot_modal?: boolean;
}

export interface ResetRequestResult {
  ok: boolean;
  message: string;
  resetUrl?: string;
}

export interface ResetConfirmResult {
  ok: boolean;
  email?: string;
  error?: string;
}

export const SECURITY_QUESTIONS: Array<{ id: number; prompt: string }> = [
  { id: 1, prompt: 'What was the name of your first pet?' },
  { id: 2, prompt: 'What was the name of your elementary school?' },
  { id: 3, prompt: 'What is your childhood nickname?' },
  { id: 4, prompt: 'What was the first dish you learned to cook?' },
  { id: 5, prompt: 'What is the name of your childhood best friend?' },
];

export interface ResetChallengeStatus {
  has_questions: boolean;
  question_ids: number[];
  is_locked: boolean;
  remaining_seconds: number;
  failed_count?: number;
}

export interface VerifyAnswersResult {
  ok: boolean;
  is_locked?: boolean;
  remaining_seconds?: number;
  verificationToken?: string;
  error?: string;
}

export const GENERIC_RESET_CONFIRMATION =
  'If an account exists for that email, we have sent a password reset link. The link expires in 15 minutes and can only be used once.';

async function sha256HexBrowser(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPasswordPbkdf2Browser(password: string): Promise<string> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const saltHex = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const iterations = 100000;
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(saltHex), iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  const hashHex = Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `pbkdf2$${iterations}$${saltHex}$${hashHex}`;
}

async function verifyPasswordPbkdf2Browser(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const saltHex = parts[2];
  const expected = parts[3];
  if (!iterations || !saltHex || !expected) return false;
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new TextEncoder().encode(saltHex), iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  const actual = Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return actual === expected;
}

export async function checkServerLoginLock(email: string): Promise<LoginLockStatus> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return { failed_count: 0, is_locked: false, locked_until: null, remaining_seconds: 0 };
  }

  try {
    const res = await fetch('/api/auth-attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'check', email: normalized }),
    });
    if (res.ok) return (await res.json()) as LoginLockStatus;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data, error } = await supabase.rpc('auth_check_login_lock', { p_email: normalized });
    if (!error && data) return data as LoginLockStatus;
  }

  return { failed_count: 0, is_locked: false, locked_until: null, remaining_seconds: 0 };
}

export async function recordServerLoginFailure(email: string): Promise<LoginLockStatus> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return {
      failed_count: 0,
      is_locked: false,
      locked_until: null,
      remaining_seconds: 0,
      show_forgot_modal: false,
    };
  }

  try {
    const res = await fetch('/api/auth-attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'fail', email: normalized }),
    });
    if (res.ok) return (await res.json()) as LoginLockStatus;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data, error } = await supabase.rpc('auth_record_login_failure', {
      p_email: normalized,
    });
    if (!error && data) return data as LoginLockStatus;
  }

  return {
    failed_count: 0,
    is_locked: false,
    locked_until: null,
    remaining_seconds: 0,
    show_forgot_modal: false,
  };
}

export async function resetServerLoginAttempts(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;

  try {
    const res = await fetch('/api/auth-attempts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset', email: normalized }),
    });
    if (res.ok) return;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    await supabase.rpc('auth_reset_login_attempts', { p_email: normalized });
  }
}

export async function requestPasswordReset(email: string): Promise<ResetRequestResult> {
  const normalized = email.trim().toLowerCase();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  try {
    const res = await fetch('/api/auth-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request', email: normalized, origin }),
    });
    if (res.ok) return (await res.json()) as ResetRequestResult;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const rawToken = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const tokenHash = await sha256HexBrowser(rawToken);
    await supabase.rpc('auth_create_reset_token', {
      p_email: normalized,
      p_token_hash: tokenHash,
    });
    return {
      ok: true,
      message: GENERIC_RESET_CONFIRMATION,
      resetUrl: `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`,
    };
  }

  return { ok: true, message: GENERIC_RESET_CONFIRMATION };
}

export async function confirmPasswordReset(
  token: string,
  password: string
): Promise<ResetConfirmResult> {
  try {
    const res = await fetch('/api/auth-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'confirm', token, password }),
    });
    const json = await res.json();
    if (res.ok || json?.error) return json as ResetConfirmResult;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const tokenHash = await sha256HexBrowser(token);
    const passwordHash = await hashPasswordPbkdf2Browser(password);
    const { data, error } = await supabase.rpc('auth_consume_reset_token', {
      p_token_hash: tokenHash,
      p_password_hash: passwordHash,
    });
    if (error) return { ok: false, error: error.message };
    return data as ResetConfirmResult;
  }

  return { ok: false, error: 'Unable to reach authentication server.' };
}

export async function verifyPasswordOverride(
  email: string,
  password: string
): Promise<{ hasOverride: boolean; valid: boolean }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) return { hasOverride: false, valid: false };

  try {
    const res = await fetch('/api/auth-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify', email: normalized, password }),
    });
    if (res.ok) return (await res.json()) as { hasOverride: boolean; valid: boolean };
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data: storedHash, error } = await supabase.rpc('auth_get_password_override', {
      p_email: normalized,
    });
    if (!error && storedHash) {
      return {
        hasOverride: true,
        valid: await verifyPasswordPbkdf2Browser(password, storedHash),
      };
    }
  }

  return { hasOverride: false, valid: false };
}

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export async function hasSecurityQuestions(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  try {
    const res = await fetch('/api/auth-security-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'has_questions', email: normalized }),
    });
    if (res.ok) {
      const json = await res.json();
      return Boolean(json?.hasQuestions);
    }
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data, error } = await supabase.rpc('auth_has_security_questions', {
      p_email: normalized,
    });
    if (!error) return Boolean(data);
  }
  return false;
}

export async function saveSecurityQuestions(
  email: string,
  answers: Record<number, string>
): Promise<{ ok: boolean; error?: string }> {
  const normalized = email.trim().toLowerCase();
  const payloadAnswers: Record<string, string> = {};
  for (const q of SECURITY_QUESTIONS) {
    const val = normalizeAnswer(answers[q.id] || '');
    if (!val) {
      return { ok: false, error: 'All 5 security questions must be answered.' };
    }
    payloadAnswers[String(q.id)] = val;
  }

  try {
    const res = await fetch('/api/auth-security-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', email: normalized, answers: payloadAnswers }),
    });
    const json = await res.json();
    if (res.ok || json?.error) return json;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const hashedMap: Record<string, string> = {};
    for (const [qId, val] of Object.entries(payloadAnswers)) {
      hashedMap[qId] = await hashPasswordPbkdf2Browser(val);
    }
    const { data, error } = await supabase.rpc('auth_save_security_questions', {
      p_email: normalized,
      p_answers: hashedMap,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: boolean; error?: string };
  }

  return { ok: false, error: 'Unable to reach authentication server.' };
}

export async function getOrCreateResetChallenge(email: string): Promise<ResetChallengeStatus> {
  const normalized = email.trim().toLowerCase();

  try {
    const res = await fetch('/api/auth-security-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'challenge', email: normalized }),
    });
    if (res.ok) return (await res.json()) as ResetChallengeStatus;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data, error } = await supabase.rpc('auth_get_or_create_reset_challenge', {
      p_email: normalized,
    });
    if (!error && data) return data as ResetChallengeStatus;
  }

  return {
    has_questions: false,
    question_ids: [1, 2, 3],
    is_locked: false,
    remaining_seconds: 0,
  };
}

export async function verifySecurityAnswers(
  email: string,
  answers: Record<number, string>
): Promise<VerifyAnswersResult> {
  const normalized = email.trim().toLowerCase();
  const payloadAnswers: Record<string, string> = {};
  for (const [k, v] of Object.entries(answers)) {
    payloadAnswers[String(k)] = normalizeAnswer(v || '');
  }

  try {
    const res = await fetch('/api/auth-security-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_answers', email: normalized, answers: payloadAnswers }),
    });
    const json = await res.json();
    if (res.ok || json?.error) return json as VerifyAnswersResult;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const { data: challengeData, error } = await supabase.rpc('auth_get_challenge_hashes', {
      p_email: normalized,
    });
    if (error || !challengeData?.found) {
      return { ok: false, error: 'One or more answers are incorrect. Please try again.' };
    }
    if (challengeData.locked_until && new Date(challengeData.locked_until) > new Date()) {
      const remainingSeconds = Math.max(
        1,
        Math.ceil((new Date(challengeData.locked_until).getTime() - Date.now()) / 1000)
      );
      return {
        ok: false,
        is_locked: true,
        remaining_seconds: remainingSeconds,
        error: 'Too many failed attempts. Password reset is locked for 15 minutes.',
      };
    }

    const questionIds: number[] = challengeData.question_ids || [];
    const storedAnswers: Record<string, string> = challengeData.answers || {};
    let allMatch = questionIds.length === 3;
    for (const qId of questionIds) {
      const ans = payloadAnswers[String(qId)] || '';
      const storedHash = storedAnswers[String(qId)];
      if (!ans || !storedHash || !(await verifyPasswordPbkdf2Browser(ans, storedHash))) {
        allMatch = false;
      }
    }

    if (!allMatch) {
      const { data: failData } = await supabase.rpc('auth_record_reset_failure', {
        p_email: normalized,
      });
      if (failData?.is_locked) {
        return {
          ok: false,
          is_locked: true,
          remaining_seconds: failData.remaining_seconds,
          error: 'Too many failed attempts. Password reset is locked for 15 minutes.',
        };
      }
      return { ok: false, error: 'One or more answers are incorrect. Please try again.' };
    }

    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const rawToken = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const tokenHash = await sha256HexBrowser(rawToken);
    await supabase.rpc('auth_mark_reset_verified', {
      p_email: normalized,
      p_token_hash: tokenHash,
    });
    return { ok: true, verificationToken: rawToken };
  }

  return { ok: false, error: 'Unable to reach authentication server.' };
}

export async function completeSecurityPasswordReset(
  email: string,
  verificationToken: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const normalized = email.trim().toLowerCase();

  try {
    const res = await fetch('/api/auth-security-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'complete_reset',
        email: normalized,
        verificationToken,
        password,
      }),
    });
    const json = await res.json();
    if (res.ok || json?.error) return json;
  } catch {
    // Fallback to Supabase RPC on Vite dev server
  }

  if (supabase) {
    const tokenHash = await sha256HexBrowser(verificationToken);
    const passwordHash = await hashPasswordPbkdf2Browser(password);
    const { data, error } = await supabase.rpc('auth_complete_security_reset', {
      p_email: normalized,
      p_token_hash: tokenHash,
      p_password_hash: passwordHash,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: boolean; error?: string };
  }

  return { ok: false, error: 'Unable to reach authentication server.' };
}
