/**
 * Web3 Judge - Red Flag Detector
 * Binary detection of critical issues
 */

import { Claims, EvaluationScores, RedFlag, RedFlagType } from '../core/types';

/**
 * Detect red flags from claims and scores
 */
export function detectRedFlags(claims: Claims, scores: EvaluationScores): RedFlag[] {
    const flags: RedFlag[] = [];

    // Web3 not necessary (score < 30)
    if (scores.web3_necessity < 30) {
        flags.push({
            type: 'web3_not_necessary',
            severity: 'warning',
            description: 'Blockchain/Web3 does not appear necessary for this use case. Consider if traditional infrastructure would be more efficient.'
        });
    }

    // Guaranteed profit claim
    if (claims.promises_guaranteed_profit) {
        flags.push({
            type: 'guaranteed_profit_claim',
            severity: 'critical',
            description: 'Claims of guaranteed profits are a major red flag and likely illegal in most jurisdictions.'
        });
    }

    // RWA without legal structure
    if (claims.uses_rwa_without_legal_structure) {
        flags.push({
            type: 'unclear_rwa_legality',
            severity: 'critical',
            description: 'Real World Asset tokenization without clear legal structure (SPV, securities compliance, etc.).'
        });
    }

    // Anonymous team with custodial funds
    if (claims.team_is_anonymous && claims.smart_contract_controls_funds) {
        flags.push({
            type: 'custodial_anonymous_team',
            severity: 'critical',
            description: 'Anonymous team controlling user funds is a major trust and security risk.'
        });
    }

    // No real problem
    if (!claims.has_real_problem && scores.use_case < 40) {
        flags.push({
            type: 'no_real_problem',
            severity: 'warning',
            description: 'No clear problem being solved. Solution looking for a problem.'
        });
    }

    // Buzzword overload
    if (claims.is_buzzword_heavy) {
        flags.push({
            type: 'buzzword_overload',
            severity: 'warning',
            description: `Excessive buzzwords detected: ${claims.buzzwords_detected.join(', ')}. Substance unclear.`
        });
    }

    // Centralized control
    if (claims.has_centralized_admin_key && claims.smart_contract_controls_funds) {
        flags.push({
            type: 'centralized_control',
            severity: 'warning',
            description: 'Centralized admin key with fund control. Users trust the team, not the code.'
        });
    }

    // Poor ecosystem fit
    if (!claims.network_specific && scores.ecosystem_fit < 30) {
        flags.push({
            type: 'poor_ecosystem_fit',
            severity: 'warning',
            description: 'Project lacks specific network alignment or technical integration. Substance of the infrastucture layer is unclear.'
        });
    }

    return flags;
}

/**
 * Check if any critical flags exist
 */
export function hasCriticalFlags(flags: RedFlag[]): boolean {
    return flags.some(f => f.severity === 'critical');
}

/**
 * Get flags by severity
 */
export function getFlagsBySeverity(flags: RedFlag[], severity: 'warning' | 'critical'): RedFlag[] {
    return flags.filter(f => f.severity === severity);
}

/**
 * Format flags for display
 */
export function formatFlags(flags: RedFlag[]): string {
    if (flags.length === 0) {
        return 'No red flags detected.';
    }

    const critical = getFlagsBySeverity(flags, 'critical');
    const warnings = getFlagsBySeverity(flags, 'warning');

    let output = '';

    if (critical.length > 0) {
        output += '🚨 CRITICAL FLAGS:\n';
        critical.forEach(f => {
            output += `  • ${f.description}\n`;
        });
    }

    if (warnings.length > 0) {
        output += '⚠️ WARNINGS:\n';
        warnings.forEach(f => {
            output += `  • ${f.description}\n`;
        });
    }

    return output.trim();
}
