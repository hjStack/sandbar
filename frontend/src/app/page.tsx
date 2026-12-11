import Link from "next/link";
import { Brand, Character, Heart, Screen, Sparkle, btn } from "@/components/ui";
import { XmasBanner } from "@/components/XmasBanner";

// 01 랜딩
export default function Landing() {
  return (
    <Screen className="px-6">
      <svg aria-hidden="true" width="390" height="460" viewBox="0 0 390 460"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
        <circle cx="195" cy="262" r="150" fill="#FFFFFF" opacity="0.7" />
        <path d="M300 64 A42 42 0 1 0 300 148 A33 33 0 1 1 300 64 Z" fill="#E8CF8A" />
        <circle cx="195" cy="262" r="172" fill="none" stroke="#D9B45E" strokeWidth="1" opacity="0.5" strokeDasharray="2 7" />
        <Sparkle x={48} y={120} />
        <Sparkle x={338} y={168} s={0.75} />
        <Sparkle x={318} y={96} s={0.6} />
        <g fill="#E79AA6"><circle cx="74" cy="330" r="3" /><circle cx="330" cy="360" r="2.5" /><circle cx="96" cy="190" r="2" /></g>
      </svg>

      <header className="relative flex h-[60px] items-center justify-between">
        <Brand className="text-lg" />
        <span className="rounded-full bg-pink-bg px-3 py-1.5 text-xs font-bold text-pink-text">무료로 시작</span>
      </header>

      <div className="relative h-[360px]">
        <p className="absolute left-1/2 top-[92px] -translate-x-1/2 whitespace-nowrap rounded-[18px] border border-line bg-white px-3.5 py-2.5 text-sm font-medium">
          어흥~ 오늘은 뭐가 궁금해?
        </p>
        <Character who="dal" size={215} priority className="absolute -left-2.5 bottom-0" />
        <Character who="byeol" size={215} priority className="absolute -right-2.5 bottom-0" />
      </div>

      <div className="relative mt-2 flex flex-col items-center gap-3 text-center">
        <h1 className="font-serif text-[28px] font-bold leading-[1.4]">달빛 아래서<br />네 사주 읽어줄게!</h1>
        <p className="text-[15px] leading-relaxed text-sub">
          일이랑 돈 고민은 별범이가, 연애랑 사람 고민은 달범이가 콕콕 짚어줄게
        </p>
      </div>

      <div className="flex-1" />

      <div className="mt-8" />
      <XmasBanner />
      <nav className="relative flex flex-col gap-2.5">
        <Link href="/input" className={btn.primary}>사주 보러 가기</Link>
        <Link href="/compat" className={btn.secondary}><Heart />그 사람이랑 궁합도 볼래!</Link>
      </nav>
    </Screen>
  );
}
