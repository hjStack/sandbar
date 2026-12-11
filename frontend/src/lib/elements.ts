// 화면 색칠용 오행 표. 사주 계산 자체는 백엔드가 하고, 여기는 받은 글자를 색·개수로 보여 주기만 한다.
import type { ChartResult, Pillar } from "@/lib/api";

export type Element = "wood" | "fire" | "earth" | "metal" | "water";
export const ELEMENTS: Element[] = ["wood", "fire", "earth", "metal", "water"];

export const ELEMENT_KO: Record<Element, string> = { wood: "목", fire: "화", earth: "토", metal: "금", water: "수" };
export const ELEMENT_COLOR: Record<Element, string> = {
  wood: "#4E8A62", fire: "#C8584A", earth: "#9A6E16", metal: "#7D776C", water: "#3F64AE",
};
export const ELEMENT_TINT: Record<Element, string> = {
  wood: "#E6F1E9", fire: "#FBE6E2", earth: "#F7EED9", metal: "#F0EEEA", water: "#E4ECF8",
};

const STEM: Record<string, Element> = {
  gap: "wood", eul: "wood", byeong: "fire", jeong: "fire", mu: "earth",
  gi: "earth", gyeong: "metal", sin: "metal", im: "water", gye: "water",
};
const BRANCH: Record<string, Element> = {
  in: "wood", myo: "wood", sa: "fire", o: "fire", jin: "earth", sul: "earth",
  chuk: "earth", mi: "earth", sin: "metal", yu: "metal", hae: "water", ja: "water",
};

export const stemElement = (key: string) => STEM[key];
export const branchElement = (key: string) => BRANCH[key];

export function pillarsOf(c: ChartResult): Pillar[] {
  return [c.year, c.month, c.day, c.hour].filter((p): p is Pillar => p != null);
}

/** 원국 글자(6~8자)의 오행 개수 */
export function countElements(c: ChartResult): Record<Element, number> {
  const n: Record<Element, number> = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  for (const p of pillarsOf(c)) {
    n[STEM[p.stem]]++;
    n[BRANCH[p.branch]]++;
  }
  return n;
}
