/**
 * Web3 Judge - Security Evaluator
 * Analyzes security practices and trust assumptions
 */

import { Claims } from '../core/types';

export interface SecurityResult {
    score: number;
    analysis: string;
    positives: string[];
    negatives: string[];
}

/**
 * Evaluate security and trust
 * Score: 0-100
 */
export function evaluateSecurity(claims: Claims): SecurityResult {
    let score = 50; // Start neutral
    const positives: string[] = [];
    const negatives: string[] = [];

    // Smart contract controls funds
    if (claims.smart_contract_controls_funds) {
        // Audit mention (+20 / -20)
        if (claims.mentions_audit) {
            score += 20;
            positives.push('Security audit mentioned');
        } else {
            score -= 20;
            negatives.push('No audit mentioned for fund-controlling contracts');
        }
    }

    // Centralized admin key (-20)
    if (claims.has_centralized_admin_key) {
        score -= 20;
        negatives.push('Centralized admin/owner key');
    } else if (claims.smart_contract_controls_funds) {
        score += 10;
        positives.push('No centralized control keys mentioned');
    }

    // Upgradeability without timelock (-15)
    if (claims.has_upgradeability_without_timelock) {
        score -= 15;
        negatives.push('Upgradeable contracts without timelock');
    }

    // Oracle usage
    if (claims.uses_oracle) {
        if (claims.oracle_is_decentralized) {
            score += 15;
            positives.push('Uses decentralized oracle (Pyth, Chainlink, Switchboard)');
        } else {
            score -= 15;
            negatives.push('Uses oracle but decentralization not specified');
        }
    }

    // Anonymous team with custodial funds (major red flag)
    if (claims.team_is_anonymous && claims.smart_contract_controls_funds) {
        score -= 30;
        negatives.push('CRITICAL: Anonymous team controls user funds');
    }

    // Network-specific security considerations
    if (claims.network_specific) {
        if (claims.uses_ecosystem_features.includes('anchor')) {
            score += 5;
            positives.push('Uses Anchor framework (safety-focused Solana programming)');
        }
        if (claims.mentions_ecosystem_protocols.includes('pyth') || claims.mentions_ecosystem_protocols.includes('chainlink')) {
            score += 5;
            positives.push('Uses decentralized price feeds (Pyth/Chainlink)');
        }
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    const analysis = generateSecurityAnalysis(claims, score, positives, negatives);

    return { score, analysis, positives, negatives };
}

function generateSecurityAnalysis(
    claims: Claims,
    score: number,
    positives: string[],
    negatives: string[]
): string {
    let analysis = '';

    if (score >= 75) {
        analysis = 'Good security practices indicated. Audit and decentralized components mentioned. ';
    } else if (score >= 50) {
        analysis = 'Security practices need attention. Consider adding audit and reducing centralization. ';
    } else if (score >= 30) {
        analysis = 'Significant security concerns. Centralization or lack of audits noted. ';
    } else {
        analysis = 'CRITICAL security issues. Anonymous team, centralized control, or unaudited fund management. ';
    }

    if (claims.smart_contract_controls_funds && !claims.mentions_audit) {
        analysis += 'RECOMMENDATION: Get security audit before handling user funds. ';
    }

    if (claims.has_centralized_admin_key) {
        analysis += 'Consider implementing timelock or multisig for admin functions. ';
    }

    return analysis.trim();
}
