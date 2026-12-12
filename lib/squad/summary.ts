import { SAMPLE_EXPERIENCES } from "@/data/experiences";
import {
  ADVENTURE_PLAY_META,
  BUDGET_TIERS,
  COMFORT_GUARDRAILS,
  WEEKEND_OPTIONS,
} from "@/data/squadGames";
import type { ComputedSquadSummary, SquadRoom, SwipeChoice } from "@/types/squad";

const SWIPE_SCORE: Record<SwipeChoice, number> = {
  dream: 100,
  send: 88,
  maybe: 48,
  bail: 0,
};

export function computeSquadSummary(room: SquadRoom): ComputedSquadSummary {
  const memberIds = room.members.map((m) => m.id);
  const totalMembers = Math.max(memberIds.length, 1);

  // 1. Adventure Swipe Matches
  const topAdventures = SAMPLE_EXPERIENCES.map((exp) => {
    let scoreSum = 0;
    let totalVotes = 0;
    let sendCount = 0;
    let dreamCount = 0;
    let bailCount = 0;

    for (const mId of memberIds) {
      const choice = room.swipes[mId]?.[exp.id];
      if (!choice) continue;
      totalVotes += 1;
      scoreSum += SWIPE_SCORE[choice];
      if (choice === "send") sendCount += 1;
      if (choice === "dream") dreamCount += 1;
      if (choice === "bail") bailCount += 1;
    }

    const matchPercent = totalVotes > 0 ? Math.round(scoreSum / totalVotes) : 0;
    const meta = ADVENTURE_PLAY_META[exp.id];

    return {
      experienceId: exp.id,
      name: exp.name,
      category: exp.category,
      imageUrl: exp.imageUrl,
      emoji: meta?.emoji ?? "🏔️",
      matchPercent,
      sendCount,
      dreamCount,
      bailCount,
      totalVotes,
    };
  }).sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
    if (b.dreamCount !== a.dreamCount) return b.dreamCount - a.dreamCount;
    return b.totalVotes - a.totalVotes;
  });

  // Winning adventure
  let winningAdventure: ComputedSquadSummary["winningAdventure"];
  if (room.lastSpin) {
    const exp = SAMPLE_EXPERIENCES.find((e) => e.id === room.lastSpin?.experienceId);
    const matched = topAdventures.find((a) => a.experienceId === room.lastSpin?.experienceId);
    const meta = ADVENTURE_PLAY_META[room.lastSpin.experienceId];
    winningAdventure = {
      experienceId: room.lastSpin.experienceId,
      name: room.lastSpin.experienceName,
      emoji: matched?.emoji ?? meta?.emoji ?? "🎡",
      imageUrl: exp?.imageUrl ?? SAMPLE_EXPERIENCES[0].imageUrl,
      lockPriceHint: meta?.lockPriceHint ?? "10% slot lock · Pay rest at venue",
      matchPercent: matched?.matchPercent || 95,
      source: "wheel",
    };
  } else if (topAdventures[0] && topAdventures[0].totalVotes > 0) {
    const meta = ADVENTURE_PLAY_META[topAdventures[0].experienceId];
    winningAdventure = {
      experienceId: topAdventures[0].experienceId,
      name: topAdventures[0].name,
      emoji: topAdventures[0].emoji,
      imageUrl: topAdventures[0].imageUrl,
      lockPriceHint: meta?.lockPriceHint ?? "10% slot lock · Pay rest at venue",
      matchPercent: topAdventures[0].matchPercent,
      source: "swipe",
    };
  } else {
    const fallback = SAMPLE_EXPERIENCES[1] ?? SAMPLE_EXPERIENCES[0];
    const meta = ADVENTURE_PLAY_META[fallback.id];
    winningAdventure = {
      experienceId: fallback.id,
      name: fallback.name,
      emoji: meta?.emoji ?? "🚣",
      imageUrl: fallback.imageUrl,
      lockPriceHint: meta?.lockPriceHint ?? "10% slot lock · Pay rest at venue",
      matchPercent: 0,
      source: "default",
    };
  }

  // 2. Secret Budget Poker
  const votedBudgets = memberIds.map((id) => room.budgets[id]).filter(Boolean);

  let budgetResult: ComputedSquadSummary["budgetResult"];
  if (votedBudgets.length === 0) {
    budgetResult = {
      votedCount: 0,
      totalMembers,
      sweetSpotLabel: "Not revealed yet",
      sweetSpotRange: "Play Budget Poker",
      lockTodayHint: "Drop cards to reveal 10% lock zone",
      vibeNote: "Pick secretly so nobody gets awkward about adventure spend.",
      isReady: false,
    };
  } else {
    const ranks = votedBudgets.map(
      (tierId) => BUDGET_TIERS.find((t) => t.id === tierId)?.rank ?? 2
    );
    const minRank = Math.min(...ranks);
    const maxRank = Math.max(...ranks);
    const safeTier = BUDGET_TIERS.find((t) => t.rank === minRank) ?? BUDGET_TIERS[1];
    const spread = maxRank - minRank;

    let vibeNote = "Everyone is aligned on the same adventure spend zone! Zero money awkwardness.";
    if (spread === 1) {
      vibeNote = "Super close budgets! Stick near this zone so everyone joins effortlessly.";
    } else if (spread >= 2) {
      vibeNote =
        "Mixed budgets detected — keeping the base adventure in this sweet spot keeps the whole squad in!";
    }

    budgetResult = {
      votedCount: votedBudgets.length,
      totalMembers,
      sweetSpotLabel: safeTier.label,
      sweetSpotRange: safeTier.range,
      lockTodayHint: safeTier.lockTodayHint,
      vibeNote,
      isReady: true,
    };
  }

  // 3. Cold Feet Shield — Anonymous Comfort & Reality Radar
  const comfortMap = room.comfortSignals ?? {};
  let respondedMembers = 0;
  const signalCounts = new Map<string, number>();

  for (const mId of memberIds) {
    const picks = comfortMap[mId] ?? [];
    if (picks.length > 0) respondedMembers += 1;
    for (const sigId of picks) {
      signalCounts.set(sigId, (signalCounts.get(sigId) ?? 0) + 1);
    }
  }

  const signals = COMFORT_GUARDRAILS.map((g) => ({
    id: g.id,
    emoji: g.emoji,
    label: g.label,
    checkAction: g.checkAction,
    count: signalCounts.get(g.id) ?? 0,
    affectsWinningAdventure: g.relevantExperiences.includes(winningAdventure.experienceId),
  }))
    .filter((s) => s.count > 0)
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return Number(b.affectsWinningAdventure) - Number(a.affectsWinningAdventure);
    });

  // 4. Weekend Overlap Heatmap
  const weekendCounts: Record<string, number> = {};
  for (const wk of WEEKEND_OPTIONS) {
    weekendCounts[wk.id] = 0;
  }
  for (const mId of memberIds) {
    const picks = room.weekends[mId] ?? [];
    for (const wkId of picks) {
      weekendCounts[wkId] = (weekendCounts[wkId] ?? 0) + 1;
    }
  }

  const rankedWeekends = WEEKEND_OPTIONS.map((wk) => ({
    ...wk,
    freeCount: weekendCounts[wk.id] ?? 0,
  })).sort((a, b) => b.freeCount - a.freeCount);

  const bestWeekend =
    rankedWeekends[0] && rankedWeekends[0].freeCount > 0
      ? {
          id: rankedWeekends[0].id,
          label: rankedWeekends[0].label,
          sublabel: rankedWeekends[0].sublabel,
          freeCount: rankedWeekends[0].freeCount,
          totalMembers,
        }
      : null;

  const committedCount = room.members.filter((m) => Boolean(m.committedAt)).length;

  return {
    topAdventures,
    winningAdventure,
    budgetResult,
    comfortRadar: {
      respondedMembers,
      totalMembers,
      signals,
    },
    bestWeekend,
    weekendCounts,
    committedCount,
  };
}
