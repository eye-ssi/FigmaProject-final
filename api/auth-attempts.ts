import { createClient } from '@supabase/supabase-js';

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

  const { action, email } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!normalizedEmail) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  if (action === 'check') {
    const { data, error } = await supabase.rpc('auth_check_login_lock', {
      p_email: normalizedEmail,
    });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  if (action === 'fail') {
    const { data, error } = await supabase.rpc('auth_record_login_failure', {
      p_email: normalizedEmail,
    });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  if (action === 'reset') {
    const { error } = await supabase.rpc('auth_reset_login_attempts', {
      p_email: normalizedEmail,
    });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Invalid action.' });
}
