import { BackButton, BackLink, Character } from "@/components/ui";

/** back: 주소면 링크, 함수면 같은 페이지 안에서 되돌리는 버튼 */
export function InputHeader({ back, step, title, sub }: {
  back: string | (() => void); step?: string; title: string; sub: string;
}) {
  return (
    <>
      <div className="flex h-[60px] items-center gap-2">
        {typeof back === "string" ? <BackLink href={back} /> : <BackButton onClick={back} />}
        {step && (
          <>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><div className="h-full w-1/2 rounded-full bg-pink" /></div>
            <div className="w-7 text-right text-xs text-sub">{step}</div>
          </>
        )}
      </div>
      <div className="mb-6 mt-3 flex items-end gap-2.5">
        <Character who="dal" size={88} alt="달범이" className="shrink-0" />
        <div className="mb-3.5 flex flex-1 flex-col gap-1 rounded-[18px_18px_18px_4px] border border-line bg-white px-3.5 py-3">
          <h1 className="font-serif text-[19px] font-bold leading-[1.4]">{title}</h1>
          <p className="text-[13px] leading-normal text-sub">{sub}</p>
        </div>
      </div>
    </>
  );
}
