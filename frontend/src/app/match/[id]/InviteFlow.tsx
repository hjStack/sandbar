"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { InputHeader } from "@/components/InputHeader";
import { Loading, withMinDelay } from "@/components/Loading";
import { MatchReport } from "@/components/MatchReport";
import { ProfileForm } from "@/components/ProfileForm";
import { Brand, Character, ErrorBox, Heart, Screen, Sparkle, btn } from "@/components/ui";
import { ApiError, api, type Invite, type MatchResult } from "@/lib/api";
import { josa } from "@/lib/josa";
import { saveProfile, useProfile, type Profile } from "@/lib/profile";
import { copyLink } from "@/lib/share";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "landing"; invite: Invite }
  | { kind: "form"; invite: Invite; error?: string }
  | { kind: "computing"; invite: Invite; me: Profile }
  | { kind: "done"; invite: Invite; result: MatchResult; partnerName: string };

function fromInvite(invite: Invite): State {
  return invite.status === "COMPLETED" && invite.score != null
    ? { kind: "done", invite, result: { score: invite.score, tags: invite.tags ?? [] }, partnerName: "친구" }
    : { kind: "landing", invite };
}

// 05 궁합 초대 (받은 사람) → 입력 → 로딩 → 06 결과
export function InviteFlow({ id }: { id: string }) {
  const { ready, profile } = useProfile();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api.getInvite(id).then(
      (invite) => alive && setState(fromInvite(invite)),
      (e) => alive && setState({ kind: "error", message: e instanceof ApiError ? e.message : "초대장을 못 열었어." }),
    );
    return () => { alive = false; };
  }, [id]);

  async function accept(invite: Invite, me: Profile) {
    saveProfile(me);
    setState({ kind: "computing", invite, me });
    try {
      const result = await withMinDelay(api.acceptInvite(invite.id, me.birth));
      setState({ kind: "done", invite, result, partnerName: me.nickname });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        // 그 사이 누가 먼저 봤으면 저장된 결과를 보여 준다
        try {
          setState(fromInvite(await api.getInvite(invite.id)));
        } catch (e2) {
          setState({ kind: "error", message: e2 instanceof ApiError ? e2.message : "초대장을 못 열었어." });
        }
        return;
      }
      setState({ kind: "form", invite, error: e instanceof ApiError ? e.message : "궁합을 못 봤어. 다시 해줘!" });
    }
  }

  if (state.kind === "loading" || !ready) return null;

  if (state.kind === "error") {
    return (
      <Screen className="items-center justify-center gap-5 text-center">
        <Character who="dal" size={160} alt="달범이" />
        <p className="text-sub">{state.message}</p>
        <Link href="/" className={btn.primary}>달범당 구경하러 가기</Link>
      </Screen>
    );
  }

  const owner = state.invite.ownerNickname ?? "친구";

  if (state.kind === "computing") {
    return <Loading title={<>달범이가 {josa(owner, "이랑", "랑")} 너<br />궁합 맞춰보는 중!</>} steps={["둘의 사주", "오행 합치기", "궁합 점수"]}
      messages={["두 사람 사주책 펼치는 중...", "오행 구슬 섞어보는 중...", "궁합 점수 매기는 중...", "두근두근, 다 나왔다!"]} />;
  }

  if (state.kind === "done") {
    const url = typeof window === "undefined" ? "" : window.location.href;
    return (
      <Screen className="pb-9">
        <MatchReport
          score={state.result.score}
          tags={state.result.tags}
          names={[owner, state.partnerName]}
          back="/"
          actions={
            <>
              <button type="button" className={btn.primary}
                onClick={async () => setNotice((await copyLink(url)) === "copied" ? "결과 링크 복사했어!" : "복사가 안 됐어. 주소창에서 복사해줘!")}>
                결과 링크 복사하기
              </button>
              {notice && <p aria-live="polite" className="text-center text-sm font-medium text-pink-text">{notice}</p>}
              <Link href={profile ? "/result" : "/input"} className={btn.secondary}>내 연애 사주도 보러 갈래</Link>
            </>
          }
        />
      </Screen>
    );
  }

  if (state.kind === "form") {
    const invite = state.invite;
    return (
      <Screen>
        <ProfileForm
          initial={profile}
          submitLabel="궁합 열어보기"
          header={
            <>
              <InputHeader back={() => setState({ kind: "landing", invite })}
                title={`${josa(owner, "이랑", "랑")} 궁합 볼 준비 됐어?`}
                sub={`네 생일은 ${josa(owner, "이한테", "한테")}도 안 보여. 약속~`} />
              {state.error && <div className="-mt-3 mb-4"><ErrorBox message={state.error} /></div>}
            </>
          }
          onSubmit={(me) => accept(invite, me)}
        />
      </Screen>
    );
  }

  // landing
  const invite = state.invite;
  return (
    <Screen className="px-6">
      <svg aria-hidden="true" width="390" height="380" viewBox="0 0 390 380" className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
        <ellipse cx="195" cy="230" rx="180" ry="130" fill="#FFFFFF" opacity="0.7" />
        <Sparkle x={44} y={110} />
        <Sparkle x={342} y={126} s={0.75} />
      </svg>

      <header className="relative flex h-[60px] items-center justify-center"><Brand /></header>

      <div className="relative h-[300px]">
        <p className="absolute left-1/2 top-3.5 -translate-x-1/2 whitespace-nowrap rounded-[18px] border border-line bg-white px-3.5 py-2 text-sm font-medium">
          두근두근, 우리 잘 맞을까?
        </p>
        <Character who="dal" size={200} priority className="absolute -left-1.5 bottom-0" />
        <Character who="byeol" size={200} priority className="absolute -right-1.5 bottom-0" />
        <Heart size={44} className="absolute left-1/2 top-[110px] -translate-x-1/2" />
      </div>

      <div className="relative mt-5 flex flex-col items-center gap-2.5 text-center">
        <span className="rounded-full bg-pink-bg px-3 py-1.5 text-[13px] font-bold text-pink-text">궁합 초대장 도착!</span>
        <h1 className="font-serif text-[26px] font-bold leading-[1.4]">{josa(owner, "이가", "가")} 너랑<br />궁합 보고 싶대!</h1>
        <p className="text-[15px] leading-relaxed text-sub">너 생일만 넣으면 둘이 얼마나 찰떡인지 바로 알려줄게</p>
      </div>

      <div className="relative mt-5 flex items-center justify-between rounded-[20px] bg-white px-[18px] py-4">
        <div className="flex flex-col gap-1">
          <div className="text-[13px] text-sub">둘의 궁합 점수</div>
          <div className="text-xs text-sub">찰떡 포인트 · 티격태격 포인트</div>
        </div>
        <div className="font-serif text-2xl font-bold text-line-strong">??점</div>
      </div>

      <div className="min-h-6 flex-1" />

      <div className="relative flex flex-col gap-2">
        <button type="button" onClick={() => setState({ kind: "form", invite })} className={btn.primary}>내 생일 넣고 궁합 열어보기</button>
        <p className="mt-1 text-center text-xs leading-relaxed text-sub">{owner} 생일은 비밀이야 · 네 생일도 {josa(owner, "이한테", "한테")} 안 보여</p>
      </div>
    </Screen>
  );
}
