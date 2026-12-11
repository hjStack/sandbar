"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Chevron } from "@/components/ui";

/** 랜딩 크리스마스 배너. 시즌이 끝나면(백엔드 season.open=false) 안 보인다 */
export function XmasBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let alive = true;
    api.xmasSeason().then((s) => alive && setOpen(s.open), () => {});
    return () => { alive = false; };
  }, []);
  if (!open) return null;

  return (
    <Link href="/xmas" className="relative mb-3 flex items-center gap-2.5 rounded-2xl bg-[#2F6B4F] px-3.5 py-2.5 text-cream">
      <TreeIcon size={26} />
      <span className="flex flex-1 flex-col gap-px">
        <span className="text-sm font-bold">크리스마스 연애운 열렸어!</span>
        <span className="text-xs text-[#CFE3D6]">12.25까지 · 올해는 전부 무료</span>
      </span>
      <Chevron className="text-gold-soft" />
    </Link>
  );
}

export function TreeIcon({ size = 36, fill = "#CFE3D6" }: { size?: number; fill?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 36 36" className="shrink-0">
      <path d="M18 4 L28 18 H23 L30 28 H6 L13 18 H8 Z" fill={fill} />
      <rect x="16" y="28" width="4" height="5" fill="#E8CF8A" />
      <circle cx="18" cy="4" r="2.5" fill="#F2D88E" />
    </svg>
  );
}
