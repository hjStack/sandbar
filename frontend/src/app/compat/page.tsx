"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { InputHeader } from "@/components/InputHeader";
import { Loading, withMinDelay } from "@/components/Loading";
import { MatchReport } from "@/components/MatchReport";
import { ProfileForm } from "@/components/ProfileForm";
import { BackLink, Character, ErrorBox, Screen, btn } from "@/components/ui";
import { ApiError, api, type ChartResult, type MatchResult } from "@/lib/api";
import { josa } from "@/lib/josa";
import { describeBirth, saveProfile, useProfile } from "@/lib/profile";
import { copyLink, shareOrCopy } from "@/lib/share";

type Done = { result: MatchResult; charts: [ChartResult, ChartResult]; partnerName: string };

const field =
  "h-12 w-full min-w-0 rounded-[14px] border border-line bg-field px-3.5 text-base text-ink outline-none focus:border-pink";
const label = "text-xs font-bold text-gold-text";

// 04 궁합 시작 → (생일 알면) 로딩 → 06 결과 / (모르면) 초대 링크
export default function CompatPage() {
  const { ready, profile } = useProfile();
  const [editing, setEditing] = useState(false);
  const [mode, setMode] = useState<"know" | "ask">("know");
  const [partnerName, setPartnerName] = useState("");
  const [partnerDate, setPartnerDate] = useState("");
  const [message, setMessage] = useState("");
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  if (!ready) return null;

  if (!profile || editing) {
    return (
      <Screen>
        <ProfileForm
          initial={profile}
          submitLabel={profile ? "이걸로 바꿀게" : "다음"}
          header={<InputHeader back={editing ? () => setEditing(false) : "/"} title="먼저 너부터 알려줘!" sub="네 생일은 상대한테 안 보여. 약속~" />}
          onSubmit={(p) => {
            saveProfile(p);
            setEditing(false);
          }}
        />
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen className="pb-9">
        <MatchReport
          score={done.result.score}
          tags={done.result.tags}
          names={[profile.nickname, done.partnerName]}
          charts={done.charts}
          back="/compat"
          actions={
            <>
              <button type="button" onClick={() => setDone(null)} className={btn.primary}>다른 사람이랑도 볼래</button>
              <Link href="/result" className={btn.secondary}>내 연애 사주도 보러 갈래</Link>
            </>
          }
        />
      </Screen>
    );
  }

  if (pending && mode === "know") {
    return <Loading title={<>달범이가 둘의 궁합<br />맞춰보는 중!</>} steps={["둘의 사주", "오행 합치기", "궁합 점수"]}
      messages={["두 사람 사주책 펼치는 중...", "오행 구슬 섞어보는 중...", "궁합 점수 매기는 중...", "두근두근, 다 나왔다!"]} />;
  }

  async function seeMatch(e: FormEvent) {
    e.preventDefault();
    const m = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(partnerDate);
    if (!partnerName.trim()) return setError("그 사람 이름을 알려줘!");
    if (!m) return setError("그 사람 생년월일을 1997.11.03처럼 넣어줘!");
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) {
      return setError("그 사람 생년월일을 다시 확인해줘!");
    }
    const partner = { year: y, month: mo, day: d };
    const me = profile!.birth;
    setError(null);
    setPending(true);
    try {
      const [result, mine, theirs] = await withMinDelay(
        Promise.all([api.match(me, partner), api.chart(me), api.chart(partner)]),
      );
      setDone({ result, charts: [mine, theirs], partnerName: partnerName.trim() });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "궁합을 못 봤어. 다시 해줘!");
    } finally {
      setPending(false);
    }
  }

  async function createInvite() {
    setError(null);
    setPending(true);
    try {
      const invite = await api.createInvite(profile!.birth, profile!.nickname);
      setInviteUrl(`${window.location.origin}/match/${invite.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "초대장을 못 만들었어. 다시 해줘!");
    } finally {
      setPending(false);
    }
  }

  const inviteText = message.trim() || `${josa(profile.nickname, "이랑", "랑")} 궁합 보자! 생일만 넣으면 바로 나와`;
  const tab = (on: boolean) =>
    `h-10 rounded-[11px] text-sm transition ${on ? "bg-white font-bold text-ink shadow-[0_1px_3px_rgba(43,38,69,.12)]" : "font-medium text-sub"}`;
  const say = (r: string) => setNotice(r === "copied" ? "링크 복사했어! 카톡에 붙여넣어 줘" : r === "failed" ? "복사가 안 됐어. 위 주소를 길게 눌러 복사해줘!" : null);

  return (
    <Screen>
      <div className="flex h-14 items-center gap-1">
        <BackLink href="/" />
        <div className="text-[15px] font-bold">궁합 보기</div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative h-[104px] w-[150px] shrink-0">
          <Character who="dal" size={96} alt="" className="absolute bottom-0 left-0" />
          <Character who="byeol" size={96} alt="" className="absolute bottom-0 right-0" />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-[22px] font-bold leading-[1.35]">누구랑 궁합<br />볼 거야?</h1>
          <p className="text-[13px] text-sub">두근두근, 달범이도 궁금해!</p>
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-3 rounded-[18px] bg-white px-3.5 py-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pink-bg text-[13px] font-bold text-pink-text">나</div>
        <div className="flex flex-1 flex-col gap-0.5">
          <div className="text-[15px] font-bold">{profile.nickname}</div>
          <div className="text-xs text-sub">
            {describeBirth(profile.birth)}{profile.birth.gender ? ` · ${profile.birth.gender === "female" ? "여자" : "남자"}` : ""}
          </div>
        </div>
        <button type="button" onClick={() => setEditing(true)} className="flex min-h-11 items-center px-1 text-[13px] font-medium text-gold-text">바꾸기</button>
      </div>

      <div className="mt-3 flex flex-col gap-3.5 rounded-[22px] bg-white p-4">
        <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-lav p-1" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "know"} onClick={() => { setMode("know"); setError(null); }} className={tab(mode === "know")}>그 사람 생일 알아</button>
          <button type="button" role="tab" aria-selected={mode === "ask"} onClick={() => { setMode("ask"); setError(null); }} className={tab(mode === "ask")}>몰라, 물어볼래</button>
        </div>

        {mode === "know" ? (
          <form id="know" onSubmit={seeMatch} noValidate className="flex flex-col gap-3">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pname" className={label}>이름</label>
                <input id="pname" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} maxLength={20} placeholder="민호" className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pbirth" className={label}>생년월일 (양력)</label>
                <input id="pbirth" inputMode="numeric" value={partnerDate} placeholder="1997.11.03" className={field}
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, "").slice(0, 8);
                    setPartnerDate([d.slice(0, 4), d.slice(4, 6), d.slice(6, 8)].filter(Boolean).join("."));
                  }} />
              </div>
            </div>
            <p className="text-xs text-sub">태어난 시간은 몰라도 괜찮아!</p>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2.5">
              <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" fill="none" className="shrink-0">
                <rect x="4" y="9" width="32" height="22" rx="5" fill="#FBE3E7" stroke="#E79AA6" strokeWidth="1.4" />
                <path d="M5 11l15 11 15-11" stroke="#E79AA6" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M20 16.5c-1.6-1.6-4 .2-2.6 2.1L20 21l2.6-2.4c1.4-1.9-1-3.7-2.6-2.1z" fill="#C86A7C" />
              </svg>
              <p className="text-sm leading-relaxed text-ink-body">초대장 보내면 그 사람이 직접 생일을 넣어. 네 생일은 비밀로 지켜줄게, 약속!</p>
            </div>
            {inviteUrl ? (
              <p className="break-all rounded-[14px] bg-field px-3.5 py-3 text-sm text-sub">{inviteUrl}</p>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pnick" className={label}>초대장에 뭐라고 쓸까?</label>
                <input id="pnick" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={60}
                  placeholder="민호야 우리 궁합 보자!" className={field} />
              </div>
            )}
            <p className="text-xs text-sub">그 사람이 생일을 넣으면 이 링크에서 결과를 같이 볼 수 있어</p>
          </div>
        )}
      </div>

      <div className="min-h-6 flex-1" />
      {error && <div className="mb-3"><ErrorBox message={error} /></div>}
      {notice && <p aria-live="polite" className="mb-3 text-center text-sm font-medium text-pink-text">{notice}</p>}

      {mode === "know" ? (
        <button type="submit" form="know" disabled={pending} className={btn.primary}>우리 궁합 보러 가기!</button>
      ) : inviteUrl ? (
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
          <button type="button" onClick={async () => say(await shareOrCopy(inviteUrl, inviteText))} className={btn.primary}>초대장 보내기</button>
          <button type="button" onClick={async () => say(await copyLink(inviteUrl))} className={`${btn.secondary} h-14 text-sm`}>링크 복사</button>
        </div>
      ) : (
        <button type="button" onClick={createInvite} disabled={pending} className={btn.primary}>
          {pending ? "초대장 만드는 중…" : "초대장 만들기"}
        </button>
      )}
    </Screen>
  );
}
