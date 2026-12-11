import type { ReactNode } from "react";
import type { ChartResult } from "@/lib/api";
import { lookup, matchSummary } from "@/lib/copy";
import { ELEMENTS, ELEMENT_COLOR, ELEMENT_KO, countElements } from "@/lib/elements";
import { josa } from "@/lib/josa";
import { BackLink, Card, Character, Heart } from "@/components/ui";

type Props = {
  score: number;
  tags: string[];
  names: [string, string];
  /** 두 사람 사주를 다 알 때만 (생일 아는 궁합) */
  charts?: [ChartResult, ChartResult];
  back: string;
  actions: ReactNode;
};

const POINT: Record<string, { title: string; color: string }> = {
  stemHap: { title: "찰떡 포인트", color: "#4E8A62" },
  branchHap: { title: "찰떡 포인트", color: "#4E8A62" },
  branchClash: { title: "티격태격 포인트", color: "#A84B62" },
};

// 06 궁합 결과 (무료 부분)
export function MatchReport({ score, tags, names, charts, back, actions }: Props) {
  const summary = matchSummary(score);
  const dash = Math.round((Math.max(0, Math.min(100, score)) / 100) * 289);
  const relation = tags.find((t) => !(t.split(".")[1] in POINT));
  const points = tags.filter((t) => t.split(".")[1] in POINT);

  let meeting: string | null = null;
  if (charts) {
    const [a, b] = charts.map((c) => lookup(`day.${c.day.stem}`)?.name);
    if (a && b) meeting = `${josa(a, "이랑", "랑")} ${josa(b, "이", "가")} 만났어! ${summary.text}`;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex h-14 items-center"><BackLink href={back} /></div>

      <section className="-mt-6 flex flex-col items-center gap-3.5 rounded-[28px] bg-white px-4 pb-6 pt-5 text-center">
        <div className="flex items-center justify-center gap-2 text-[15px] font-bold">
          <span>{names[0]}</span><Heart size={16} /><span>{names[1]}</span>
        </div>
        <div className="relative h-40 w-full">
          <Character who="dal" size={132} alt="" className="absolute -left-1 bottom-0" />
          <Character who="byeol" size={132} alt="" className="absolute -right-1 bottom-0" />
          <svg role="img" aria-label={`궁합 점수 ${score}점`} width="120" height="120" viewBox="0 0 120 120"
            className="absolute left-1/2 top-2 -translate-x-1/2">
            <circle cx="60" cy="60" r="50" fill="#FFFFFF" />
            <circle cx="60" cy="60" r="46" fill="none" stroke="#F1EAF6" strokeWidth="9" />
            <circle cx="60" cy="60" r="46" fill="none" stroke="#E79AA6" strokeWidth="9" strokeLinecap="round"
              strokeDasharray={`${dash} 289`} transform="rotate(-90 60 60)" />
            <text x="60" y="66" textAnchor="middle" fontFamily="var(--font-batang), serif" fontSize="32" fontWeight="700" fill="#2B2645">{score}</text>
            <text x="60" y="86" textAnchor="middle" fontSize="12" fill="#625B7C">점</text>
          </svg>
        </div>
        <h1 className="font-serif text-[26px] font-bold leading-[1.35]">{summary.title}</h1>
        <p className="text-[15px] leading-[1.65] text-sub">{meeting ?? summary.text}</p>
      </section>

      {charts && <ElementMix names={names} charts={charts} />}

      <div className="flex flex-col gap-3">
        {relation && lookup(relation)?.text && (
          <PointCard title="둘의 기운" color="#7A5C1C" body={lookup(relation)!.text!} />
        )}
        {points.map((t) => {
          const p = POINT[t.split(".")[1]];
          const body = lookup(t)?.text;
          return body ? <PointCard key={t} title={p.title} color={p.color} body={body} /> : null;
        })}
      </div>

      <div className="flex flex-col gap-2">{actions}</div>
    </div>
  );
}

function PointCard({ title, color, body }: { title: string; color: string; body: string }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-[20px] bg-white p-[18px]">
      <div className="text-[13px] font-bold" style={{ color }}>{title}</div>
      <div className="text-sm leading-[1.65] text-ink-body">{body}</div>
    </div>
  );
}

function ElementMix({ names, charts }: { names: [string, string]; charts: [ChartResult, ChartResult] }) {
  const counts = charts.map(countElements);
  const missingA = ELEMENTS.filter((e) => counts[0][e] === 0);
  const filled = missingA.filter((e) => counts[1][e] > 0);
  const allFive = ELEMENTS.every((e) => counts[0][e] + counts[1][e] > 0);

  return (
    <section className="flex flex-col gap-3.5">
      <h2 className="font-serif text-xl font-bold">둘의 오행 합쳐보기</h2>
      <Card className="flex flex-col gap-3.5">
        {names.map((name, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-12 truncate text-sm font-bold">{name}</div>
            <div className="flex h-[18px] flex-1 gap-0.5 overflow-hidden rounded-full">
              {ELEMENTS.filter((e) => counts[i][e] > 0).map((e) => (
                <div key={e} style={{ flex: `${counts[i][e]} 1 0`, background: ELEMENT_COLOR[e] }} />
              ))}
            </div>
          </div>
        ))}
        <div className="flex flex-wrap gap-3 text-xs text-sub">
          {ELEMENTS.map((e) => (
            <span key={e}><span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: ELEMENT_COLOR[e] }} />{ELEMENT_KO[e]}</span>
          ))}
        </div>
        <p className="text-sm leading-[1.65] text-ink-body">
          {filled.length > 0 && <>{josa(names[0], "이한테", "한테")} 비어 있는 <b style={{ color: ELEMENT_COLOR[filled[0]] }}>{ELEMENT_KO[filled[0]]}</b>{josa(ELEMENT_KO[filled[0]], "을", "를").slice(-1)} {josa(names[1], "이가", "가")} 채워줘! </>}
          {allFive ? "둘이 합치면 오행 다섯 개가 다 모이는 꽉 찬 조합이야." : filled.length === 0 ? "둘이 비슷한 기운을 나눠 갖고 있어서 서로 마음을 잘 알아봐." : ""}
        </p>
      </Card>
    </section>
  );
}
