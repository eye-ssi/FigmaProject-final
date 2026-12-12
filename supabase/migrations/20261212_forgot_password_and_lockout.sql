-- Server-side login attempt tracking, 5-minute lockout, 15-minute single-use reset tokens,
-- and hashed password overrides for Strand & Co.

CREATE TABLE IF NOT EXISTS public.auth_login_attempts (
  email text PRIMARY KEY,
  failed_count int NOT NULL DEFAULT 0,
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  token_hash text PRIMARY KEY,
  email text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_email ON public.password_reset_tokens (email);

CREATE TABLE IF NOT EXISTS public.password_overrides (
  email text PRIMARY KEY,
  password_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Keep raw tables private behind RLS; expose only SECURITY DEFINER RPCs
ALTER TABLE public.auth_login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_overrides ENABLE ROW LEVEL SECURITY;

-- 1. Check whether an email is currently locked out
CREATE OR REPLACE FUNCTION public.auth_check_login_lock(p_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_rec public.auth_login_attempts%ROWTYPE;
  v_now timestamptz := now();
  v_remaining int := 0;
BEGIN
  IF v_email = '' THEN
    RETURN jsonb_build_object('failed_count', 0, 'is_locked', false, 'locked_until', null, 'remaining_seconds', 0);
  END IF;

  SELECT * INTO v_rec FROM public.auth_login_attempts WHERE email = v_email;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('failed_count', 0, 'is_locked', false, 'locked_until', null, 'remaining_seconds', 0);
  END IF;

  -- If lock has expired, clear lock timestamp (keep failed_count until success/reset or next failure)
  IF v_rec.locked_until IS NOT NULL AND v_rec.locked_until > v_now THEN
    v_remaining := CEIL(EXTRACT(EPOCH FROM (v_rec.locked_until - v_now)))::int;
    RETURN jsonb_build_object(
      'failed_count', v_rec.failed_count,
      'is_locked', true,
      'locked_until', v_rec.locked_until,
      'remaining_seconds', GREATEST(1, v_remaining)
    );
  END IF;

  RETURN jsonb_build_object(
    'failed_count', v_rec.failed_count,
    'is_locked', false,
    'locked_until', null,
    'remaining_seconds', 0
  );
END;
$$;

-- 2. Record a failed login attempt; lock for 5 minutes starting on the 5th failure
CREATE OR REPLACE FUNCTION public.auth_record_login_failure(p_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_now timestamptz := now();
  v_count int;
  v_locked_until timestamptz;
  v_is_locked boolean := false;
  v_remaining int := 0;
BEGIN
  IF v_email = '' THEN
    RETURN jsonb_build_object('failed_count', 0, 'is_locked', false, 'show_forgot_modal', false, 'remaining_seconds', 0);
  END IF;

  INSERT INTO public.auth_login_attempts (email, failed_count, locked_until, updated_at)
  VALUES (v_email, 1, NULL, v_now)
  ON CONFLICT (email) DO UPDATE
  SET
    failed_count = CASE
      WHEN auth_login_attempts.locked_until IS NOT NULL AND auth_login_attempts.locked_until > v_now
        THEN auth_login_attempts.failed_count + 1
      ELSE auth_login_attempts.failed_count + 1
    END,
    locked_until = CASE
      WHEN (auth_login_attempts.failed_count + 1) >= 5
        THEN v_now + interval '5 minutes'
      ELSE auth_login_attempts.locked_until
    END,
    updated_at = v_now
  RETURNING failed_count, locked_until INTO v_count, v_locked_until;

  IF v_locked_until IS NOT NULL AND v_locked_until > v_now THEN
    v_is_locked := true;
    v_remaining := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_locked_until - v_now)))::int);
  END IF;

  RETURN jsonb_build_object(
    'failed_count', v_count,
    'is_locked', v_is_locked,
    'locked_until', v_locked_until,
    'remaining_seconds', v_remaining,
    'show_forgot_modal', (v_count >= 5)
  );
END;
$$;

-- 3. Reset failed login attempts to 0 (called on successful login)
CREATE OR REPLACE FUNCTION public.auth_reset_login_attempts(p_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
BEGIN
  IF v_email = '' THEN
    RETURN;
  END IF;
  INSERT INTO public.auth_login_attempts (email, failed_count, locked_until, updated_at)
  VALUES (v_email, 0, NULL, now())
  ON CONFLICT (email) DO UPDATE
  SET failed_count = 0, locked_until = NULL, updated_at = now();
END;
$$;

-- 4. Store a single-use 15-minute password reset token (hashed)
CREATE OR REPLACE FUNCTION public.auth_create_reset_token(p_email text, p_token_hash text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
BEGIN
  IF v_email = '' OR COALESCE(p_token_hash, '') = '' THEN
    RETURN;
  END IF;
  INSERT INTO public.password_reset_tokens (token_hash, email, expires_at, used_at, created_at)
  VALUES (p_token_hash, v_email, now() + interval '15 minutes', NULL, now());
END;
$$;

-- 5. Verify & consume single-use reset token, save hashed password, and reset attempts to 0
CREATE OR REPLACE FUNCTION public.auth_consume_reset_token(p_token_hash text, p_password_hash text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tok public.password_reset_tokens%ROWTYPE;
BEGIN
  IF COALESCE(p_token_hash, '') = '' OR COALESCE(p_password_hash, '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Invalid reset token.');
  END IF;

  SELECT * INTO v_tok
  FROM public.password_reset_tokens
  WHERE token_hash = p_token_hash
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Invalid or expired reset link.');
  END IF;

  IF v_tok.used_at IS NOT NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'This reset link has already been used.');
  END IF;

  IF v_tok.expires_at <= now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'This reset link has expired. Please request a new one.');
  END IF;

  UPDATE public.password_reset_tokens
  SET used_at = now()
  WHERE token_hash = p_token_hash;

  INSERT INTO public.password_overrides (email, password_hash, updated_at)
  VALUES (v_tok.email, p_password_hash, now())
  ON CONFLICT (email) DO UPDATE
  SET password_hash = EXCLUDED.password_hash, updated_at = now();

  INSERT INTO public.auth_login_attempts (email, failed_count, locked_until, updated_at)
  VALUES (v_tok.email, 0, NULL, now())
  ON CONFLICT (email) DO UPDATE
  SET failed_count = 0, locked_until = NULL, updated_at = now();

  RETURN jsonb_build_object('ok', true, 'email', v_tok.email);
END;
$$;

-- 6. Read hashed password override for login verification
CREATE OR REPLACE FUNCTION public.auth_get_password_override(p_email text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_hash text;
BEGIN
  IF v_email = '' THEN
    RETURN NULL;
  END IF;
  SELECT password_hash INTO v_hash FROM public.password_overrides WHERE email = v_email;
  RETURN v_hash;
END;
$$;

GRANT EXECUTE ON FUNCTION public.auth_check_login_lock(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_record_login_failure(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_reset_login_attempts(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_create_reset_token(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_consume_reset_token(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_get_password_override(text) TO anon, authenticated;
