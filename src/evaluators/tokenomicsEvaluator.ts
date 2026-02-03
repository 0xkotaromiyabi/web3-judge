/**
 * Web3 Judge - Tokenomics Evaluator
 * Analyzes token utility and economic design
 */

import { Claims } from '../core/types';

export interface TokenomicsResult {
    score: number;
    analysis: string;
    positives: string[];
    negatives: string[];
}

/**
 * Evaluate tokenomics design
 * Score: 0-100
 */
export function evaluateTokenomics(claims: Claims): TokenomicsResult {
    let score = 50; // Start neutral
    const positives: string[] = [];
    const negatives: string[] = [];

    // No token = neutral (not all projects need tokens)
    if (!claims.has_token) {
        return {
            score: 60,
            analysis: 'No token mentioned. Not all projects need a token - this could be a positive if the use case doesn\'t require one.',
            positives: ['No unnecessary tokenization'],
            negatives: []
        };
    }

    // Token has utility (+30 / -30)
    if (claims.token_has_utility) {
        score += 30;
        positives.push('Token has defined utility');
        if (claims.token_utility_description !== 'Utility not clearly defined') {
            positives.push(`Utility: ${claims.token_utility_description.substring(0, 100)}`);
        }
    } else {
        score -= 30;
        negatives.push('Token utility not clearly defined');
    }

    // Token linked to value flow (+30)
    if (claims.token_linked_to_value_flow) {
        score += 30;
        positives.push('Token linked to protocol value flow (fees, revenue, burns)');
    } else {
        score -= 10;
        negatives.push('Token not linked to value accrual');
    }

    // Token only for speculation (-40)
    if (claims.token_only_for_speculation) {
        score -= 40;
        negatives.push('Token appears to be primarily for speculation');
    }

    // Incentive alignment (+20)
    if (claims.has_incentive_alignment) {
        score += 20;
        positives.push('Incentives aligned between stakeholders');
    }

    // Infinite inflation (-20)
    if (claims.has_infinite_inflation) {
        score -= 20;
        negatives.push('Unlimited token supply / high inflation');
    }

    // Governance-only token (minor negative)
    if (claims.token_has_utility &&
        claims.token_utility_description.toLowerCase().includes('governance') &&
        !claims.token_linked_to_value_flow) {
        score -= 15;
        negatives.push('Governance-only token without value accrual');
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    const analysis = generateTokenomicsAnalysis(claims, score, positives, negatives);

    return { score, analysis, positives, negatives };
}

function generateTokenomicsAnalysis(
    claims: Claims,
    score: number,
    positives: string[],
    negatives: string[]
): string {
    let analysis = '';

    if (score >= 75) {
        analysis = 'Strong tokenomics design with clear utility and value linkage. ';
    } else if (score >= 50) {
        analysis = 'Tokenomics needs refinement. Consider strengthening utility or value accrual. ';
    } else if (score >= 30) {
        analysis = 'Weak tokenomics. Token may not be necessary or needs redesign. ';
    } else {
        analysis = 'Poor tokenomics design. Token appears speculative without real utility. ';
    }

    if (claims.token_only_for_speculation) {
        analysis += 'WARNING: Speculative token design may face regulatory scrutiny. ';
    }

    return analysis.trim();
}
