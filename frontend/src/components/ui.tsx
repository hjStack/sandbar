import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** 모바일 한 화면. 데스크톱에서는 가운데 430px 폭 */
export function Screen({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <main className={`relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden px-5 pb-7 ${className}`}>
      {children}
    </main>
  );
}

const backClass = "-ml-2.5 flex size-11 items-center justify-center";
const BackIcon = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
);

export function BackLink({ href }: { href: string }) {
  return <Link href={href} aria-label="뒤로" className={backClass}><BackIcon /></Link>;
}

/** 주소는 그대로 두고 화면 상태만 되돌릴 때 */
export function BackButton({ onClick }: { onClick: () => void }) {
  return <button type="button" onClick={onClick} aria-label="뒤로" className={backClass}><BackIcon /></button>;
}

export function Brand({ className = "" }: { className?: string }) {
  return <div className={`font-serif text-[17px] font-bold ${className}`}>달범당</div>;
}

type Who = "dal" | "byeol";
const CHAR = {
  dal: { src: "/characters/dalbeom.png", alt: "족두리를 쓴 달범이" },
  byeol: { src: "/characters/byeolbeom.png", alt: "갓을 쓴 별범이" },
};

export function Character({ who, size, className = "", alt, priority }: {
  who: Who; size: number; className?: string; alt?: string; priority?: boolean;
}) {
  const c = CHAR[who];
  return (
    <Image src={c.src} alt={alt ?? c.alt} width={size} height={size} priority={priority}
      className={`object-contain ${className}`} style={{ width: size, height: size }} />
  );
}

export const btn = {
  primary:
    "flex h-14 w-full items-center justify-center rounded-[18px] bg-navy text-base font-bold text-cream transition hover:brightness-110 disabled:opacity-60",
  secondary:
    "flex h-[52px] w-full items-center justify-center gap-2 rounded-[18px] border border-line bg-white text-[15px] font-medium text-ink transition hover:bg-field",
};

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl bg-white p-5 ${className}`}>{children}</section>;
}

export function Heart({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className={className}
      fill="#E79AA6" stroke="#C86A7C" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </svg>
  );
}

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 5l7 7-7 7" /></svg>
  );
}

/** 반짝이 별 장식 */
export function Sparkle({ x, y, s = 1, fill = "#D9B45E", className }: {
  x: number; y: number; s?: number; fill?: string; className?: string;
}) {
  return (
    <path className={className} fill={fill}
      d={`M${x} ${y} l${3 * s} ${8 * s} ${8 * s} ${3 * s} ${-8 * s} ${3 * s} ${-3 * s} ${8 * s} ${-3 * s} ${-8 * s} ${-8 * s} ${-3 * s} ${8 * s} ${-3 * s} z`} />
  );
}

export function ErrorBox({ message }: { message: string }) {
  return <p role="alert" className="rounded-2xl bg-pink-bg px-4 py-3 text-sm text-pink-text">{message}</p>;
}
