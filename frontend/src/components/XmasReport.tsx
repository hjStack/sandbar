"use client";

import Link from "next/link";
import { useState } from "react";
import type { XmasResult } from "@/lib/api";
import { pick, tagValue, xmasCopy } from "@/lib/copy";
import type { Profile } from "@/lib/profile";
import { shareOrCopy } from "@/lib/share";
import { BackLink, Character, btn } from "@/components/ui";
import { TreeIcon } from "@/components/XmasBanner";

const GREEN = "#2F6B4F", RED = "#B8463A";
const h2 = "font-serif text-xl font-bold";

// 03-5 크리스마스 연애운 (올해는 심층까지 전부 무료)
export function XmasReport({ profile, result }: { profile: Profile; result: XmasResult }) {
  const [couple, setCouple] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const vibe = tagValue(result.tags, "xmas.vibe");
  const luckyKey = tagValue(result.tags, "xmas.lucky");
  const best = tagValue(result.tags, "xmas.best") === "xmas" ? "xmas" : "eve";
  const caution = tagValue(result.tags, "xmas.caution") === "clash" ? "clash" : "normal";
  const lucky = pick(xmasCopy.lucky, luckyKey);
  const letter = pick(xmasCopy.letter, tagValue(result.tags, "xmas.letter"));

  const rows = couple
    ? [
        { k: "데이트", v: xmasCopy.couple.date[best] },
        { k: "선물", v: pick(xmasCopy.couple.gift, luckyKey) },
        { k: "조심", v: xmasCopy.couple.caution[caution] },
      ]
    : [
        { k: "시그널", v: xmasCopy.solo.signal[best] },
        { k: "이렇게", v: pick(xmasCopy.solo.how, vibe) },
        { k: "조심", v: xmasCopy.solo.caution[caution] },
      ];

  const tab = (on: boolean) =>
    `h-11 rounded-xl text-[15px] transition ${on ? "bg-[#2F6B4F] font-bold text-cream" : "font-medium text-sub"}`;

  async function share() {
    const url = `${window.location.origin}/xmas`;
    const r = await shareOrCopy(url, "달범이가 크리스마스 연애운 봐준대! 너도 봐 봐 🎄");
    if (r === "copied") setNotice("링크 복사했어! 친구한테 보내 줘");
  }

  return (
    <div className="flex flex-col gap-[30px]">
      <div className="flex h-14 items-center"><BackLink href="/" /></div>

      <section className="relative -mt-[18px] flex flex-col overflow-hidden rounded-[28px] px-5 pt-[22px] text-cream" style={{ background: GREEN }}>
        <svg aria-hidden="true" width="350" height="300" viewBox="0 0 350 300" className="pointer-events-none absolute left-0 top-0">
          <g fill="#FFFFFF">
            <circle cx="30" cy="40" r="2.5" opacity=".8" /><circle cx="80" cy="110" r="1.8" opacity=".6" /><circle cx="150" cy="30" r="2" opacity=".7" />
            <circle cx="300" cy="50" r="2.6" opacity=".8" /><circle cx="250" cy="130" r="1.6" opacity=".6" /><circle cx="330" cy="170" r="2" opacity=".7" />
            <circle cx="20" cy="190" r="2" opacity=".6" /><circle cx="110" cy="230" r="1.5" opacity=".5" />
          </g>
          <path d="M318 92 l3.5 8.5 8.5 3.5 -8.5 3.5 -3.5 8.5 -3.5 -8.5 -8.5 -3.5 8.5 -3.5 z" fill="#F2D88E" />
        </svg>
        <div className="relative flex flex-col gap-2">
          <div className="flex gap-1.5 self-start">
            <span className="rounded-full px-2.5 py-1 text-xs font-bold text-white" style={{ background: RED }}>12.25 크리스마스까지</span>
            <span className="rounded-full bg-[#E3F0E8] px-2.5 py-1 text-xs font-bold" style={{ color: GREEN }}>올해는 전부 무료</span>
          </div>
          <h1 className="font-serif text-[26px] font-bold leading-[1.35]">{profile.nickname}의<br />크리스마스 연애운</h1>
          <p className="text-[13px] text-[#CFE3D6]">{result.year}.12.24 이브 ~ 12.25 크리스마스</p>
        </div>
        <div className="relative mt-1.5 flex items-end justify-between">
          <div className="flex flex-col gap-0.5 pb-[22px]">
            <div className="text-xs text-[#CFE3D6]">올해 설렘 지수</div>
            <div className="font-serif text-[44px] font-bold leading-none text-gold-soft">
              {result.score}<span className="text-lg text-cream">점</span>
            </div>
          </div>
          <Character who="dal" size={170} alt="크리스마스 사주책을 읽어주는 달범이" className="-mr-2.5" />
        </div>
      </section>

      {vibe && (
        <section className="flex flex-col gap-2 rounded-3xl bg-white p-5">
          <div className="text-[13px] font-bold text-pink-text">달범이가 먼저 말해줄게</div>
          <p className="font-serif text-[19px] font-bold leading-normal">{pick(xmasCopy.vibe, vibe)}</p>
        </section>
      )}

      {lucky && (
        <section className="flex flex-col gap-3.5">
          <h2 className={h2}>크리스마스 행운템</h2>
          <div className="grid grid-cols-3 gap-2">
            <Lucky label="행운 컬러" value={lucky.color} icon={<span className="size-9 rounded-full" style={{ background: lucky.hex }} />} />
            <Lucky label="행운 장소" value={lucky.place} icon={<TreeIcon fill={GREEN} />} />
            <Lucky label="행운 아이템" value={lucky.item} icon={<GiftIcon />} />
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1">
          <button type="button" aria-pressed={!couple} onClick={() => setCouple(false)} className={tab(!couple)}>솔로야</button>
          <button type="button" aria-pressed={couple} onClick={() => setCouple(true)} className={tab(couple)}>연애 중이야</button>
        </div>
        <div className="flex flex-col gap-3.5 rounded-3xl bg-white p-5">
          <h2 className="font-serif text-[19px] font-bold">{couple ? "둘이 보내는 크리스마스" : "솔로 탈출 시그널"}</h2>
          {rows.map((r) => r.v && (
            <div key={r.k} className="flex items-start gap-3">
              <div className="w-[52px] shrink-0 pt-px text-[13px] font-bold" style={{ color: GREEN }}>{r.k}</div>
              <div className="text-sm leading-relaxed text-ink-body">{r.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className={h2}>연말 설렘 달력</h2>
          <div className="text-xs text-sub">12.14 ~ 12.25</div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-3xl bg-white px-3.5 pb-4 pt-5">
          <div className="grid h-[104px] grid-cols-12 items-end gap-1" role="img"
            aria-label={`12월 14일부터 25일까지 설렘 단계: ${result.days.map((d) => `${d.day}일 ${d.level}`).join(", ")}`}>
            {result.days.map((d) => {
              const eve = d.day === 24, hot = d.level >= 5 || d.day === result.peakDay;
              const color = eve ? RED : hot ? GREEN : "#E3D8EC";
              return (
                <div key={d.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <div className="w-full rounded-[5px]" style={{ height: d.level * 13, background: color }} />
                  <div className="text-[11px]" style={{ color: eve ? RED : hot ? GREEN : "#625B7C", fontWeight: hot || eve ? 700 : 400 }}>{d.day}</div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-col gap-2 border-t border-lav-soft pt-3 text-sm leading-relaxed text-ink-body">
            <p><b style={{ color: best === "eve" ? RED : GREEN }}>{best === "eve" ? "24일 이브" : "25일 크리스마스"}</b> {xmasCopy.calendar[best]}</p>
            <p><b style={{ color: GREEN }}>{result.peakDay}일</b> {xmasCopy.calendar.peak}</p>
          </div>
        </div>
      </section>

      {letter && (
        <div className="flex items-end gap-2">
          <Character who="dal" size={84} alt="달범이" className="shrink-0" />
          <div className="mb-3 flex flex-1 flex-col gap-1 rounded-[20px_20px_20px_4px] border border-pink-bg bg-white px-4 py-3.5">
            <div className="text-[13px] font-bold text-pink-text">달범이의 크리스마스 편지</div>
            <p className="text-sm leading-relaxed text-ink-body">{letter}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <button type="button" onClick={share} className={btn.primary} style={{ background: GREEN }}>친구한테도 크리스마스 운 알려주기</button>
        {notice && <p aria-live="polite" className="text-center text-sm font-medium" style={{ color: GREEN }}>{notice}</p>}
        <Link href="/compat" className={btn.secondary}>그 사람이랑 궁합 보기</Link>
      </div>
    </div>
  );
}

function Lucky({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[20px] bg-white px-2 py-4 text-center">
      {icon}
      <div className="text-xs text-sub">{label}</div>
      <div className="text-sm font-bold">{value}</div>
    </div>
  );
}

function GiftIcon() {
  return (
    <svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36">
      <rect x="7" y="15" width="22" height="16" rx="3" fill="#FBE3E7" stroke="#E79AA6" strokeWidth="1.4" />
      <rect x="5" y="11" width="26" height="6" rx="2" fill="#E79AA6" />
      <path d="M18 11 V31" stroke="#B8463A" strokeWidth="2" />
      <path d="M18 11 C14 5 9 8 12 11 Z M18 11 C22 5 27 8 24 11 Z" fill="#D9B45E" />
    </svg>
  );
}
