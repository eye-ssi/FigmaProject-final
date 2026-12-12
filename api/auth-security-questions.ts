import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

function hashPbkdf2(value: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const iterations = 100000;
  const derived = crypto.pbkdf2Sync(value, salt, iterations, 32, 'sha256').toString('hex');
  return `pbkdf2$${iterations}$${salt}$${derived}`;
}

function verifyPbkdf2(value: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const salt = parts[2];
  const expected = parts[3];
  if (!iterations || !salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(value, salt, iterations, 32, 'sha256').toString('hex');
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
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!email) {
    return res.status(400).json({ ok: false, error: 'Email is required.' });
  }

  if (action === 'has_questions') {
    const { data, error } = await supabase.rpc('auth_has_security_questions', { p_email: email });
    if (error) return res.status(500).json({ ok: false, error: error.message });
    return res.status(200).json({ ok: true, hasQuestions: Boolean(data) });
  }

  if (action === 'save') {
    const rawAnswers = body.answers;
    if (!rawAnswers || typeof rawAnswers !== 'object') {
      return res.status(400).json({ ok: false, error: 'All 5 security questions are required.' });
    }

    const hashedMap: Record<string, string> = {};
    for (const qId of ['1', '2', '3', '4', '5']) {
      const val = typeof rawAnswers[qId] === 'string' ? normalizeAnswer(rawAnswers[qId]) : '';
      if (!val) {
        return res.status(400).json({ ok: false, error: 'Blank security answers are not allowed.' });
      }
      hashedMap[qId] = hashPbkdf2(val);
    }

    const { data, error } = await supabase.rpc('auth_save_security_questions', {
      p_email: email,
      p_answers: hashedMap,
    });
    if (error) return res.status(500).json({ ok: false, error: error.message });
    return res.status(200).json(data);
  }

  if (action === 'challenge') {
    const { data, error } = await supabase.rpc('auth_get_or_create_reset_challenge', {
      p_email: email,
    });
    if (error) return res.status(500).json({ ok: false, error: error.message });
    return res.status(200).json(data);
  }

  if (action === 'verify_answers') {
    const submitted = body.answers;
    if (!submitted || typeof submitted !== 'object') {
      return res.status(400).json({ ok: false, error: 'Please answer all 3 security questions.' });
    }

    const { data: challengeData, error } = await supabase.rpc('auth_get_challenge_hashes', {
      p_email: email,
    });
    if (error) return res.status(500).json({ ok: false, error: error.message });

    if (!challengeData?.found) {
      return res.status(400).json({
        ok: false,
        error: 'One or more answers are incorrect. Please try again.',
      });
    }

    if (challengeData.locked_until && new Date(challengeData.locked_until) > new Date()) {
      const remainingSeconds = Math.max(
        1,
        Math.ceil((new Date(challengeData.locked_until).getTime() - Date.now()) / 1000)
      );
      return res.status(429).json({
        ok: false,
        is_locked: true,
        remaining_seconds: remainingSeconds,
        error: 'Too many failed attempts. Password reset is locked for 15 minutes.',
      });
    }

    const questionIds: number[] = challengeData.question_ids || [];
    const storedAnswers: Record<string, string> = challengeData.answers || {};

    let allMatch = questionIds.length === 3;
    for (const qId of questionIds) {
      const userAns =
        typeof submitted[String(qId)] === 'string' ? normalizeAnswer(submitted[String(qId)]) : '';
      const storedHash = storedAnswers[String(qId)];
      if (!userAns || !storedHash || !verifyPbkdf2(userAns, storedHash)) {
        allMatch = false;
      }
    }

    if (!allMatch) {
      const { data: failData } = await supabase.rpc('auth_record_reset_failure', {
        p_email: email,
      });
      if (failData?.is_locked) {
        return res.status(429).json({
          ok: false,
          is_locked: true,
          remaining_seconds: failData.remaining_seconds,
          error: 'Too many failed attempts. Password reset is locked for 15 minutes.',
        });
      }
      return res.status(400).json({
        ok: false,
        is_locked: false,
        error: 'One or more answers are incorrect. Please try again.',
      });
    }

    // All 3 matched! Issue short-lived verification token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    await supabase.rpc('auth_mark_reset_verified', {
      p_email: email,
      p_token_hash: tokenHash,
    });

    return res.status(200).json({ ok: true, verificationToken: rawToken });
  }

  if (action === 'complete_reset') {
    const verificationToken =
      typeof body.verificationToken === 'string' ? body.verificationToken.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!verificationToken) {
      return res.status(400).json({ ok: false, error: 'Security verification is missing.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ ok: false, error: 'Password must be at least 8 characters long.' });
    }

    const tokenHash = sha256Hex(verificationToken);
    const passwordHash = hashPbkdf2(password);

    const { data, error } = await supabase.rpc('auth_complete_security_reset', {
      p_email: email,
      p_token_hash: tokenHash,
      p_password_hash: passwordHash,
    });

    if (error) return res.status(500).json({ ok: false, error: error.message });
    if (!data?.ok) {
      return res.status(400).json({ ok: false, error: data?.error || 'Unable to reset password.' });
    }

    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ ok: false, error: 'Invalid action.' });
}
