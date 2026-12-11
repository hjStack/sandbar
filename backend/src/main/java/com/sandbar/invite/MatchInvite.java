package com.sandbar.invite;

import com.sandbar.saju.domain.Chart;
import com.sandbar.saju.domain.Gender;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;

/**
 * 궁합 초대 링크. owner = 링크를 만든 사람, partner = 링크로 들어와 입력한 사람.
 * 한 링크는 한 번만 완료된다. 완료 후 링크를 열면 결과를 보여 준다.
 */
@Entity
@Table(name = "match_invite")
public class MatchInvite {

    @Id
    @Column(length = 16)
    private String id;

    /** 초대 화면에 보여 줄 이름 (예: "민지가 궁합 보자고 했어!") */
    @Column(length = 20)
    private String ownerNickname;

    @Column(nullable = false, length = 20)
    private String ownerPillars;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender ownerGender;

    @Column(length = 20)
    private String partnerPillars;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender partnerGender;

    private Integer score;

    /** 궁합 태그, 쉼표로 구분 (예: "match.igive,match.stemHap") */
    @Column(length = 200)
    private String matchTags;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant expiresAt;

    private Instant completedAt;

    /**
     * 두 사람이 동시에 수락하는 경우를 막는 낙관적 락.
     * Long(래퍼)이어야 Spring Data가 null 로 새 엔티티를 판별해 merge(SELECT+INSERT) 대신 persist 한다.
     */
    @Version
    private Long version;

    protected MatchInvite() {}

    MatchInvite(String id, String ownerNickname, Chart owner, Instant now, Instant expiresAt) {
        this.id = id;
        this.ownerNickname = ownerNickname;
        this.ownerPillars = ChartCodec.encode(owner);
        this.ownerGender = owner.gender();
        this.createdAt = now;
        this.expiresAt = expiresAt;
    }

    void complete(Chart partner, int score, List<String> tags, Instant now) {
        if (isCompleted()) throw new InviteException.AlreadyCompleted();
        this.partnerPillars = ChartCodec.encode(partner);
        this.partnerGender = partner.gender();
        this.score = score;
        this.matchTags = String.join(",", tags);
        this.completedAt = now;
    }

    public boolean isCompleted() { return completedAt != null; }
    public boolean isExpired(Instant now) { return !isCompleted() && now.isAfter(expiresAt); }

    public String getId() { return id; }
    public String getOwnerNickname() { return ownerNickname; }
    public Chart getOwnerChart() { return ChartCodec.decode(ownerPillars, ownerGender); }
    public Integer getScore() { return score; }
    public List<String> getMatchTags() {
        return matchTags == null || matchTags.isEmpty() ? List.of() : Arrays.asList(matchTags.split(","));
    }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getCompletedAt() { return completedAt; }
}
