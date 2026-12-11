/** 폰이면 공유 창, 아니면 클립보드 복사 */
export async function shareOrCopy(url: string, text: string): Promise<"shared" | "copied" | "failed" | "cancelled"> {
  if (navigator.share) {
    try {
      await navigator.share({ title: "달범당 궁합", text, url });
      return "shared";
    } catch (e) {
      // 사용자가 공유 창을 닫은 것: 아무 문구도 띄우지 않는다
      if (e instanceof DOMException && e.name === "AbortError") return "cancelled";
    }
  }
  return copyLink(url);
}

export async function copyLink(url: string): Promise<"copied" | "failed"> {
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}
