"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { InputHeader } from "@/components/InputHeader";
import { Loading, withMinDelay } from "@/components/Loading";
import { ProfileForm } from "@/components/ProfileForm";
import { XmasReport } from "@/components/XmasReport";
import { ErrorBox, Screen, btn } from "@/components/ui";
import { ApiError, api, type XmasResult } from "@/lib/api";
import { saveProfile, useProfile } from "@/lib/profile";

// 03-4 크리스마스 연애운: (정보 없으면 입력) → 로딩 → 결과
export default function XmasPage() {
  const { ready, profile } = useProfile();
  const [result, setResult] = useState<XmasResult | null>(null);
  const [error, setError] = useState<{ message: string; closed: boolean } | null>(null);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    withMinDelay(api.xmas(profile.birth)).then(
      (r) => alive && setResult(r),
      (e) => alive && setError({
        message: e instanceof ApiError ? e.message : "크리스마스 사주책을 못 펼쳤어. 다시 해줘!",
        closed: e instanceof ApiError && e.status === 410,
      }),
    );
    return () => { alive = false; };
  }, [profile]);

  if (!ready) return null;

  if (!profile) {
    return (
      <Screen>
        <ProfileForm
          submitLabel="크리스마스 운 보러 가기"
          header={<InputHeader back="/" title="크리스마스 운 보려면 생일이 필요해!" sub="정확할수록 더 잘 보여! 풀이에만 쓸게, 약속~" />}
          onSubmit={saveProfile}
        />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen className="justify-center gap-4">
        <ErrorBox message={error.message} />
        <Link href={error.closed ? "/result" : "/"} className={btn.primary}>
          {error.closed ? "내 연애운 보러 가기" : "처음으로"}
        </Link>
      </Screen>
    );
  }

  if (!result) {
    return <Loading title={<>달범이가 {profile.nickname}<br />크리스마스 운 읽는 중!</>} steps={["이브 일진", "설렘 지수", "행운템"]}
      messages={["트리에 불 켜는 중...", "이브 날 기운 살펴보는 중...", "행운템 포장하는 중...", "짜잔, 다 나왔다!"]} />;
  }

  return <Screen className="pb-9"><XmasReport profile={profile} result={result} /></Screen>;
}
