package com.sandbar.saju.domain;

import java.util.ArrayList;
import java.util.List;

/**
 * 사주 원국. hour == null 이면 시간 모름, gender == null 이면 성별 미지정.
 */
public record Chart(Pillar year, Pillar month, Pillar day, Pillar hour, Gender gender) {

    public List<Pillar> pillars() {
        List<Pillar> list = new ArrayList<>(List.of(year, month, day));
        if (hour != null) list.add(hour);
        return list;
    }

    public List<Branch> branches() {
        return pillars().stream().map(Pillar::branch).toList();
    }

    /** 일지를 뺀 나머지 지지 */
    public List<Branch> branchesExceptDay() {
        List<Branch> list = new ArrayList<>(List.of(year.branch(), month.branch()));
        if (hour != null) list.add(hour.branch());
        return list;
    }
}
