// 내 정보(닉네임 + 생년월일)는 이 기기에만 저장한다. 서버로는 사주 볼 때만 보낸다.
import { useMemo, useSyncExternalStore } from "react";
import type { Birth } from "@/lib/api";

export type Profile = { nickname: string; birth: Birth };

const KEY = "dalbeomdang.me";
const listeners = new Set<() => void>();

export function saveProfile(p: Profile) {
  localStorage.setItem(KEY, JSON.stringify(p));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

/** ready=false 는 아직 저장소를 못 읽은 상태(서버 렌더/첫 렌더) */
export function useProfile(): { ready: boolean; profile: Profile | null } {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => undefined,
  );
  return useMemo(() => {
    if (raw === undefined) return { ready: false, profile: null };
    try {
      return { ready: true, profile: raw ? (JSON.parse(raw) as Profile) : null };
    } catch {
      return { ready: true, profile: null };
    }
  }, [raw]);
}

/** "1998.05.21 양력 · 오후 2시 30분" */
export function describeBirth(b: Birth): string {
  const date = `${b.year}.${String(b.month).padStart(2, "0")}.${String(b.day).padStart(2, "0")}`;
  const cal = b.lunar ? (b.leapMonth ? "음력(윤달)" : "음력") : "양력";
  if (b.hour == null) return `${date} ${cal} · 시간 모름`;
  const ampm = b.hour < 12 ? "오전" : "오후";
  const h12 = b.hour % 12 === 0 ? 12 : b.hour % 12;
  const min = b.minute ? ` ${b.minute}분` : "";
  return `${date} ${cal} · ${ampm} ${h12}시${min}`;
}
