/**
 * Web3 Judge - Ecosystem Fit Evaluator
 * Evaluates how well the idea aligns with its chosen blockchain ecosystem
 */

import { Claims, ParsedIdea } from '../core/types';

export interface EcosystemFitResult {
    score: number;
    analysis: string;
    positives: string[];
    negatives: string[];
}

// Network-agnostic strengths
const PERFORMANCE_KEYWORDS = ['fast', 'real-time', 'instant', 'low latency', 'high throughput', 'scalable'];
const COST_KEYWORDS = ['low fee', 'cheap', 'micro-transaction', 'microtransaction', 'subsidy'];
const INTEROP_KEYWORDS = ['composable', 'integration', 'interop', 'cross-chain', 'bridge'];

/**
 * Evaluate Ecosystem fit
 * Score: 0-100
 */
export function evaluateEcosystemFit(claims: Claims, parsed: ParsedIdea): EcosystemFitResult {
    let score = 50; // Start neutral
    const positives: string[] = [];
    const negatives: string[] = [];
    const text = parsed.raw_text.toLowerCase();

    // Explicit Network mention (+20)
    if (claims.network_specific) {
        score += 20;
        positives.push('Explicitly targeting a specific blockchain network');
    }

    // Uses Ecosystem ecosystem (+15-25 based on count)
    if (claims.uses_ecosystem_features.length > 0) {
        const ecosystemScore = Math.min(25, claims.uses_ecosystem_features.length * 8);
        score += ecosystemScore;
        positives.push(`Integrates ecosystem-specific features: ${claims.uses_ecosystem_features.join(', ')}`);
    }

    // Leverages Network speed
    if (PERFORMANCE_KEYWORDS.some(s => text.includes(s))) {
        score += 15;
        positives.push('Leverages high-performance network characteristics');
    }

    // Leverages low fees
    if (COST_KEYWORDS.some(s => text.includes(s))) {
        score += 10;
        positives.push('Benefits from low network transaction costs');
    }

    // Composability with existing protocols
    if (claims.mentions_ecosystem_protocols.length >= 2) {
        score += 10;
        positives.push('Composes with multiple existing ecosystem protocols');
    }

    // Use cases that are good fit for high-performance chains
    const specializedUseCases = ['trading', 'payments', 'defi', 'gaming', 'nft', 'rwa'];
    if (specializedUseCases.some(uc => parsed.project_type.toLowerCase().includes(uc))) {
        score += 10;
        positives.push(`${parsed.project_type} project fits well with chosen infrastructure`);
    }

    // No blockchain specificity
    if (!claims.network_specific && parsed.blockchain_mentions.length === 0) {
        score -= 20;
        negatives.push('No specific blockchain network mentioned');
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    const analysis = generateEcosystemFitAnalysis(claims, parsed, score, positives, negatives);

    return { score, analysis, positives, negatives };
}

function generateEcosystemFitAnalysis(
    claims: Claims,
    parsed: ParsedIdea,
    score: number,
    positives: string[],
    negatives: string[]
): string {
    let analysis = '';

    if (score >= 75) {
        analysis = 'Excellent ecosystem alignment. Project leverages specific network strengths and protocol stacks. ';
    } else if (score >= 50) {
        analysis = 'Moderate ecosystem fit. Could benefit from deeper integration with existing network primitives. ';
    } else if (score >= 30) {
        analysis = 'Weak ecosystem fit. The choice of infrastructure may not be fully optimized for this use case. ';
    } else {
        analysis = 'Poor network alignment. Project lacks specific technical integration or architectural fit. ';
    }

    return analysis.trim();
}
