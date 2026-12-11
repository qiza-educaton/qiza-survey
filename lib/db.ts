import { neon } from "@neondatabase/serverless";
import type {
  ClassOption,
  SurveyPayload,
  SurveyResponseRecord,
} from "./survey-config";

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not configured.");
  }
  return neon(process.env.DATABASE_URL);
}

let tableEnsured = false;

export async function ensureTable(): Promise<void> {
  if (tableEnsured) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS survey_responses (
      id SERIAL PRIMARY KEY,
      nama_ananda TEXT NOT NULL,
      kelas_ananda TEXT NOT NULL,
      q3 TEXT NOT NULL,
      q4 TEXT NOT NULL,
      q5 TEXT NOT NULL,
      q6 TEXT NOT NULL,
      q7 TEXT NOT NULL,
      q8 TEXT NOT NULL,
      q9 TEXT NOT NULL,
      q10 TEXT NOT NULL,
      q11 TEXT NOT NULL,
      q12 TEXT,
      q13 TEXT,
      q14 TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  tableEnsured = true;
}

function normalizeOptional(val?: string | null): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function insertSurveyResponse(payload: SurveyPayload): Promise<{
  id: number;
  created_at: string;
}> {
  await ensureTable();
  const sql = getSql();

  const rows = await sql`
    INSERT INTO survey_responses (
      nama_ananda,
      kelas_ananda,
      q3, q4, q5, q6, q7, q8, q9, q10, q11,
      q12, q13, q14
    ) VALUES (
      ${payload.nama_ananda.trim()},
      ${payload.kelas_ananda},
      ${payload.q3},
      ${payload.q4},
      ${payload.q5},
      ${payload.q6},
      ${payload.q7},
      ${payload.q8},
      ${payload.q9},
      ${payload.q10},
      ${payload.q11},
      ${normalizeOptional(payload.q12)},
      ${normalizeOptional(payload.q13)},
      ${normalizeOptional(payload.q14)}
    )
    RETURNING id, created_at
  `;

  const inserted = rows[0] as { id: number; created_at: string | Date };
  return {
    id: Number(inserted.id),
    created_at:
      inserted.created_at instanceof Date
        ? inserted.created_at.toISOString()
        : String(inserted.created_at),
  };
}

export async function listSurveyResponses(
  classFilter?: ClassOption
): Promise<SurveyResponseRecord[]> {
  await ensureTable();
  const sql = getSql();

  const rows = classFilter
    ? await sql`
        SELECT
          id,
          nama_ananda,
          kelas_ananda,
          q3, q4, q5, q6, q7, q8, q9, q10, q11,
          q12, q13, q14,
          created_at
        FROM survey_responses
        WHERE kelas_ananda = ${classFilter}
        ORDER BY created_at DESC, id DESC
      `
    : await sql`
        SELECT
          id,
          nama_ananda,
          kelas_ananda,
          q3, q4, q5, q6, q7, q8, q9, q10, q11,
          q12, q13, q14,
          created_at
        FROM survey_responses
        ORDER BY created_at DESC, id DESC
      `;

  return rows.map((row) => ({
    ...(row as Omit<SurveyResponseRecord, "created_at">),
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  }));
}

export async function deleteSurveyResponseById(id: number): Promise<boolean> {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM survey_responses
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export async function deleteAllSurveyResponses(): Promise<number> {
  await ensureTable();
  const sql = getSql();
  const rows = await sql`
    DELETE FROM survey_responses
    RETURNING id
  `;
  return rows.length;
}
