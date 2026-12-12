import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const GENERIC_CONFIRMATION =
  'If an account exists for that email, we have sent a password reset link. The link expires in 15 minutes and can only be used once.';

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function hashPasswordPbkdf2(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const iterations = 100000;
  const derived = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256').toString('hex');
  return `pbkdf2$${iterations}$${salt}$${derived}`;
}

function verifyPasswordPbkdf2(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const salt = parts[2];
  const expected = parts[3];
  if (!iterations || !salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256').toString('hex');
  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf = Buffer.from(actual, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables are not configured.' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const body = req.body || {};
  const action = body.action;

  if (action === 'request') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);

    const { error } = await supabase.rpc('auth_create_reset_token', {
      p_email: email,
      p_token_hash: tokenHash,
    });
    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const origin =
      typeof body.origin === 'string' && body.origin.startsWith('http')
        ? body.origin
        : `https://${req.headers?.host || 'strandnco.vercel.app'}`;
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(rawToken)}`;

    // Send email if Resend API key is configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && resendKey.trim()) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Strand & Co. <onboarding@resend.dev>',
            to: [email],
            subject: 'Reset your Strand & Co. password',
            html: `<p>Click the link below to reset your password. This link expires in 15 minutes and works only once:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
          }),
        });
      } catch {
        // Still return generic confirmation
      }
      return res.status(200).json({ ok: true, message: GENERIC_CONFIRMATION });
    }

    // No email provider configured yet: return generic confirmation + test reset URL
    return res.status(200).json({
      ok: true,
      message: GENERIC_CONFIRMATION,
      resetUrl,
    });
  }

  if (action === 'confirm') {
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!token) {
      return res.status(400).json({ ok: false, error: 'Reset token is missing.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ ok: false, error: 'Password must be at least 8 characters long.' });
    }

    const tokenHash = sha256Hex(token);
    const passwordHash = hashPasswordPbkdf2(password);

    const { data, error } = await supabase.rpc('auth_consume_reset_token', {
      p_token_hash: tokenHash,
      p_password_hash: passwordHash,
    });

    if (error) {
      return res.status(500).json({ ok: false, error: error.message });
    }

    if (!data?.ok) {
      return res.status(400).json({ ok: false, error: data?.error || 'Invalid or expired reset link.' });
    }

    return res.status(200).json({ ok: true, email: data.email });
  }

  if (action === 'verify') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email || !password) {
      return res.status(200).json({ hasOverride: false, valid: false });
    }

    const { data: storedHash, error } = await supabase.rpc('auth_get_password_override', {
      p_email: email,
    });
    if (error || !storedHash) {
      return res.status(200).json({ hasOverride: false, valid: false });
    }

    return res.status(200).json({
      hasOverride: true,
      valid: verifyPasswordPbkdf2(password, storedHash),
    });
  }

  return res.status(400).json({ error: 'Invalid action.' });
}
