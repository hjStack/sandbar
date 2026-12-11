// 백엔드 API 호출. 항상 상대경로 /api/... 로 부르고, next.config.ts 의 rewrite 가 백엔드로 넘긴다.

export type Gender = "female" | "male";

export type Birth = {
  year: number;
  month: number;
  day: number;
  lunar?: boolean;
  leapMonth?: boolean;
  hour?: number; // 생략 = 시간 모름
  minute?: number;
  gender?: Gender; // 생략 = 성별 미지정 (love 태그 없음)
};

export type Pillar = { stem: string; branch: string; hanja: string };

export type ChartResult = {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null;
  tags: string[];
};

export type MatchResult = { score: number; tags: string[] };

export type Invite = {
  id: string;
  ownerNickname: string | null;
  status: "PENDING" | "COMPLETED";
  expiresAt: string;
  score: number | null;
  tags: string[] | null;
};

export type XmasResult = {
  year: number;
  score: number;
  bestDay: 24 | 25;
  peakDay: number;
  days: { day: number; level: number }[];
  tags: string[];
};

export type XmasSeason = { year: number; open: boolean; openUntil: string };

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const FALLBACK: Record<number, string> = {
  400: "입력한 정보를 다시 확인해 줘!",
  404: "이 링크를 찾을 수 없어. 주소를 다시 확인해 줘.",
  409: "이미 궁합을 본 링크야.",
  410: "링크가 만료됐어. 새 링크를 받아 줘!",
};

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "서버에 연결이 안 돼. 잠깐 뒤에 다시 해 줘!");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { detail?: string } | null;
    const message =
      body?.detail ?? FALLBACK[res.status] ?? "잠깐 문제가 생겼어. 조금 있다 다시 해 줘!";
    throw new ApiError(res.status, message);
  }
  return (await res.json()) as T;
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
  chart: (birth: Birth) => call<ChartResult>("/api/saju/chart", post(birth)),
  match: (me: Birth, partner: Birth) => call<MatchResult>("/api/saju/match", post({ me, partner })),
  xmas: (birth: Birth) => call<XmasResult>("/api/saju/xmas", post(birth)),
  xmasSeason: () => call<XmasSeason>("/api/saju/xmas/season"),
  createInvite: (me: Birth, nickname?: string) =>
    call<Invite>("/api/invites", post({ me, nickname })),
  getInvite: (id: string) => call<Invite>(`/api/invites/${encodeURIComponent(id)}`),
  acceptInvite: (id: string, partner: Birth) =>
    call<MatchResult>(`/api/invites/${encodeURIComponent(id)}/accept`, post({ partner })),
};
