-- Security Questions (5 questions hashed) and 3-question Password Reset Challenge
-- with 15-minute lockout after 5 failed attempts.

CREATE TABLE IF NOT EXISTS public.user_security_questions (
  email text PRIMARY KEY,
  answers jsonb NOT NULL, -- {"1": "pbkdf2$...", "2": "...", "3": "...", "4": "...", "5": "..."}
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.password_reset_challenges (
  email text PRIMARY KEY,
  question_ids int[] NOT NULL,
  failed_count int NOT NULL DEFAULT 0,
  locked_until timestamptz,
  verified_token_hash text,
  verified_expires_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_security_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_challenges ENABLE ROW LEVEL SECURITY;

-- 1. Check whether an email has security questions configured
CREATE OR REPLACE FUNCTION public.auth_has_security_questions(p_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
BEGIN
  IF v_email = '' THEN
    RETURN false;
  END IF;
  RETURN EXISTS (SELECT 1 FROM public.user_security_questions WHERE email = v_email);
END;
$$;

-- 2. Save all 5 hashed security question answers for an email
CREATE OR REPLACE FUNCTION public.auth_save_security_questions(p_email text, p_answers jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
BEGIN
  IF v_email = '' OR p_answers IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Email and security answers are required.');
  END IF;

  INSERT INTO public.user_security_questions (email, answers, updated_at)
  VALUES (v_email, p_answers, now())
  ON CONFLICT (email) DO UPDATE
  SET answers = EXCLUDED.answers, updated_at = now();

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 3. Get or create the persistent 3-question challenge for an email (same 3 across refreshes)
CREATE OR REPLACE FUNCTION public.auth_get_or_create_reset_challenge(p_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_has boolean := false;
  v_rec public.password_reset_challenges%ROWTYPE;
  v_picked int[];
  v_now timestamptz := now();
  v_remaining int := 0;
BEGIN
  IF v_email = '' THEN
    RETURN jsonb_build_object('has_questions', false, 'question_ids', ARRAY[1,2,3], 'is_locked', false, 'remaining_seconds', 0);
  END IF;

  SELECT EXISTS (SELECT 1 FROM public.user_security_questions WHERE email = v_email) INTO v_has;
  IF NOT v_has THEN
    -- Return deterministic 3 placeholder IDs without leaking whether email exists
    RETURN jsonb_build_object(
      'has_questions', false,
      'question_ids', ARRAY[1,2,3],
      'is_locked', false,
      'remaining_seconds', 0,
      'failed_count', 0
    );
  END IF;

  SELECT * INTO v_rec FROM public.password_reset_challenges WHERE email = v_email;
  IF NOT FOUND THEN
    SELECT ARRAY(
      SELECT q_id FROM unnest(ARRAY[1,2,3,4,5]) AS q_id ORDER BY random() LIMIT 3
    ) INTO v_picked;

    INSERT INTO public.password_reset_challenges (email, question_ids, failed_count, locked_until, updated_at)
    VALUES (v_email, v_picked, 0, NULL, v_now)
    RETURNING * INTO v_rec;
  END IF;

  IF v_rec.locked_until IS NOT NULL AND v_rec.locked_until > v_now THEN
    v_remaining := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_rec.locked_until - v_now)))::int);
    RETURN jsonb_build_object(
      'has_questions', true,
      'question_ids', v_rec.question_ids,
      'is_locked', true,
      'remaining_seconds', v_remaining,
      'failed_count', v_rec.failed_count
    );
  END IF;

  RETURN jsonb_build_object(
    'has_questions', true,
    'question_ids', v_rec.question_ids,
    'is_locked', false,
    'remaining_seconds', 0,
    'failed_count', v_rec.failed_count
  );
END;
$$;

-- 4. Fetch stored hashes for the active 3 questions (for server-side PBKDF2 check)
CREATE OR REPLACE FUNCTION public.auth_get_challenge_hashes(p_email text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_answers jsonb;
  v_rec public.password_reset_challenges%ROWTYPE;
BEGIN
  SELECT answers INTO v_answers FROM public.user_security_questions WHERE email = v_email;
  SELECT * INTO v_rec FROM public.password_reset_challenges WHERE email = v_email;
  IF v_answers IS NULL OR NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'question_ids', v_rec.question_ids,
    'failed_count', v_rec.failed_count,
    'locked_until', v_rec.locked_until,
    'answers', v_answers
  );
END;
$$;

-- 5. Record a failed security-question attempt; lock for 15 minutes on 5th failure
CREATE OR REPLACE FUNCTION public.auth_record_reset_failure(p_email text)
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
  UPDATE public.password_reset_challenges
  SET
    failed_count = failed_count + 1,
    locked_until = CASE
      WHEN (failed_count + 1) >= 5 THEN v_now + interval '15 minutes'
      ELSE locked_until
    END,
    updated_at = v_now
  WHERE email = v_email
  RETURNING failed_count, locked_until INTO v_count, v_locked_until;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('failed_count', 1, 'is_locked', false, 'remaining_seconds', 0);
  END IF;

  IF v_locked_until IS NOT NULL AND v_locked_until > v_now THEN
    v_is_locked := true;
    v_remaining := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_locked_until - v_now)))::int);
  END IF;

  RETURN jsonb_build_object(
    'failed_count', v_count,
    'is_locked', v_is_locked,
    'remaining_seconds', v_remaining
  );
END;
$$;

-- 6. Mark challenge verified with a short-lived single-use token hash
CREATE OR REPLACE FUNCTION public.auth_mark_reset_verified(p_email text, p_token_hash text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
BEGIN
  UPDATE public.password_reset_challenges
  SET
    verified_token_hash = p_token_hash,
    verified_expires_at = now() + interval '15 minutes',
    failed_count = 0,
    locked_until = NULL,
    updated_at = now()
  WHERE email = v_email;
END;
$$;

-- 7. Complete password reset: verify token, store hashed password, clear challenge & login lockouts
CREATE OR REPLACE FUNCTION public.auth_complete_security_reset(
  p_email text,
  p_token_hash text,
  p_password_hash text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text := LOWER(TRIM(COALESCE(p_email, '')));
  v_rec public.password_reset_challenges%ROWTYPE;
BEGIN
  SELECT * INTO v_rec
  FROM public.password_reset_challenges
  WHERE email = v_email
  FOR UPDATE;

  IF NOT FOUND OR v_rec.verified_token_hash IS NULL OR v_rec.verified_token_hash <> p_token_hash THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Security verification is missing or invalid.');
  END IF;

  IF v_rec.verified_expires_at IS NULL OR v_rec.verified_expires_at <= now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'Verification expired. Please answer your security questions again.');
  END IF;

  -- Save hashed password override
  INSERT INTO public.password_overrides (email, password_hash, updated_at)
  VALUES (v_email, p_password_hash, now())
  ON CONFLICT (email) DO UPDATE
  SET password_hash = EXCLUDED.password_hash, updated_at = now();

  -- Clear challenge so next reset picks 3 fresh random questions
  DELETE FROM public.password_reset_challenges WHERE email = v_email;

  -- Reset login failed attempts to 0 and clear 5-minute lock
  INSERT INTO public.auth_login_attempts (email, failed_count, locked_until, updated_at)
  VALUES (v_email, 0, NULL, now())
  ON CONFLICT (email) DO UPDATE
  SET failed_count = 0, locked_until = NULL, updated_at = now();

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.auth_has_security_questions(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_save_security_questions(text, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_get_or_create_reset_challenge(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_get_challenge_hashes(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_record_reset_failure(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_mark_reset_verified(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_complete_security_reset(text, text, text) TO anon, authenticated;
