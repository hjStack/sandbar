// 백엔드 태그("day.gap", "sinsal.dohwa" …) → saju-copy.ko.json 문구.
import copy from "@/content/saju-copy.ko.json";

export type CopyEntry = {
  name?: string;
  emoji?: string;
  symbol?: string;
  title?: string;
  text?: string;
  style?: string;
  attraction?: string;
  caution?: string;
};

/** 태그 하나를 문구로. 모르는 태그는 undefined (화면에서 조용히 건너뜀) */
export function lookup(tag: string): CopyEntry | undefined {
  const [section, key] = tag.split(".");
  const group = (copy as unknown as Record<string, Record<string, CopyEntry> | undefined>)[section];
  const entry = group?.[key];
  return entry && typeof entry === "object" && !Array.isArray(entry) ? entry : undefined;
}

export function matchSummary(score: number): { title: string; text: string } {
  const s = copy.match.summary.find((x) => score >= x.min && score <= x.max) ?? copy.match.summary.at(-1)!;
  return { title: s.title, text: s.text };
}

export const elementCopy = copy.elements;

export const common = copy.common;

export const xmasCopy = copy.xmas;

type Keyed<T> = Record<string, T>;
/** "xmas.vibe.hap" 같은 태그 목록에서 그룹 값(hap)을 꺼낸다 */
export function tagValue(tags: string[], group: string): string | undefined {
  return tags.find((t) => t.startsWith(`${group}.`))?.slice(group.length + 1);
}
export function pick<T>(table: Keyed<T>, key: string | undefined): T | undefined {
  return key ? table[key] : undefined;
}
