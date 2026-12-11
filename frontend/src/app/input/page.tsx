"use client";

import { useRouter } from "next/navigation";
import { InputHeader } from "@/components/InputHeader";
import { ProfileForm } from "@/components/ProfileForm";
import { Screen } from "@/components/ui";
import { saveProfile, useProfile } from "@/lib/profile";

// 02 생년월일 입력 → 저장 후 /result
export default function InputPage() {
  const router = useRouter();
  const { ready, profile } = useProfile();

  return (
    <Screen>
      {ready && (
        <ProfileForm
          initial={profile}
          submitLabel="사주책 펼쳐줘!"
          header={<InputHeader back="/" step="1/2" title="언제 태어났는지 알려줄래?" sub="정확할수록 더 잘 보여! 풀이에만 쓸게, 약속~" />}
          onSubmit={(p) => {
            saveProfile(p);
            router.push("/result");
          }}
        />
      )}
    </Screen>
  );
}
