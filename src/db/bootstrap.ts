import { sql } from 'drizzle-orm';
import { db } from './index.ts';

/**
 * Bootstraps tables, unique indexes, RLS policies, and SECURITY DEFINER functions
 * when connecting to a fresh PostgreSQL database (e.g., via DATABASE_URL on Vercel)
 * that has not had `drizzle-kit push` + `rls.sql` applied beforehand.
 */
export async function ensureSchemaBootstrapped(): Promise<void> {
  const tableCheck = await db.execute<{ exists: string | null }>(
    sql`SELECT to_regclass('public.users')::text AS exists`
  );
  if (tableCheck.rows[0]?.exists) {
    return;
  }

  await db.execute(
    sql.raw(`
      CREATE TABLE IF NOT EXISTS users (
        id serial PRIMARY KEY,
        username text NOT NULL UNIQUE,
        display_name text NOT NULL,
        password_hash text NOT NULL,
        avatar_url text NOT NULL,
        bio text NOT NULL DEFAULT '',
        preferred_lang text NOT NULL DEFAULT 'en',
        theme text NOT NULL DEFAULT 'light',
        password_changed_at timestamp,
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id serial PRIMARY KEY,
        token_hash text NOT NULL UNIQUE,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at timestamp NOT NULL,
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS chapters (
        id serial PRIMARY KEY,
        chapter_number integer NOT NULL UNIQUE,
        slug text NOT NULL UNIQUE,
        title_en text NOT NULL,
        title_fr text NOT NULL,
        title_darija text NOT NULL,
        subtitle_en text NOT NULL,
        subtitle_fr text NOT NULL,
        subtitle_darija text NOT NULL,
        description_en text NOT NULL,
        description_fr text NOT NULL,
        description_darija text NOT NULL,
        theme_accent text NOT NULL DEFAULT 'burgundy',
        icon_name text NOT NULL DEFAULT 'Heart'
      );

      CREATE TABLE IF NOT EXISTS questions (
        id serial PRIMARY KEY,
        chapter_id integer NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        order_index integer NOT NULL,
        format text NOT NULL,
        prompt_en text NOT NULL,
        prompt_fr text NOT NULL,
        prompt_darija text NOT NULL,
        options_json jsonb,
        dimension text NOT NULL,
        is_required boolean NOT NULL DEFAULT true,
        allow_skip boolean NOT NULL DEFAULT true
      );
      CREATE UNIQUE INDEX IF NOT EXISTS questions_chapter_order_idx ON questions (chapter_id, order_index);

      CREATE TABLE IF NOT EXISTS user_answers (
        id serial PRIMARY KEY,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        question_id integer NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
        chapter_id integer NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        answer_json jsonb NOT NULL,
        is_skipped boolean NOT NULL DEFAULT false,
        answered_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS user_answers_user_question_idx ON user_answers (user_id, question_id);

      CREATE TABLE IF NOT EXISTS predictions (
        id serial PRIMARY KEY,
        predictor_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        target_user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        question_id integer NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
        chapter_id integer NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        predicted_answer_json jsonb NOT NULL,
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS predictions_predictor_question_idx ON predictions (predictor_id, question_id);

      CREATE TABLE IF NOT EXISTS chapter_progress (
        id serial PRIMARY KEY,
        chapter_id integer NOT NULL UNIQUE REFERENCES chapters(id) ON DELETE CASCADE,
        is_unlocked boolean NOT NULL DEFAULT false,
        idriss_completed boolean NOT NULL DEFAULT false,
        idriss_completed_at timestamp,
        imane_completed boolean NOT NULL DEFAULT false,
        imane_completed_at timestamp,
        results_unlocked boolean NOT NULL DEFAULT false,
        both_completed_at timestamp,
        idriss_celebrated boolean NOT NULL DEFAULT false,
        imane_celebrated boolean NOT NULL DEFAULT false
      );

      CREATE TABLE IF NOT EXISTS chapter_events (
        id serial PRIMARY KEY,
        chapter_id integer NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        event_type text NOT NULL,
        actor_user_id integer REFERENCES users(id) ON DELETE SET NULL,
        payload_json jsonb,
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS memories (
        id serial PRIMARY KEY,
        author_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title text NOT NULL,
        story text NOT NULL,
        memory_date text NOT NULL,
        location text NOT NULL DEFAULT '',
        image_url text NOT NULL DEFAULT '',
        mood text NOT NULL DEFAULT 'romantic',
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS secret_letters (
        id serial PRIMARY KEY,
        sender_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        recipient_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title text NOT NULL,
        body text NOT NULL,
        unlock_date text,
        is_read boolean NOT NULL DEFAULT false,
        read_at timestamp,
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS daily_questions (
        id serial PRIMARY KEY,
        date_key text NOT NULL UNIQUE,
        prompt_en text NOT NULL,
        prompt_fr text NOT NULL,
        prompt_darija text NOT NULL,
        category text NOT NULL DEFAULT 'connection'
      );

      CREATE TABLE IF NOT EXISTS daily_answers (
        id serial PRIMARY KEY,
        daily_question_id integer NOT NULL REFERENCES daily_questions(id) ON DELETE CASCADE,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        answer_text text NOT NULL,
        answered_at timestamp NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS daily_answers_question_user_idx ON daily_answers (daily_question_id, user_id);

      CREATE TABLE IF NOT EXISTS bucket_list (
        id serial PRIMARY KEY,
        creator_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title text NOT NULL,
        description text NOT NULL DEFAULT '',
        category text NOT NULL DEFAULT 'travel',
        target_date text NOT NULL DEFAULT '',
        is_completed boolean NOT NULL DEFAULT false,
        completed_at timestamp,
        created_at timestamp NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS surprise_challenges (
        id serial PRIMARY KEY,
        challenge_key text NOT NULL UNIQUE,
        title_en text NOT NULL,
        title_fr text NOT NULL,
        title_darija text NOT NULL,
        prompt_en text NOT NULL,
        prompt_fr text NOT NULL,
        prompt_darija text NOT NULL,
        category text NOT NULL
      );

      CREATE TABLE IF NOT EXISTS challenge_submissions (
        id serial PRIMARY KEY,
        challenge_id integer NOT NULL REFERENCES surprise_challenges(id) ON DELETE CASCADE,
        user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        response_text text NOT NULL,
        extra_note text NOT NULL DEFAULT '',
        completed_at timestamp NOT NULL DEFAULT now()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS challenge_submissions_challenge_user_idx ON challenge_submissions (challenge_id, user_id);

      CREATE TABLE IF NOT EXISTS achievements (
        id serial PRIMARY KEY,
        key text NOT NULL UNIQUE,
        title_en text NOT NULL,
        title_fr text NOT NULL,
        title_darija text NOT NULL,
        description_en text NOT NULL,
        description_fr text NOT NULL,
        description_darija text NOT NULL,
        icon_name text NOT NULL,
        is_unlocked boolean NOT NULL DEFAULT false,
        unlocked_at timestamp
      );

      CREATE TABLE IF NOT EXISTS couple_settings (
        id serial PRIMARY KEY,
        key text NOT NULL UNIQUE,
        value text NOT NULL DEFAULT '',
        updated_at timestamp NOT NULL DEFAULT now()
      );

      CREATE OR REPLACE FUNCTION count_daily_respondents(p_dq_id integer)
      RETURNS integer
      LANGUAGE sql
      SECURITY DEFINER
      AS $$
        SELECT COUNT(DISTINCT da.user_id)::int
        FROM daily_answers da
        WHERE da.daily_question_id = p_dq_id;
      $$;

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

      ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;
      ALTER TABLE user_answers NO FORCE ROW LEVEL SECURITY;
      ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
      ALTER TABLE predictions NO FORCE ROW LEVEL SECURITY;
      ALTER TABLE daily_answers ENABLE ROW LEVEL SECURITY;
      ALTER TABLE daily_answers NO FORCE ROW LEVEL SECURITY;
      ALTER TABLE secret_letters ENABLE ROW LEVEL SECURITY;
      ALTER TABLE secret_letters NO FORCE ROW LEVEL SECURITY;

      DROP POLICY IF EXISTS user_answers_select_policy ON user_answers;
      DROP POLICY IF EXISTS user_answers_write_policy ON user_answers;
      DROP POLICY IF EXISTS predictions_select_policy ON predictions;
      DROP POLICY IF EXISTS predictions_write_policy ON predictions;
      DROP POLICY IF EXISTS daily_answers_select_policy ON daily_answers;
      DROP POLICY IF EXISTS daily_answers_write_policy ON daily_answers;
      DROP POLICY IF EXISTS secret_letters_select_policy ON secret_letters;
      DROP POLICY IF EXISTS secret_letters_write_policy ON secret_letters;
      DROP POLICY IF EXISTS secret_letters_update_policy ON secret_letters;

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
    `)
  );
}
