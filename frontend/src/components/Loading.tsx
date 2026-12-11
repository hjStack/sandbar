"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Brand, Character, Screen, Sparkle } from "@/components/ui";

export const LOADING_MS = 2400;

// 02-1 로딩. 진행 막대는 CSS 애니메이션, 문구는 타이머로 넘긴다.
export function Loading({ title, steps, messages }: { title: ReactNode; steps: string[]; messages: string[] }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStage((s) => Math.min(s + 1, steps.length)), LOADING_MS / (steps.length + 0.5));
    return () => clearInterval(t);
  }, [steps.length]);

  return (
    <Screen className="items-center px-6">
      <header className="flex h-[60px] items-center justify-center"><Brand /></header>

      <div className="relative mt-6 h-[340px] w-[320px]">
        <svg aria-hidden="true" width="320" height="320" viewBox="0 0 320 320" className="absolute left-0 top-2.5">
          <circle cx="160" cy="160" r="128" fill="#FFFFFF" opacity="0.8" />
          <g className="bb-spin">
            <circle cx="160" cy="160" r="148" fill="none" stroke="#D9B45E" strokeWidth="1.2" strokeDasharray="2 8" opacity="0.7" />
            <Sparkle x={160} y={4} s={1.1} />
            <circle cx="300" cy="230" r="5" fill="#E79AA6" />
            <circle cx="30" cy="210" r="4" fill="#7FBFAE" />
            <Sparkle x={60} y={60} s={0.9} fill="#E79AA6" />
          </g>
          <Sparkle className="bb-tw" x={262} y={84} s={0.75} />
          <Sparkle className="bb-tw [animation-delay:.6s]" x={54} y={150} s={0.6} />
          <Sparkle className="bb-tw [animation-delay:1.2s]" x={246} y={270} s={0.6} />
        </svg>
        <div className="bb-bob absolute left-[35px] top-10">
          <Character who="dal" size={250} alt="사주책을 열심히 읽고 있는 달범이" priority />
        </div>
      </div>

      <div className="mt-2 flex flex-col items-center gap-2.5 text-center">
        <h1 className="font-serif text-2xl font-bold leading-[1.4]">{title}</h1>
        <p aria-live="polite" className="min-h-6 text-[15px] font-medium text-pink-text">
          {messages[Math.min(stage, messages.length - 1)]}
        </p>
      </div>

      <div className="mt-5 flex w-full flex-col gap-3.5">
        <div role="progressbar" aria-label="사주 읽기 진행률" className="h-2.5 overflow-hidden rounded-full bg-line">
          <div className="bb-fill h-full rounded-full bg-pink" style={{ ["--bb-duration" as string]: `${LOADING_MS}ms` }} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((label, i) => {
            const ok = i < stage;
            return (
              <div key={label} className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border bg-white text-xs font-medium ${ok ? "border-pink text-ink" : "border-line text-sub"}`}>
                <span className={`flex size-4 items-center justify-center rounded-full ${ok ? "bg-pink" : "bg-line"}`}>
                  <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4"
                    strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
                </span>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1" />
      <p className="flex h-14 items-center text-[13px] text-sub">보통 몇 초면 끝나. 조금만 기다려줘~</p>
    </Screen>
  );
}

/** API 결과를 최소 로딩 시간만큼은 보여 주고 넘긴다 */
export function withMinDelay<T>(p: Promise<T>): Promise<T> {
  return Promise.all([p, new Promise((r) => setTimeout(r, LOADING_MS))]).then(([v]) => v);
}
