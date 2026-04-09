/**
 * BR-2: Quorum calculation.
 * quorumThreshold = ceil(totalDelegates * 2/3)
 * quorumMet = (present + presentAndVoting) >= threshold
 */
export interface QuorumResult {
    met: boolean;
    threshold: number;
    count: number;
    total: number;
}

export function calculateQuorum(
    totalDelegates: number,
    presentCount: number,
    presentAndVotingCount: number,
): QuorumResult {
    const threshold = Math.ceil((totalDelegates * 2) / 3);
    const count = presentCount + presentAndVotingCount;
    return {
        met: count >= threshold,
        threshold,
        count,
        total: totalDelegates,
    };
}
