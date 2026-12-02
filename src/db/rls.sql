-- PostgreSQL Row-Level Security (RLS) configuration for Idriss & Imane's Private Couple App
-- Ensures unrevealed answers, predictions, daily answers, and locked secret letters
-- cannot be read by the partner until reveal conditions are satisfied.

-- 1. Enable RLS on sensitive tables (enforced for app user; SECURITY DEFINER helpers owned by admin bypass cleanly)
ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_answers NO FORCE ROW LEVEL SECURITY;

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions NO FORCE ROW LEVEL SECURITY;

ALTER TABLE daily_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_answers NO FORCE ROW LEVEL SECURITY;

ALTER TABLE secret_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE secret_letters NO FORCE ROW LEVEL SECURITY;

-- 2. Cleanly drop existing policies if re-applied
DROP POLICY IF EXISTS user_answers_select_policy ON user_answers;
DROP POLICY IF EXISTS user_answers_write_policy ON user_answers;
DROP POLICY IF EXISTS predictions_select_policy ON predictions;
DROP POLICY IF EXISTS predictions_write_policy ON predictions;
DROP POLICY IF EXISTS daily_answers_select_policy ON daily_answers;
DROP POLICY IF EXISTS daily_answers_write_policy ON daily_answers;
DROP POLICY IF EXISTS secret_letters_select_policy ON secret_letters;
DROP POLICY IF EXISTS secret_letters_write_policy ON secret_letters;
DROP POLICY IF EXISTS secret_letters_update_policy ON secret_letters;

-- 3. user_answers:
-- A partner can read their own answers anytime, OR read their partner's answers ONLY after
-- both Idriss and Imane have finished the chapter (chapter_progress.results_unlocked = true).
CREATE POLICY user_answers_select_policy ON user_answers
  FOR SELECT
  USING (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
    OR EXISTS (
      SELECT 1
      FROM chapter_progress cp
      WHERE cp.chapter_id = user_answers.chapter_id
        AND cp.results_unlocked = true
    )
  );

CREATE POLICY user_answers_write_policy ON user_answers
  FOR ALL
  USING (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  )
  WITH CHECK (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  );

-- 4. predictions:
-- A partner can only read/write their own predictions until chapter results are unlocked.
CREATE POLICY predictions_select_policy ON predictions
  FOR SELECT
  USING (
    predictor_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
    OR EXISTS (
      SELECT 1
      FROM chapter_progress cp
      WHERE cp.chapter_id = predictions.chapter_id
        AND cp.results_unlocked = true
    )
  );

CREATE POLICY predictions_write_policy ON predictions
  FOR ALL
  USING (
    predictor_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  )
  WITH CHECK (
    predictor_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  );

-- 5. daily_answers:
-- A partner can read their own daily answer, or read the partner's answer once BOTH have answered that daily question.
CREATE OR REPLACE FUNCTION count_daily_respondents(p_dq_id integer)
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT COUNT(DISTINCT da.user_id)::int
  FROM daily_answers da
  WHERE da.daily_question_id = p_dq_id;
$$;

CREATE POLICY daily_answers_select_policy ON daily_answers
  FOR SELECT
  USING (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
    OR count_daily_respondents(daily_answers.daily_question_id) >= 2
  );

CREATE POLICY daily_answers_write_policy ON daily_answers
  FOR ALL
  USING (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  )
  WITH CHECK (
    user_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  );

-- 6. secret_letters:
-- Sender can always view their sent letters; recipient can view a letter only if unlock_date is NULL or <= CURRENT_DATE.
CREATE POLICY secret_letters_select_policy ON secret_letters
  FOR SELECT
  USING (
    sender_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
    OR (
      recipient_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
      AND (unlock_date IS NULL OR unlock_date = '' OR unlock_date::date <= CURRENT_DATE)
    )
  );

CREATE POLICY secret_letters_write_policy ON secret_letters
  FOR INSERT
  WITH CHECK (
    sender_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
  );

CREATE POLICY secret_letters_update_policy ON secret_letters
  FOR UPDATE
  USING (
    recipient_id = NULLIF(current_setting('app.current_user_id', true), '')::integer
    AND (unlock_date IS NULL OR unlock_date = '' OR unlock_date::date <= CURRENT_DATE)
  );

-- 7. Security-definer helpers for server-side checks without exposing protected content
CREATE OR REPLACE FUNCTION get_chapter_answered_counts(p_chapter_id integer)
RETURNS TABLE(user_id integer, answered_count bigint)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT ua.user_id, COUNT(*)::bigint AS answered_count
  FROM user_answers ua
  WHERE ua.chapter_id = p_chapter_id
  GROUP BY ua.user_id;
$$;

CREATE OR REPLACE FUNCTION get_chapter_required_answered_counts(p_chapter_id integer)
RETURNS TABLE(user_id integer, req_count bigint)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT ua.user_id, COUNT(*)::bigint AS req_count
  FROM user_answers ua
  JOIN questions q ON q.id = ua.question_id
  WHERE ua.chapter_id = p_chapter_id
    AND q.is_required = true
  GROUP BY ua.user_id;
$$;

CREATE OR REPLACE FUNCTION has_partner_answered_daily(p_dq_id integer, p_viewer_id integer)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM daily_answers da
    WHERE da.daily_question_id = p_dq_id
      AND da.user_id <> p_viewer_id
  );
$$;

CREATE OR REPLACE FUNCTION get_sealed_letters_meta(p_recipient_id integer)
RETURNS TABLE(id integer, sender_id integer, unlock_date text, created_at timestamp)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT sl.id, sl.sender_id, sl.unlock_date, sl.created_at
  FROM secret_letters sl
  WHERE sl.recipient_id = p_recipient_id
    AND sl.unlock_date IS NOT NULL
    AND sl.unlock_date <> ''
    AND sl.unlock_date::date > CURRENT_DATE
  ORDER BY sl.unlock_date ASC;
$$;

CREATE OR REPLACE FUNCTION get_couple_engagement_counts()
RETURNS TABLE(letters_count bigint, completed_daily_count bigint)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT
    (SELECT COUNT(*)::bigint FROM secret_letters) AS letters_count,
    (
      SELECT COUNT(*)::bigint
      FROM (
        SELECT da.daily_question_id
        FROM daily_answers da
        GROUP BY da.daily_question_id
        HAVING COUNT(DISTINCT da.user_id) >= 2
      ) sub
    ) AS completed_daily_count;
$$;

