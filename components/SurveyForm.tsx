"use client";

import { useMemo, useRef, useState } from "react";
import { AlertCircle, Check, CheckCircle2, Loader2 } from "lucide-react";
import { QizaLogo } from "./QizaLogo";
import {
  CLASS_OPTIONS,
  FEEDBACK_QUESTIONS,
  RATING_OPTIONS,
  RATING_QUESTIONS,
  type ClassOption,
  type RatingOption,
} from "@/lib/survey-config";

type RatingKey = (typeof RATING_QUESTIONS)[number]["id"];
type FeedbackKey = (typeof FEEDBACK_QUESTIONS)[number]["id"];
type RequiredFieldKey = "studentName" | "studentClass" | RatingKey;

const REQUIRED_FIELD_ORDER: RequiredFieldKey[] = [
  "studentName",
  "studentClass",
  "q3",
  "q4",
  "q5",
  "q6",
  "q7",
  "q8",
  "q9",
  "q10",
  "q11",
];

export function SurveyForm() {
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState<ClassOption | "">("");
  const [ratings, setRatings] = useState<Partial<Record<RatingKey, RatingOption>>>(
    {}
  );
  const [feedback, setFeedback] = useState<Record<FeedbackKey, string>>({
    q12: "",
    q13: "",
    q14: "",
  });

  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [missingFields, setMissingFields] = useState<Set<RequiredFieldKey>>(
    () => new Set()
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const fieldRefs = useRef<Partial<Record<RequiredFieldKey, HTMLDivElement | null>>>(
    {}
  );

  const filledRequiredCount = useMemo(() => {
    let count = 0;
    if (studentName.trim().length > 0) count += 1;
    if (studentClass !== "") count += 1;
    for (const q of RATING_QUESTIONS) {
      if (ratings[q.id]) count += 1;
    }
    return count;
  }, [studentName, studentClass, ratings]);

  const progressPercent = Math.round((filledRequiredCount / 11) * 100);

  function clearFieldError(field: RequiredFieldKey) {
    setMissingFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  }

  function handleRatingSelect(questionId: RatingKey, option: RatingOption) {
    setRatings((prev) => ({ ...prev, [questionId]: option }));
    clearFieldError(questionId);
  }

  function validateForm(): RequiredFieldKey[] {
    const missing: RequiredFieldKey[] = [];
    if (studentName.trim().length === 0) missing.push("studentName");
    if (!studentClass) missing.push("studentClass");
    for (const q of RATING_QUESTIONS) {
      if (!ratings[q.id]) missing.push(q.id);
    }
    return missing;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    setSubmitError(null);

    const missing = validateForm();
    if (missing.length > 0) {
      setMissingFields(new Set(missing));
      const firstMissing = REQUIRED_FIELD_ORDER.find((key) =>
        missing.includes(key)
      );
      if (firstMissing) {
        fieldRefs.current[firstMissing]?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_ananda: studentName.trim(),
          kelas_ananda: studentClass,
          ...ratings,
          ...feedback,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        missingFields?: RequiredFieldKey[];
      };

      if (!response.ok) {
        if (data.missingFields?.length) {
          setMissingFields(new Set(data.missingFields));
          const firstMissing = data.missingFields[0];
          fieldRefs.current[firstMissing]?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        setSubmitError(
          data.error || "Gagal mengirim survei. Silakan periksa kembali isian Anda."
        );
        return;
      }

      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "Koneksi terganggu. Mohon periksa jaringan internet Anda dan coba lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <main className="min-h-screen bg-[#F7F5F0] px-4 py-8 flex items-center justify-center">
        <div className="w-full max-w-lg mx-auto">
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="h-2 bg-[#F18F52]" />
            <div className="p-6 sm:p-8 text-center space-y-5">
              <div className="flex justify-center">
                <QizaLogo className="max-h-14 h-14" />
              </div>

              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#3B5E3E]/10 text-[#3B5E3E]">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-3">
                <h1 className="text-xl font-bold text-[#3B5E3E]">
                  Terima Kasih, Abba &amp; Umma
                </h1>
                <p className="text-[15.5px] leading-relaxed text-stone-700">
                  Jazakumullahu khayran atas waktu dan kepercayaan Abba dan
                  Umma. Masukan yang diberikan sangat berarti bagi kami untuk
                  terus memperbaiki dan meningkatkan kualitas pendidikan di Qiza
                  Education.
                </p>
              </div>

              <div className="pt-3 border-t border-stone-100">
                <p className="text-[15px] font-semibold text-[#3B5E3E]">
                  Qiza Education — Cerdas, Ceria &amp; Berakhlak.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const showStudentNameError =
    hasAttemptedSubmit && missingFields.has("studentName");
  const showStudentClassError =
    hasAttemptedSubmit && missingFields.has("studentClass");

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <div className="max-w-lg mx-auto px-4 pt-5 pb-28 space-y-4">
        {/* Header Atas & Logo */}
        <header className="bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-[#F18F52] via-[#F0B536] to-[#F18F52]" />
          <div className="p-5 text-center space-y-3">
            <div className="flex justify-center">
              <QizaLogo className="max-h-14 h-14" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#3B5E3E]">
                QIZA EDUCATION
              </p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1F2922] leading-snug">
                Survei Kepuasan Orang Tua Murid
              </h1>
              <div className="inline-flex items-center gap-2 pt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F0B536]" />
                <p className="text-[15px] font-medium text-[#3B5E3E]">
                  Cerdas, Ceria &amp; Berakhlak
                </p>
                <span className="h-1.5 w-1.5 rounded-full bg-[#F0B536]" />
              </div>
            </div>
          </div>
        </header>

        {/* Kartu Pembuka */}
        <section className="bg-white rounded-xl border border-stone-200 border-l-4 border-l-[#F0B536] p-5 shadow-xs space-y-2">
          <p className="text-base font-bold text-[#3B5E3E]">
            Bismillāhirrahmānirrahīm.
          </p>
          <p className="text-[15.5px] text-stone-700 leading-relaxed">
            Mohon kesediaan Abba dan Umma untuk mengisi survei singkat ini
            sebagai bahan evaluasi dan perbaikan kualitas pembelajaran serta
            pelayanan Qiza Education.
          </p>
        </section>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Bagian A — Identitas */}
          <section className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4">
            <div className="border-b border-stone-100 pb-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#F18F52] mb-1">
                Bagian A
              </span>
              <h2 className="text-lg font-bold text-[#3B5E3E]">Identitas</h2>
            </div>

            {/* 1. Nama ananda */}
            <div
              ref={(el) => {
                fieldRefs.current.studentName = el;
              }}
              className={`rounded-xl p-3.5 transition-colors ${
                showStudentNameError
                  ? "border-2 border-[#9C2B18] bg-[#9C2B18]/[0.03]"
                  : "border border-stone-200 bg-[#FAF8F4]/70"
              }`}
            >
              <label
                htmlFor="student-name"
                className="block text-[15.5px] font-semibold text-[#3B5E3E] mb-2"
              >
                1. Nama ananda <span className="text-[#9C2B18]">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (e.target.value.trim().length > 0) {
                    clearFieldError("studentName");
                  }
                }}
                placeholder="Masukkan nama lengkap ananda"
                autoComplete="name"
                className="w-full min-h-[48px] px-3.5 py-2.5 text-base bg-white border border-stone-300 rounded-lg text-[#1F2922] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#F18F52]/40 focus:border-[#F18F52]"
              />
              {showStudentNameError && (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[#9C2B18]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Nama ananda wajib diisi.</span>
                </p>
              )}
            </div>

            {/* 2. Kelas ananda */}
            <div
              ref={(el) => {
                fieldRefs.current.studentClass = el;
              }}
              className={`rounded-xl p-3.5 transition-colors ${
                showStudentClassError
                  ? "border-2 border-[#9C2B18] bg-[#9C2B18]/[0.03]"
                  : "border border-stone-200 bg-[#FAF8F4]/70"
              }`}
            >
              <p className="text-[15.5px] font-semibold text-[#3B5E3E] mb-2.5">
                2. Kelas ananda <span className="text-[#9C2B18]">*</span>
              </p>
              <div
                className="grid grid-cols-1 gap-2.5"
                role="radiogroup"
                aria-label="Kelas ananda"
              >
                {CLASS_OPTIONS.map((option) => {
                  const selected = studentClass === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setStudentClass(option);
                        clearFieldError("studentClass");
                      }}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-lg border text-left text-[15.5px] transition-all flex items-center justify-between cursor-pointer ${
                        selected
                          ? "bg-[#3B5E3E]/10 border-[#3B5E3E] text-[#264028] font-semibold"
                          : "bg-white border-stone-300 text-stone-700 hover:border-[#3B5E3E]/50"
                      }`}
                    >
                      <span>{option}</span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? "border-[#3B5E3E] bg-[#3B5E3E] text-white"
                            : "border-stone-300 bg-white"
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {showStudentClassError && (
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-[#9C2B18]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Silakan pilih kelas ananda.</span>
                </p>
              )}
            </div>
          </section>

          {/* Bagian B — Penilaian */}
          <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-1">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#F18F52]">
              Bagian B
            </span>
            <h2 className="text-lg font-bold text-[#3B5E3E]">Penilaian</h2>
            <p className="text-[15px] text-stone-600">
              Semua pertanyaan di bagian ini wajib diisi. Pilih satu penilaian
              untuk setiap pertanyaan.
            </p>
          </div>

          {RATING_QUESTIONS.map((q) => {
            const isMissing = hasAttemptedSubmit && missingFields.has(q.id);
            const selectedValue = ratings[q.id];

            return (
              <div
                key={q.id}
                ref={(el) => {
                  fieldRefs.current[q.id] = el;
                }}
                className={`bg-white rounded-xl p-5 shadow-xs transition-colors ${
                  isMissing
                    ? "border-2 border-[#9C2B18]"
                    : "border border-stone-200"
                }`}
              >
                <p className="text-[15.5px] font-medium text-[#1F2922] leading-snug mb-3.5">
                  <span className="font-bold text-[#3B5E3E]">{q.number}. </span>
                  {q.text} <span className="text-[#9C2B18]">*</span>
                </p>

                <div
                  className="grid grid-cols-2 gap-2.5"
                  role="radiogroup"
                  aria-label={`Pertanyaan ${q.number}`}
                >
                  {RATING_OPTIONS.map((option, index) => {
                    const isSelected = selectedValue === option;
                    const isLastFullWidth = index === 4;

                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleRatingSelect(q.id, option)}
                        className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-[15px] leading-tight transition-all text-center flex items-center justify-center cursor-pointer ${
                          isLastFullWidth ? "col-span-2" : ""
                        } ${
                          isSelected
                            ? "bg-[#3B5E3E]/10 border-[#3B5E3E] text-[#264028] font-semibold"
                            : "bg-white border-stone-300 text-stone-700 hover:border-[#3B5E3E]/50"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {isMissing && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-sm font-medium text-[#9C2B18]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Pertanyaan ini wajib dipilih.</span>
                  </p>
                )}
              </div>
            );
          })}

          {/* Bagian C — Kritik, Saran, dan Masukan */}
          <section className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4">
            <div className="border-b border-stone-100 pb-3 space-y-1">
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#F18F52]">
                Bagian C
              </span>
              <h2 className="text-lg font-bold text-[#3B5E3E]">
                Kritik, Saran, dan Masukan
              </h2>
              <p className="text-[15px] text-stone-600">
                Bagian ini bersifat opsional. Abba dan Umma bebas mengisi sesuai
                masukan yang ingin disampaikan.
              </p>
            </div>

            <div className="space-y-4">
              {FEEDBACK_QUESTIONS.map((q) => (
                <div
                  key={q.id}
                  className="rounded-xl p-3.5 border border-stone-200 bg-[#FAF8F4]/70 space-y-2.5"
                >
                  <label
                    htmlFor={q.id}
                    className="block text-[15.5px] font-medium text-[#1F2922] leading-snug"
                  >
                    <span className="font-bold text-[#3B5E3E]">
                      {q.number}.{" "}
                    </span>
                    {q.text}
                  </label>
                  <textarea
                    id={q.id}
                    rows={3}
                    required={false}
                    value={feedback[q.id]}
                    onChange={(e) =>
                      setFeedback((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder={q.placeholder}
                    className="w-full rounded-lg border border-stone-300 bg-white p-3 text-base text-[#1F2922] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#F18F52]/40 focus:border-[#F18F52] resize-y"
                  />
                </div>
              ))}
            </div>
          </section>

          {hasAttemptedSubmit && submitError && (
            <div
              role="alert"
              className="rounded-xl border border-[#9C2B18] bg-[#9C2B18]/10 px-4 py-3 text-[15px] font-medium text-[#9C2B18] flex items-center gap-2"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Tombol Kirim Survei */}
          <div className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#F18F52] hover:bg-[#df7e42] disabled:opacity-70 text-white text-base font-semibold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Mengirim Survei...</span>
                </>
              ) : (
                <span>Kirim Survei</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Sticky Bottom Progress Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-stone-200 z-30">
        <div className="max-w-lg mx-auto px-4 py-3 space-y-1.5">
          <div className="flex items-center justify-between text-[15px]">
            <span className="font-semibold text-[#3B5E3E]">
              {filledRequiredCount} dari 11 wajib terisi
            </span>
            <span className="text-sm font-medium text-stone-500">
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#F18F52] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
