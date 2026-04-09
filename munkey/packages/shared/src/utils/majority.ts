import { MajorityRule } from '../types';

/**
 * BR-3: Majority calculation.
 * Simple majority:     passed = yes > no
 * Two-thirds majority: passed = yes >= ceil((yes + no) * 2/3)
 * Abstentions are NOT counted toward the total.
 */
export interface MajorityResult {
    passed: boolean;
    required: number;
    yesCount: number;
    noCount: number;
    abstainCount: number;
}

export function calculateMajority(
    yesCount: number,
    noCount: number,
    abstainCount: number,
    rule: MajorityRule,
): MajorityResult {
    let passed: boolean;
    let required: number;

    if (rule === 'simple') {
        required = noCount + 1; // need more than no votes
        passed = yesCount > noCount;
    } else {
        // two_thirds
        const votingTotal = yesCount + noCount;
        required = Math.ceil((votingTotal * 2) / 3);
        passed = yesCount >= required;
    }

    return { passed, required, yesCount, noCount, abstainCount };
}
