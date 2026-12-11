"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { Gender } from "@/lib/api";
import type { Profile } from "@/lib/profile";
import { ErrorBox, btn } from "@/components/ui";

const field =
  "h-[52px] w-full rounded-2xl border border-line bg-white px-4 text-base text-ink outline-none focus:border-pink";
const label = "text-[13px] font-bold text-gold-text";

/** "19980521" → "1998.05.21" (입력하면서 점 찍기) */
function formatDate(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join(".");
}
function formatTime(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d;
}

type Props = {
  header: ReactNode;
  initial?: Profile | null;
  submitLabel: string;
  onSubmit: (p: Profile) => void;
};

// 02 생년월일 입력
export function ProfileForm({ header, initial, submitLabel, onSubmit }: Props) {
  const b = initial?.birth;
  const [nickname, setNickname] = useState(initial?.nickname ?? "");
  const [date, setDate] = useState(b ? formatDate(`${b.year}${String(b.month).padStart(2, "0")}${String(b.day).padStart(2, "0")}`) : "");
  const [lunar, setLunar] = useState(b?.lunar ?? false);
  const [leap, setLeap] = useState(b?.leapMonth ?? false);
  const [time, setTime] = useState(b?.hour != null ? `${String(b.hour).padStart(2, "0")}:${String(b.minute ?? 0).padStart(2, "0")}` : "");
  const [noTime, setNoTime] = useState(b ? b.hour == null : false);
  const [gender, setGender] = useState<Gender>(b?.gender ?? "female");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = nickname.trim();
    if (!name) return setError("뭐라고 불러줄지 알려줘!");
    const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(date);
    if (!m) return setError("생년월일을 1998.05.21처럼 8자리로 넣어줘!");
    const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > (lunar ? 30 : 31)) {
      return setError("생년월일을 다시 확인해줘!");
    }
    let hour: number | undefined;
    let minute: number | undefined;
    if (!noTime) {
      const t = /^(\d{2}):(\d{2})$/.exec(time);
      if (!t || Number(t[1]) > 23 || Number(t[2]) > 59) {
        return setError("태어난 시간을 14:30처럼 넣어주거나, '시간은 잘 몰라'를 눌러줘!");
      }
      [hour, minute] = [Number(t[1]), Number(t[2])];
    }
    setError(null);
    onSubmit({
      nickname: name,
      birth: { year, month, day, lunar, leapMonth: lunar && leap, hour, minute, gender },
    });
  }

  const seg = (on: boolean) =>
    `h-[30px] rounded-full px-3.5 text-[13px] transition ${on ? "bg-navy font-bold text-cream" : "font-medium text-sub"}`;
  const big = (on: boolean) =>
    `h-[52px] rounded-2xl text-[15px] transition ${on ? "border-[1.5px] border-pink bg-pink-bg font-bold text-pink-text" : "border border-line bg-white font-medium text-sub"}`;

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
      {header}

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="nick" className={label}>뭐라고 불러줄까?</label>
          <input id="nick" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20}
            placeholder="이름이나 닉네임" autoComplete="nickname" className={field} />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="birth" className={label}>생년월일</label>
            <div className="flex gap-1 rounded-full border border-line bg-white p-[3px]" role="group" aria-label="양력 음력">
              <button type="button" aria-pressed={!lunar} onClick={() => setLunar(false)} className={seg(!lunar)}>양력</button>
              <button type="button" aria-pressed={lunar} onClick={() => setLunar(true)} className={seg(lunar)}>음력</button>
            </div>
          </div>
          <input id="birth" inputMode="numeric" value={date} onChange={(e) => setDate(formatDate(e.target.value))}
            placeholder="1998.05.21" className={`${field} tracking-[0.04em]`} />
          {lunar && (
            <label className="flex min-h-11 items-center gap-2 text-sm text-sub">
              <input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} className="size-4 accent-pink" />
              윤달이야
            </label>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="time" className={label}>태어난 시간</label>
          {noTime ? (
            <div className="flex h-[52px] items-center rounded-2xl border border-dashed border-line-strong px-4 text-sm text-sub">
              괜찮아! 시간 빼고도 충분히 봐줄게
            </div>
          ) : (
            <input id="time" inputMode="numeric" value={time} onChange={(e) => setTime(formatTime(e.target.value))}
              placeholder="14:30" className={field} />
          )}
          <button type="button" onClick={() => setNoTime(!noTime)} aria-pressed={noTime}
            className="flex min-h-11 items-center gap-2 self-start text-sm text-sub">
            <span className={`flex size-5 items-center justify-center rounded-md border ${noTime ? "border-pink bg-pink" : "border-line-strong bg-white"}`}>
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.5"
                strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
            </span>
            시간은 잘 몰라
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className={label} id="gender-label">성별</div>
          <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="gender-label">
            <button type="button" aria-pressed={gender === "female"} onClick={() => setGender("female")} className={big(gender === "female")}>여자</button>
            <button type="button" aria-pressed={gender === "male"} onClick={() => setGender("male")} className={big(gender === "male")}>남자</button>
          </div>
        </div>
      </div>

      <div className="min-h-6 flex-1" />
      {error && <div className="mb-3"><ErrorBox message={error} /></div>}
      <button type="submit" className={btn.primary}>{submitLabel}</button>
    </form>
  );
}
