"use client";

import { useState } from "react";

interface QizaLogoProps {
  className?: string;
}

export function QizaLogo({ className = "max-h-14" }: QizaLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className="inline-flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#F18F52]/60 bg-[#FAF8F4] px-5 py-3 text-center"
        role="img"
        aria-label="Logo Qiza Education"
      >
        <span className="text-lg font-bold tracking-wide text-[#3B5E3E]">
          QIZA EDUCATION
        </span>
        <span className="text-xs text-stone-500 mt-0.5">
          Letakkan logo di ./public/qiza-logo.png
        </span>
      </div>
    );
  }

  return (
    <img
      src="/qiza-logo.png"
      alt="Logo Qiza Education"
      className={`${className} w-auto max-w-full object-contain`}
      onError={() => setHasError(true)}
    />
  );
}
