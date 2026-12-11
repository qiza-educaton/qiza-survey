export const CLASS_OPTIONS = [
  "Arafah (PG)",
  "Minna (TK-A)",
  "Ka'bah (TK-B)",
] as const;

export type ClassOption = (typeof CLASS_OPTIONS)[number];

export const RATING_OPTIONS = [
  "Sangat Puas",
  "Puas",
  "Cukup Puas",
  "Kurang Puas",
  "Tidak Puas",
] as const;

export type RatingOption = (typeof RATING_OPTIONS)[number];

export const RATING_SCORES: Record<RatingOption, number> = {
  "Sangat Puas": 5,
  Puas: 4,
  "Cukup Puas": 3,
  "Kurang Puas": 2,
  "Tidak Puas": 1,
};

export interface RatingQuestion {
  id:
    | "q3"
    | "q4"
    | "q5"
    | "q6"
    | "q7"
    | "q8"
    | "q9"
    | "q10"
    | "q11";
  number: number;
  text: string;
  shortLabel: string;
}

export const RATING_QUESTIONS: RatingQuestion[] = [
  {
    id: "q3",
    number: 3,
    text: "Bagaimana penilaian Abba dan Umma terhadap kegiatan belajar mengajar di Qiza Education?",
    shortLabel: "Kegiatan belajar mengajar",
  },
  {
    id: "q4",
    number: 4,
    text: "Bagaimana penilaian Abba dan Umma terhadap cara guru mendampingi dan membimbing ananda?",
    shortLabel: "Pendampingan & bimbingan guru",
  },
  {
    id: "q5",
    number: 5,
    text: "Bagaimana penilaian Abba dan Umma terhadap program-program kegiatan di Qiza Education?",
    shortLabel: "Program-program kegiatan",
  },
  {
    id: "q6",
    number: 6,
    text: "Apakah program pembelajaran yang diberikan sudah membantu perkembangan ananda?",
    shortLabel: "Dampak program pembelajaran",
  },
  {
    id: "q7",
    number: 7,
    text: "Bagaimana perkembangan ananda selama bersekolah di Qiza Education?",
    shortLabel: "Perkembangan ananda",
  },
  {
    id: "q8",
    number: 8,
    text: "Bagaimana komunikasi dan penyampaian informasi dari pihak sekolah kepada Abba dan Umma?",
    shortLabel: "Komunikasi & penyampaian informasi",
  },
  {
    id: "q9",
    number: 9,
    text: "Bagaimana pelayanan dan keramahan guru serta pihak sekolah?",
    shortLabel: "Pelayanan & keramahan",
  },
  {
    id: "q10",
    number: 10,
    text: "Bagaimana kondisi fasilitas dan lingkungan belajar di Qiza Education?",
    shortLabel: "Fasilitas & lingkungan belajar",
  },
  {
    id: "q11",
    number: 11,
    text: "Secara keseluruhan, seberapa puas Abba dan Umma terhadap Qiza Education?",
    shortLabel: "Kepuasan keseluruhan",
  },
];

export interface FeedbackQuestion {
  id: "q12" | "q13" | "q14";
  number: number;
  text: string;
  placeholder: string;
}

export const FEEDBACK_QUESTIONS: FeedbackQuestion[] = [
  {
    id: "q12",
    number: 12,
    text: "Apa hal yang paling Abba dan Umma sukai dari Qiza Education?",
    placeholder: "Tuliskan hal yang paling berkesan atau disukai...",
  },
  {
    id: "q13",
    number: 13,
    text: "Apakah ada hal yang perlu diperbaiki atau ditingkatkan oleh Qiza Education?",
    placeholder: "Tuliskan hal yang menurut Abba dan Umma perlu ditingkatkan...",
  },
  {
    id: "q14",
    number: 14,
    text: "Silakan sampaikan kritik, saran, masukan, atau harapan Abba dan Umma untuk Qiza Education ke depannya.",
    placeholder: "Tuliskan kritik, saran, masukan, atau harapan...",
  },
];

export interface SurveyPayload {
  nama_ananda: string;
  kelas_ananda: ClassOption;
  q3: RatingOption;
  q4: RatingOption;
  q5: RatingOption;
  q6: RatingOption;
  q7: RatingOption;
  q8: RatingOption;
  q9: RatingOption;
  q10: RatingOption;
  q11: RatingOption;
  q12?: string | null;
  q13?: string | null;
  q14?: string | null;
}

export interface SurveyResponseRecord {
  id: number;
  nama_ananda: string;
  kelas_ananda: ClassOption;
  q3: RatingOption;
  q4: RatingOption;
  q5: RatingOption;
  q6: RatingOption;
  q7: RatingOption;
  q8: RatingOption;
  q9: RatingOption;
  q10: RatingOption;
  q11: RatingOption;
  q12: string | null;
  q13: string | null;
  q14: string | null;
  created_at: string;
}
