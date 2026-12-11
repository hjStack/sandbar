"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChartReport } from "@/components/ChartReport";
import { Loading, withMinDelay } from "@/components/Loading";
import { ErrorBox, Screen, btn } from "@/components/ui";
import { ApiError, api, type ChartResult } from "@/lib/api";
import { useProfile } from "@/lib/profile";

// 02-1 로딩 → 03 결과
export default function ResultPage() {
  const { ready, profile } = useProfile();
  const [chart, setChart] = useState<ChartResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    let alive = true;
    withMinDelay(api.chart(profile.birth)).then(
      (c) => alive && setChart(c),
      (e) => alive && setError(e instanceof ApiError ? e.message : "사주책을 못 펼쳤어. 다시 해줘!"),
    );
    return () => { alive = false; };
  }, [profile]);

  if (!ready) return null;

  if (!profile || error) {
    return (
      <Screen className="justify-center gap-4">
        {error ? <ErrorBox message={error} /> : <p className="text-center text-sub">먼저 생년월일을 알려줘!</p>}
        <Link href="/input" className={btn.primary}>생년월일 입력하기</Link>
      </Screen>
    );
  }

  if (!chart) {
    return <Loading title={<>달범이가 {profile.nickname} 사주책<br />열심히 읽는 중!</>} steps={["사주팔자", "오행 밸런스", "연애 성향"]}
      messages={["여덟 글자 찾는 중...", "오행 구슬 세어보는 중...", "연애운 페이지 넘기는 중...", "헤헤, 다 읽었다!"]} />;
  }

  return <Screen className="pb-9"><ChartReport profile={profile} chart={chart} /></Screen>;
}
