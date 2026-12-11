"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  Lock,
  LogOut,
  MessageSquareText,
  RefreshCw,
  Users,
} from "lucide-react";
import { QizaLogo } from "./QizaLogo";
import {
  CLASS_OPTIONS,
  FEEDBACK_QUESTIONS,
  RATING_OPTIONS,
  RATING_QUESTIONS,
  RATING_SCORES,
  type ClassOption,
  type RatingOption,
  type SurveyResponseRecord,
} from "@/lib/survey-config";

const SESSION_KEY = "qiza_admin_passcode";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard() {
  const [passcodeInput, setPasscodeInput] = useState("");
  const [activePasscode, setActivePasscode] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [responses, setResponses] = useState<SurveyResponseRecord[]>([]);
  const [classFilter, setClassFilter] = useState<"all" | ClassOption>("all");

  const fetchResponses = useCallback(async (passcode: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/responses", {
        headers: {
          "x-admin-passcode": passcode,
        },
        cache: "no-store",
      });

      if (res.status === 401) {
        sessionStorage.removeItem(SESSION_KEY);
        setActivePasscode(null);
        setAuthError("Passcode tidak valid. Silakan coba lagi.");
        return false;
      }

      if (!res.ok) {
        setAuthError("Gagal memuat data survei.");
        return false;
      }

      const data = (await res.json()) as {
        responses: SurveyResponseRecord[];
      };
      setResponses(data.responses);
      setActivePasscode(passcode);
      sessionStorage.setItem(SESSION_KEY, passcode);
      return true;
    } catch {
      setAuthError("Terjadi gangguan koneksi saat memuat data.");
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) {
      void fetchResponses(saved);
    }
  }, [fetchResponses]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!passcodeInput.trim()) {
      setAuthError("Masukkan passcode admin terlebih dahulu.");
      return;
    }
    await fetchResponses(passcodeInput.trim());
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    setActivePasscode(null);
    setPasscodeInput("");
    setResponses([]);
  }

  const classCounts = useMemo(() => {
    const counts: Record<ClassOption, number> = {
      "Arafah (PG)": 0,
      "Minna (TK-A)": 0,
      "Ka'bah (TK-B)": 0,
    };
    for (const item of responses) {
      if (item.kelas_ananda in counts) {
        counts[item.kelas_ananda] += 1;
      }
    }
    return counts;
  }, [responses]);

  const filteredResponses = useMemo(() => {
    if (classFilter === "all") return responses;
    return responses.filter((item) => item.kelas_ananda === classFilter);
  }, [responses, classFilter]);

  const questionStats = useMemo(() => {
    const total = filteredResponses.length;
    return RATING_QUESTIONS.map((q) => {
      const distribution: Record<RatingOption, number> = {
        "Sangat Puas": 0,
        Puas: 0,
        "Cukup Puas": 0,
        "Kurang Puas": 0,
        "Tidak Puas": 0,
      };
      let scoreSum = 0;

      for (const row of filteredResponses) {
        const answer = row[q.id];
        if (answer in distribution) {
          distribution[answer] += 1;
          scoreSum += RATING_SCORES[answer];
        }
      }

      const average = total > 0 ? scoreSum / total : 0;

      return {
        ...q,
        average,
        total,
        distribution,
      };
    });
  }, [filteredResponses]);

  const overallAverage = useMemo(() => {
    if (filteredResponses.length === 0) return 0;
    const sum = questionStats.reduce((acc, q) => acc + q.average, 0);
    return sum / questionStats.length;
  }, [filteredResponses.length, questionStats]);

  function handleExportCsv() {
    const headers = [
      "ID",
      "Waktu Kirim",
      "Nama Ananda",
      "Kelas Ananda",
      ...RATING_QUESTIONS.map((q) => `${q.number}. ${q.text}`),
      ...FEEDBACK_QUESTIONS.map((q) => `${q.number}. ${q.text}`),
    ];

    const rows = filteredResponses.map((r) => [
      r.id,
      r.created_at,
      r.nama_ananda,
      r.kelas_ananda,
      r.q3,
      r.q4,
      r.q5,
      r.q6,
      r.q7,
      r.q8,
      r.q9,
      r.q10,
      r.q11,
      r.q12 ?? "",
      r.q13 ?? "",
      r.q14 ?? "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute("download", `qiza-survei-orang-tua-${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (!activePasscode) {
    return (
      <main className="min-h-screen bg-[#F7F5F0] px-4 py-10 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="h-2 bg-[#F18F52]" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-3">
              <div className="flex justify-center">
                <QizaLogo className="h-16" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#3B5E3E]">
                  Dashboard Admin Survei
                </h1>
                <p className="text-sm text-stone-600 mt-1">
                  Qiza Education — Cerdas, Ceria &amp; Berakhlak
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="block text-[15px] font-semibold text-[#3B5E3E] mb-1.5"
                >
                  Passcode Admin
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Masukkan passcode admin"
                    className="w-full min-h-[48px] pl-10 pr-4 py-2.5 text-base bg-white border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F18F52]/40 focus:border-[#F18F52]"
                  />
                </div>
              </div>

              {authError && (
                <p className="text-sm font-medium text-[#9C2B18]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-[#F18F52] hover:bg-[#df7e42] disabled:opacity-70 text-white text-base font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {isLoading ? "Memverifikasi..." : "Masuk Dashboard"}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-stone-100">
              <Link
                href="/"
                className="text-sm font-medium text-[#3B5E3E] hover:underline"
              >
                Kembali ke Halaman Survei
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-16">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <QizaLogo className="h-11" />
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#3B5E3E] leading-tight">
                Dashboard Hasil Survei
              </h1>
              <p className="text-xs sm:text-sm text-stone-500">
                Qiza Education — Cerdas, Ceria &amp; Berakhlak
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchResponses(activePasscode)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredResponses.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg bg-[#F18F52] hover:bg-[#df7e42] disabled:opacity-50 text-white cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-stone-300 bg-white text-stone-700 hover:bg-stone-50 cursor-pointer"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* Ringkasan Responden */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm">
            <div className="flex items-center justify-between text-stone-500 text-sm mb-1">
              <span>Total Responden</span>
              <Users className="w-4 h-4 text-[#F18F52]" />
            </div>
            <p className="text-2xl font-bold text-[#3B5E3E]">
              {responses.length}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Rata-rata skor: {overallAverage.toFixed(2)} / 5.00
            </p>
          </div>

          {CLASS_OPTIONS.map((cls) => (
            <div
              key={cls}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm"
            >
              <p className="text-sm text-stone-500 mb-1 truncate">{cls}</p>
              <p className="text-2xl font-bold text-[#1F2922]">
                {classCounts[cls]}
              </p>
              <p className="text-xs text-stone-500 mt-1">
                {responses.length > 0
                  ? `${Math.round((classCounts[cls] / responses.length) * 100)}% dari total`
                  : "0% dari total"}
              </p>
            </div>
          ))}
        </section>

        {/* Filter Kelas */}
        <section className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#3B5E3E]">
            Filter Berdasarkan Kelas:
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setClassFilter("all")}
              className={`px-3.5 py-2 rounded-xl text-sm border transition-colors cursor-pointer ${
                classFilter === "all"
                  ? "bg-[#3B5E3E]/10 border-[#3B5E3E] text-[#264028] font-semibold"
                  : "bg-white border-stone-300 text-stone-700 hover:border-[#3B5E3E]/50"
              }`}
            >
              Semua Kelas ({responses.length})
            </button>
            {CLASS_OPTIONS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setClassFilter(cls)}
                className={`px-3.5 py-2 rounded-xl text-sm border transition-colors cursor-pointer ${
                  classFilter === cls
                    ? "bg-[#3B5E3E]/10 border-[#3B5E3E] text-[#264028] font-semibold"
                    : "bg-white border-stone-300 text-stone-700 hover:border-[#3B5E3E]/50"
                }`}
              >
                {cls} ({classCounts[cls]})
              </button>
            ))}
          </div>
        </section>

        {/* Rata-rata Skor & Distribusi Penilaian */}
        <section className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-5">
          <div className="border-b border-stone-100 pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#3B5E3E]">
                Rata-rata Skor &amp; Distribusi Penilaian
              </h2>
              <p className="text-sm text-stone-600">
                Skala 1–5 (Sangat Puas = 5 hingga Tidak Puas = 1). Menampilkan{" "}
                {filteredResponses.length} responden.
              </p>
            </div>
          </div>

          {filteredResponses.length === 0 ? (
            <p className="text-[15px] text-stone-500 py-6 text-center">
              Belum ada data survei untuk filter kelas yang dipilih.
            </p>
          ) : (
            <div className="space-y-4">
              {questionStats.map((stat) => (
                <div
                  key={stat.id}
                  className="rounded-xl border border-stone-200/90 bg-[#FAF8F4]/60 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-[15px] font-medium text-[#1F2922] max-w-2xl">
                      <span className="font-bold text-[#3B5E3E]">
                        {stat.number}.{" "}
                      </span>
                      {stat.text}
                    </p>
                    <div className="inline-flex items-baseline gap-1 px-3 py-1 rounded-lg bg-[#3B5E3E]/10 text-[#264028]">
                      <span className="text-base font-bold">
                        {stat.average.toFixed(2)}
                      </span>
                      <span className="text-xs text-stone-600">/ 5.00</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {RATING_OPTIONS.map((opt) => {
                      const count = stat.distribution[opt];
                      const pct =
                        stat.total > 0
                          ? Math.round((count / stat.total) * 100)
                          : 0;
                      return (
                        <div
                          key={opt}
                          className="bg-white rounded-lg border border-stone-200 px-3 py-2 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-stone-700 truncate">
                              {opt}
                            </span>
                            <span className="font-bold text-[#3B5E3E]">
                              {count}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#F18F52] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="text-[11px] text-stone-500 text-right">
                            {pct}%
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Daftar Kritik, Saran, dan Masukan */}
        <section className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-4">
          <div className="border-b border-stone-100 pb-3 flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-[#F18F52]" />
            <div>
              <h2 className="text-lg font-bold text-[#3B5E3E]">
                Kritik, Saran, dan Masukan (Nomor 12–14)
              </h2>
              <p className="text-sm text-stone-600">
                Daftar masukan tertulis dari Abba dan Umma.
              </p>
            </div>
          </div>

          {filteredResponses.length === 0 ? (
            <p className="text-[15px] text-stone-500 py-6 text-center">
              Belum ada masukan untuk ditampilkan.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredResponses.map((item) => {
                const hasAnyFeedback = Boolean(
                  item.q12 || item.q13 || item.q14
                );
                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-stone-200/90 bg-[#FAF8F4]/60 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/70 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#1F2922]">
                          {item.nama_ananda}
                        </span>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#3B5E3E]/10 text-[#264028]">
                          {item.kelas_ananda}
                        </span>
                      </div>
                      <span className="text-xs text-stone-500">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>

                    {!hasAnyFeedback ? (
                      <p className="text-sm italic text-stone-500">
                        Tidak ada catatan tambahan pada Bagian C.
                      </p>
                    ) : (
                      <div className="space-y-2 text-[14.5px]">
                        {item.q12 && (
                          <div>
                            <p className="font-semibold text-[#3B5E3E] text-xs uppercase tracking-wide">
                              12. Hal yang paling disukai
                            </p>
                            <p className="text-stone-700 whitespace-pre-wrap">
                              {item.q12}
                            </p>
                          </div>
                        )}
                        {item.q13 && (
                          <div>
                            <p className="font-semibold text-[#3B5E3E] text-xs uppercase tracking-wide">
                              13. Hal yang perlu diperbaiki/ditingkatkan
                            </p>
                            <p className="text-stone-700 whitespace-pre-wrap">
                              {item.q13}
                            </p>
                          </div>
                        )}
                        {item.q14 && (
                          <div>
                            <p className="font-semibold text-[#3B5E3E] text-xs uppercase tracking-wide">
                              14. Kritik, saran, masukan, atau harapan
                            </p>
                            <p className="text-stone-700 whitespace-pre-wrap">
                              {item.q14}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
