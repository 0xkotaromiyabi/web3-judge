/**
 * Web3 Judge - Recommendations Generator
 * Generates actionable improvement suggestions
 */

import { Claims, EvaluationScores, RedFlag } from '../core/types';

export interface Recommendation {
    category: 'use_case' | 'web3' | 'tokenomics' | 'security' | 'ecosystem' | 'general';
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
}

/**
 * Generate recommendations based on scores and flags
 */
export function generateRecommendations(
    claims: Claims,
    scores: EvaluationScores,
    flags: RedFlag[]
): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Use Case recommendations
    if (scores.use_case < 60) {
        if (!claims.has_real_problem) {
            recommendations.push({
                category: 'use_case',
                priority: 'high',
                title: 'Define the Problem Clearly',
                description: 'Articulate a specific problem your solution addresses. Avoid vague statements. What pain point exists today that you are solving?'
            });
        }

        if (!claims.has_clear_user) {
            recommendations.push({
                category: 'use_case',
                priority: 'high',
                title: 'Identify Target Users',
                description: 'Specify who will use this product. "Everyone" is not a target market. Be specific about your initial user segment.'
            });
        }

        if (!claims.has_measurable_benefit) {
            recommendations.push({
                category: 'use_case',
                priority: 'medium',
                title: 'Quantify Benefits',
                description: 'Provide measurable benefits (e.g., "3x faster", "50% cheaper", "eliminates 3 steps"). Vague claims are unconvincing.'
            });
        }
    }

    // Web3 necessity recommendations
    if (scores.web3_necessity < 60) {
        if (claims.can_run_on_web2) {
            recommendations.push({
                category: 'web3',
                priority: 'high',
                title: 'Justify Blockchain Usage',
                description: 'Explain why this cannot be built on traditional infrastructure. What specific blockchain properties (trustlessness, ownership, permissionlessness) are required?'
            });
        }

        if (claims.blockchain_only_for_token) {
            recommendations.push({
                category: 'web3',
                priority: 'high',
                title: 'Move Logic On-Chain or Remove Token',
                description: 'If blockchain is only used for the token, either move core logic on-chain or reconsider if a token is needed at all.'
            });
        }

        if (!claims.has_public_verifiable_state) {
            recommendations.push({
                category: 'web3',
                priority: 'medium',
                title: 'Add On-Chain Verifiability',
                description: 'If claiming transparency, implement public verifiable state on-chain. Users should be able to verify claims independently.'
            });
        }
    }

    // Tokenomics recommendations
    if (scores.tokenomics < 60 && claims.has_token) {
        if (!claims.token_has_utility) {
            recommendations.push({
                category: 'tokenomics',
                priority: 'high',
                title: 'Define Token Utility',
                description: 'Explain what the token is used for beyond governance. Access, fees, staking, or other concrete utility mechanisms.'
            });
        }

        if (!claims.token_linked_to_value_flow) {
            recommendations.push({
                category: 'tokenomics',
                priority: 'medium',
                title: 'Link Token to Value Flow',
                description: 'Connect token to protocol economics (fee distribution, buybacks, burns). Governance-only tokens often fail.'
            });
        }

        if (claims.token_only_for_speculation) {
            recommendations.push({
                category: 'tokenomics',
                priority: 'high',
                title: 'Redesign Token Economics',
                description: 'Current token design appears speculative. Redesign to provide real utility and align incentives with protocol success.'
            });
        }
    }

    // Security recommendations
    if (scores.security < 60) {
        if (claims.smart_contract_controls_funds && !claims.mentions_audit) {
            recommendations.push({
                category: 'security',
                priority: 'high',
                title: 'Get Security Audit',
                description: 'Before handling user funds, get an audit from a reputable firm (OtterSec, Trail of Bits, Halborn, etc.).'
            });
        }

        if (claims.has_centralized_admin_key) {
            recommendations.push({
                category: 'security',
                priority: 'medium',
                title: 'Implement Timelock or Multisig',
                description: 'Add timelock delays or multisig requirements for admin functions. Users need time to exit if conditions change.'
            });
        }

        if (claims.uses_oracle && !claims.oracle_is_decentralized) {
            recommendations.push({
                category: 'security',
                priority: 'medium',
                title: 'Use Decentralized Oracle',
                description: 'Use Pyth, Switchboard, or Chainlink for price feeds instead of centralized sources.'
            });
        }
    }

    // Ecosystem fit recommendations
    if (scores.ecosystem_fit < 60) {
        if (claims.network_specific && claims.uses_ecosystem_features.length === 0) {
            recommendations.push({
                category: 'ecosystem',
                priority: 'medium',
                title: 'Integrate Ecosystem Primitives',
                description: 'Leverage existing network infrastructure: Uniswap/Jupiter for swaps, Pyth/Chainlink for prices, Metaplex for NFTs, Oracles for state.'
            });
        }

        if (!claims.network_specific) {
            recommendations.push({
                category: 'ecosystem',
                priority: 'high',
                title: 'Specify Infrastructure Integration',
                description: 'Clearly describe how your project uses specific network features or protocol stacks. What unique properties of your chosen chain are you leveraging?'
            });
        }
    }

    // Red flag specific recommendations
    for (const flag of flags) {
        if (flag.type === 'guaranteed_profit_claim') {
            recommendations.push({
                category: 'general',
                priority: 'high',
                title: 'Remove Guaranteed Profit Claims',
                description: 'Never promise guaranteed returns. This is likely illegal and destroys credibility. Focus on mechanism design, not returns.'
            });
        }

        if (flag.type === 'unclear_rwa_legality') {
            recommendations.push({
                category: 'general',
                priority: 'high',
                title: 'Add Legal Framework for RWA',
                description: 'Real World Asset tokenization requires legal structure (SPV, securities exemption, jurisdiction). Consult legal counsel.'
            });
        }
    }

    // Sort by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return recommendations;
}

/**
 * Format recommendations for display
 */
export function formatRecommendations(recommendations: Recommendation[]): string {
    if (recommendations.length === 0) {
        return 'No specific recommendations. Project looks solid!';
    }

    let output = 'RECOMMENDATIONS:\n\n';

    const byPriority = {
        high: recommendations.filter(r => r.priority === 'high'),
        medium: recommendations.filter(r => r.priority === 'medium'),
        low: recommendations.filter(r => r.priority === 'low')
    };

    if (byPriority.high.length > 0) {
        output += '🔴 HIGH PRIORITY:\n';
        byPriority.high.forEach((r, i) => {
            output += `${i + 1}. ${r.title}\n   ${r.description}\n\n`;
        });
    }

    if (byPriority.medium.length > 0) {
        output += '🟡 MEDIUM PRIORITY:\n';
        byPriority.medium.forEach((r, i) => {
            output += `${i + 1}. ${r.title}\n   ${r.description}\n\n`;
        });
    }

    if (byPriority.low.length > 0) {
        output += '🟢 SUGGESTIONS:\n';
        byPriority.low.forEach((r, i) => {
            output += `${i + 1}. ${r.title}\n   ${r.description}\n\n`;
        });
    }

    return output.trim();
}
