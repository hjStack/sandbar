import { Suspense } from "react";
import { InviteFlow } from "./InviteFlow";

// 초대 id 는 요청 때만 알 수 있어서(cacheComponents) params 읽는 부분을 Suspense 로 감싼다
export default function MatchPage({ params }: PageProps<"/match/[id]">) {
  return (
    <Suspense fallback={null}>
      <Flow params={params} />
    </Suspense>
  );
}

async function Flow({ params }: { params: PageProps<"/match/[id]">["params"] }) {
  const { id } = await params;
  return <InviteFlow id={id} />;
}
