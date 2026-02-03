/**
 * Web3 Judge - Web3 Necessity Evaluator
 * Determines if blockchain is actually needed for the idea
 */

import { Claims } from '../core/types';

export interface Web3NecessityResult {
    score: number;
    analysis: string;
    positives: string[];
    negatives: string[];
}

/**
 * Evaluate Web3 necessity
 * Score: 0-100
 * 
 * This is the KEY evaluator - many projects don't actually need blockchain
 */
export function evaluateWeb3Necessity(claims: Claims): Web3NecessityResult {
    let score = 50; // Start neutral
    const positives: string[] = [];
    const negatives: string[] = [];

    // Trustless interaction requirement (+30)
    if (claims.requires_trustless) {
        score += 30;
        positives.push('Requires trustless/trust-minimized interaction');
    }

    // Asset ownership requirement (+25)
    if (claims.requires_asset_ownership) {
        score += 25;
        positives.push('Requires true asset ownership');
    }

    // Permissionless access (+20)
    if (claims.requires_permissionless) {
        score += 20;
        positives.push('Requires permissionless access');
    }

    // Can run on Web2 penalty (-40)
    if (claims.can_run_on_web2) {
        score -= 40;
        negatives.push('Could be built on Web2 without blockchain');
    }

    // Blockchain only for token penalty (-30)
    if (claims.blockchain_only_for_token) {
        score -= 30;
        negatives.push('Blockchain only used for token, not core logic');
    }

    // Public verifiable state (+15)
    if (claims.has_public_verifiable_state) {
        score += 15;
        positives.push('Uses on-chain verifiable state');
    } else if (!claims.can_run_on_web2) {
        score -= 10;
        negatives.push('No public verifiable state mentioned');
    }

    // Smart contract controls funds (indicates real Web3 need) (+10)
    if (claims.smart_contract_controls_funds) {
        score += 10;
        positives.push('Smart contracts manage funds/assets');
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    const analysis = generateWeb3Analysis(claims, score, positives, negatives);

    return { score, analysis, positives, negatives };
}

function generateWeb3Analysis(
    claims: Claims,
    score: number,
    positives: string[],
    negatives: string[]
): string {
    let analysis = '';

    if (score >= 75) {
        analysis = 'Strong Web3 necessity. Blockchain provides clear value for trustless interactions and asset ownership. ';
    } else if (score >= 50) {
        analysis = 'Moderate Web3 justification. Some blockchain features utilized but could be optimized. ';
    } else if (score >= 30) {
        analysis = 'Weak Web3 necessity. Consider whether blockchain is the right solution. ';
    } else {
        analysis = 'Web3 NOT necessary. This could likely be built more efficiently on traditional infrastructure. ';
    }

    // Red flag for "transparency" without verifiable state
    if (claims.can_run_on_web2 && !claims.has_public_verifiable_state) {
        analysis += 'RED FLAG: Claims blockchain for "transparency" but no public verifiable state. ';
    }

    return analysis.trim();
}
