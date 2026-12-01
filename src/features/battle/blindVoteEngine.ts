import type { Store } from '@/shared/types';

export type BlindVoteChoice = 'love' | 'ok' | 'veto';

export interface BlindVoteRanking {
  store: Store;
  score: number;
  loveCount: number;
  okCount: number;
  vetoCount: number;
}

/**
 * 2~5 人傳閱盲投計分器：
 * - 👍 想吃: +2 分
 * - 😐 還行: +1 分
 * - ❌ 絕對不要: -10 分 (強效否決，確保選出所有人的最大公約數)
 */
export function computeBlindVoteRanking(
  candidates: Store[],
  playerVotes: Array<Record<string, BlindVoteChoice>>
): BlindVoteRanking[] {
  const results: BlindVoteRanking[] = candidates.map((store) => {
    let loveCount = 0;
    let okCount = 0;
    let vetoCount = 0;

    for (const votes of playerVotes) {
      const choice = votes[store.id];
      if (choice === 'love') loveCount++;
      else if (choice === 'ok') okCount++;
      else if (choice === 'veto') vetoCount++;
    }

    const score = loveCount * 2 + okCount - vetoCount * 10;
    return { store, score, loveCount, okCount, vetoCount };
  });

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.loveCount !== a.loveCount) return b.loveCount - a.loveCount;
    return b.store.rating - a.store.rating;
  });
}
