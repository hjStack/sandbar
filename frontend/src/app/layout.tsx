import type { Metadata, Viewport } from "next";
import { Gowun_Batang, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

// 한글 글리프는 구글이 글자 범위별로 쪼개서 주므로 preload 는 끈다
const batang = Gowun_Batang({ weight: ["400", "700"], variable: "--font-batang", preload: false });
const noto = Noto_Sans_KR({ weight: ["400", "500", "700"], variable: "--font-noto", preload: false });

export const metadata: Metadata = {
  title: "달범당 · 달빛 아래 사주집",
  description: "달범이랑 별범이가 네 사주 읽어줄게! 무료 연애 사주 · 궁합",
};

export const viewport: Viewport = { themeColor: "#F3ECF7" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${batang.variable} ${noto.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
