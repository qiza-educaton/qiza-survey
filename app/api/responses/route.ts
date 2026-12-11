import { NextRequest, NextResponse } from "next/server";
import { insertSurveyResponse, listSurveyResponses } from "@/lib/db";
import {
  CLASS_OPTIONS,
  RATING_OPTIONS,
  RATING_QUESTIONS,
  RATING_SCORES,
  type ClassOption,
  type RatingOption,
  type SurveyPayload,
  type SurveyResponseRecord,
} from "@/lib/survey-config";

function isClassOption(value: unknown): value is ClassOption {
  return (
    typeof value === "string" &&
    (CLASS_OPTIONS as readonly string[]).includes(value)
  );
}

function isRatingOption(value: unknown): value is RatingOption {
  return (
    typeof value === "string" &&
    (RATING_OPTIONS as readonly string[]).includes(value)
  );
}

function getExpectedPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || "qiza2026";
}

function extractPasscode(request: NextRequest): string | null {
  const headerPasscode = request.headers.get("x-admin-passcode");
  if (headerPasscode) return headerPasscode.trim();

  const authHeader = request.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }

  return null;
}

function buildSummary(responses: SurveyResponseRecord[]) {
  const classCounts: Record<ClassOption, number> = {
    "Arafah (PG)": 0,
    "Minna (TK-A)": 0,
    "Ka'bah (TK-B)": 0,
  };

  for (const row of responses) {
    if (row.kelas_ananda in classCounts) {
      classCounts[row.kelas_ananda] += 1;
    }
  }

  const questionStats = RATING_QUESTIONS.map((q) => {
    const distribution: Record<RatingOption, number> = {
      "Sangat Puas": 0,
      Puas: 0,
      "Cukup Puas": 0,
      "Kurang Puas": 0,
      "Tidak Puas": 0,
    };
    let scoreSum = 0;

    for (const row of responses) {
      const answer = row[q.id];
      if (answer in distribution) {
        distribution[answer] += 1;
        scoreSum += RATING_SCORES[answer];
      }
    }

    return {
      id: q.id,
      number: q.number,
      average: responses.length > 0 ? scoreSum / responses.length : 0,
      distribution,
    };
  });

  const overallAverage =
    responses.length > 0
      ? questionStats.reduce((acc, q) => acc + q.average, 0) /
        questionStats.length
      : 0;

  return {
    total: responses.length,
    classCounts,
    overallAverage,
    questionStats,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const missingFields: string[] = [];

    const rawName = body.nama_ananda ?? body.studentName;
    const rawClass = body.kelas_ananda ?? body.studentClass;

    const namaAnanda = typeof rawName === "string" ? rawName.trim() : "";
    if (!namaAnanda) {
      missingFields.push("studentName");
    }

    if (!isClassOption(rawClass)) {
      missingFields.push("studentClass");
    }

    for (const q of RATING_QUESTIONS) {
      if (!isRatingOption(body[q.id])) {
        missingFields.push(q.id);
      }
    }

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          error: "Mohon lengkapi seluruh pertanyaan wajib terlebih dahulu.",
          missingFields,
        },
        { status: 400 }
      );
    }

    const payload: SurveyPayload = {
      nama_ananda: namaAnanda,
      kelas_ananda: rawClass as ClassOption,
      q3: body.q3 as RatingOption,
      q4: body.q4 as RatingOption,
      q5: body.q5 as RatingOption,
      q6: body.q6 as RatingOption,
      q7: body.q7 as RatingOption,
      q8: body.q8 as RatingOption,
      q9: body.q9 as RatingOption,
      q10: body.q10 as RatingOption,
      q11: body.q11 as RatingOption,
      q12: typeof body.q12 === "string" ? body.q12 : null,
      q13: typeof body.q13 === "string" ? body.q13 : null,
      q14: typeof body.q14 === "string" ? body.q14 : null,
    };

    const saved = await insertSurveyResponse(payload);

    return NextResponse.json(
      {
        id: saved.id,
        created_at: saved.created_at,
        message: "Survei berhasil disimpan.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to save survey response:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan data survei." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const provided = extractPasscode(request);
  const expected = getExpectedPasscode();

  if (!provided || provided !== expected) {
    return NextResponse.json(
      { error: "Passcode admin tidak valid." },
      { status: 401 }
    );
  }

  try {
    const classParam = request.nextUrl.searchParams.get("class");
    let classFilter: ClassOption | undefined;

    if (classParam && classParam !== "all") {
      if (!isClassOption(classParam)) {
        return NextResponse.json(
          { error: "Filter kelas tidak valid." },
          { status: 400 }
        );
      }
      classFilter = classParam;
    }

    const responses = await listSurveyResponses(classFilter);
    const summary = buildSummary(responses);

    return NextResponse.json(
      {
        responses,
        total: responses.length,
        summary,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to fetch survey responses:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil data survei." },
      { status: 500 }
    );
  }
}
