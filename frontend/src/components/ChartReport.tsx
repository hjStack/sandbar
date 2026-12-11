import Link from "next/link";
import type { ChartResult } from "@/lib/api";
import { common, elementCopy, lookup } from "@/lib/copy";
import {
  ELEMENTS, ELEMENT_COLOR, ELEMENT_KO, ELEMENT_TINT, branchElement, countElements, stemElement, type Element,
} from "@/lib/elements";
import { describeBirth, type Profile } from "@/lib/profile";
import { BackLink, Card, Character, Chevron } from "@/components/ui";

const h2 = "font-serif text-xl font-bold";

// 03 달범이 연애운 결과 (무료 부분)
export function ChartReport({ profile, chart }: { profile: Profile; chart: ChartResult }) {
  const dayStem = chart.day.stem;
  const dayEl = stemElement(dayStem);
  const day = lookup(`day.${dayStem}`);
  const counts = countElements(chart);
  const max = Math.max(...ELEMENTS.map((e) => counts[e]), 1);
  const extra = chart.tags.filter((t) => !t.startsWith("day.")).map((t) => ({ tag: t, c: lookup(t) }));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex h-14 items-center"><BackLink href="/input" /></div>

      <div className="-mt-5 flex items-center gap-1.5">
        <div className="flex flex-1 flex-col gap-2">
          <span className="self-start rounded-full bg-pink-bg px-3 py-1.5 text-[13px] font-medium text-pink-text">달범이가 다 읽었어!</span>
          <h1 className="font-serif text-[27px] font-bold leading-[1.35]">{profile.nickname}의<br />연애 사주책</h1>
          <p className="text-[13px] text-sub">{describeBirth(profile.birth)}</p>
        </div>
        <Character who="dal" size={150} alt="사주책을 읽어주는 달범이" />
      </div>

      <Pillars chart={chart} />

      {day && (
        <Card className="flex flex-col gap-3.5 px-5 py-[22px]">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-full font-serif text-2xl"
              style={{ background: ELEMENT_TINT[dayEl], color: ELEMENT_COLOR[dayEl] }}>
              {chart.day.hanja[0]}
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="text-xs font-medium" style={{ color: ELEMENT_COLOR[dayEl] }}>너의 일간 · {day.name}</div>
              <div className="font-serif text-[19px] font-bold">{day.symbol}</div>
            </div>
          </div>
          <p className="text-[15px] leading-[1.7] text-ink-body">{day.style}</p>
        </Card>
      )}

      <section className="flex flex-col gap-3.5">
        <h2 className={h2}>오행 밸런스</h2>
        <Card className="flex flex-col gap-3">
          {ELEMENTS.map((e) => (
            <div key={e} className="flex items-center gap-3">
              <div className="w-[52px] text-sm text-ink-body">
                <span className="mr-2 inline-block size-2 rounded-full align-[1px]" style={{ background: ELEMENT_COLOR[e] }} />
                {ELEMENT_KO[e]}
              </div>
              <div className="h-3 flex-1 overflow-hidden rounded-md bg-lav-soft">
                <div className="h-full rounded-md" style={{ width: `${(counts[e] / max) * 100}%`, background: ELEMENT_COLOR[e] }} />
              </div>
              <div className="w-5 text-right text-sm text-sub">{counts[e]}</div>
            </div>
          ))}
        </Card>
        <p className="text-sm leading-[1.65] text-sub">{balanceText(counts)}</p>
      </section>

      {day && (
        <section className="flex flex-col gap-3">
          <h2 className={`${h2} mb-0.5`}>사랑할 때의 너</h2>
          <Trait title="네가 끌리는 사람" body={day.attraction} />
          <Trait title="이건 조심해" body={day.caution} />
          {extra.map(({ tag, c }) =>
            c?.text ? <Trait key={tag} title={traitTitle(tag, c.title)} body={c.text} /> : null,
          )}
        </section>
      )}

      <Link href="/compat" className="flex items-center gap-2.5 rounded-3xl bg-pink-bg py-3.5 pl-2.5 pr-[18px]">
        <Character who="dal" size={72} alt="" />
        <div className="flex flex-1 flex-col gap-0.5">
          <div className="font-serif text-[17px] font-bold">그 사람이랑은 어떨까?</div>
          <div className="text-[13px] text-[#7E3A4C]">링크 하나면 궁합 같이 볼 수 있어!</div>
        </div>
        <Chevron className="text-pink-text" />
      </Link>

      <p className="text-center text-sm text-sub">{common.outro}</p>
      <p className="-mt-4 text-center text-xs text-sub">{common.disclaimer}</p>
    </div>
  );
}

function Pillars({ chart }: { chart: ChartResult }) {
  const cols = [
    { label: "시주", p: chart.hour, me: false },
    { label: "일주", p: chart.day, me: true },
    { label: "월주", p: chart.month, me: false },
    { label: "년주", p: chart.year, me: false },
  ];
  return (
    <Card className="flex flex-col gap-3 px-3.5 pb-3.5 pt-[18px]">
      <div className="grid grid-cols-4 gap-2">
        {cols.map(({ label, p, me }) => (
          <div key={label} className="flex flex-col gap-1.5">
            <div className="text-center text-xs text-sub">{label}</div>
            {p ? (
              <>
                <Cell glyph={p.hanja[0]} ko={lookup(`day.${p.stem}`)?.name} el={stemElement(p.stem)} me={me} />
                <Cell glyph={p.hanja[1]} ko={lookup(`spouse.${p.branch}`)?.name} el={branchElement(p.branch)} me={false} />
              </>
            ) : (
              <div className="flex h-[156px] items-center justify-center rounded-[14px] border border-dashed border-line-strong text-center text-xs leading-relaxed text-sub">
                시간<br />모름
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-sub">글자 색이 오행이야. 반짝 테두리 칸이 바로 너!</p>
    </Card>
  );
}

function Cell({ glyph, ko, el, me }: { glyph: string; ko?: string; el: Element; me: boolean }) {
  return (
    <div className="flex h-[74px] flex-col items-center justify-center rounded-[14px] border-2"
      style={{ background: ELEMENT_TINT[el], borderColor: me ? "#D9B45E" : "transparent" }}>
      <div className="font-serif text-[28px] font-bold leading-none" style={{ color: ELEMENT_COLOR[el] }}>{glyph}</div>
      <div className="mt-1.5 text-[11px] text-sub">{ko}</div>
    </div>
  );
}

function Trait({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <div className="flex flex-col gap-1.5 rounded-[20px] bg-white p-[18px]">
      <div className="text-[13px] font-bold text-gold-text">{title}</div>
      <div className="text-sm leading-[1.65] text-ink-body">{body}</div>
    </div>
  );
}

function traitTitle(tag: string, title?: string) {
  if (tag.startsWith("spouse.")) return "연애할 때 내 자리";
  if (tag.startsWith("sinsal.")) return `끌림 지수 · ${title ?? ""}`;
  if (tag.startsWith("love.")) return `연애 스타일 · ${title ?? ""}`;
  return title ?? "";
}

function balanceText(n: Record<Element, number>) {
  const most = ELEMENTS.reduce((a, b) => (n[b] > n[a] ? b : a));
  const none = ELEMENTS.filter((e) => n[e] === 0);
  if (none.length === 0 && n[most] <= 2) return elementCopy.balanced;
  const parts = [elementCopy.many[most]];
  if (none.length) parts.push(elementCopy.none[none[0]]);
  return parts.join(" ");
}
