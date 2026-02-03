/**
 * Web3 Judge - Score Aggregator
 * Combines all evaluator scores into final verdict
 */

import {
    Claims,
    ParsedIdea,
    EvaluationScores,
    DEFAULT_WEIGHTS,
    ScoreWeights,
    Verdict
} from '../core/types';
import { evaluateUseCase } from './useCaseEvaluator';
import { evaluateWeb3Necessity } from './web3NecessityEvaluator';
import { evaluateTokenomics } from './tokenomicsEvaluator';
import { evaluateSecurity } from './securityEvaluator';
import { evaluateEcosystemFit } from './ecosystemFitEvaluator';

export interface AggregatedResult {
    scores: EvaluationScores;
    verdict: Verdict;
    useCaseResult: ReturnType<typeof evaluateUseCase>;
    web3NecessityResult: ReturnType<typeof evaluateWeb3Necessity>;
    tokenomicsResult: ReturnType<typeof evaluateTokenomics>;
    securityResult: ReturnType<typeof evaluateSecurity>;
    ecosystemFitResult: ReturnType<typeof evaluateEcosystemFit>;
}

/**
 * Aggregate all evaluation scores
 */
export function aggregateScores(
    claims: Claims,
    parsed: ParsedIdea,
    weights: ScoreWeights = DEFAULT_WEIGHTS
): AggregatedResult {
    // Run all evaluators
    const useCaseResult = evaluateUseCase(claims);
    const web3NecessityResult = evaluateWeb3Necessity(claims);
    const tokenomicsResult = evaluateTokenomics(claims);
    const securityResult = evaluateSecurity(claims);
    const ecosystemFitResult = evaluateEcosystemFit(claims, parsed);

    // Calculate weighted average
    const overall = calculateWeightedAverage(
        {
            use_case: useCaseResult.score,
            web3_necessity: web3NecessityResult.score,
            tokenomics: tokenomicsResult.score,
            security: securityResult.score,
            ecosystem_fit: ecosystemFitResult.score,
            overall: 0 // Will be calculated
        },
        weights
    );

    const scores: EvaluationScores = {
        use_case: useCaseResult.score,
        web3_necessity: web3NecessityResult.score,
        tokenomics: tokenomicsResult.score,
        security: securityResult.score,
        ecosystem_fit: ecosystemFitResult.score,
        overall
    };

    const verdict = decideVerdict(scores, claims);

    return {
        scores,
        verdict,
        useCaseResult,
        web3NecessityResult,
        tokenomicsResult,
        securityResult,
        ecosystemFitResult
    };
}

/**
 * Calculate weighted average score
 */
function calculateWeightedAverage(
    scores: EvaluationScores,
    weights: ScoreWeights
): number {
    const weightedSum =
        scores.use_case * weights.use_case +
        scores.web3_necessity * weights.web3_necessity +
        scores.tokenomics * weights.tokenomics +
        scores.security * weights.security +
        scores.ecosystem_fit * weights.ecosystem_fit;

    const totalWeights =
        weights.use_case +
        weights.web3_necessity +
        weights.tokenomics +
        weights.security +
        weights.ecosystem_fit;

    return Math.round(weightedSum / totalWeights);
}

/**
 * Decide final verdict based on scores and flags
 */
function decideVerdict(scores: EvaluationScores, claims: Claims): Verdict {
    // Check for critical red flags
    if (hasCriticalFlags(claims)) {
        return 'Red Flag';
    }

    // Score-based verdict
    if (scores.overall >= 75) {
        return 'Strong Idea';
    }

    if (scores.overall >= 50) {
        return 'Needs Refinement';
    }

    return 'Weak / Overengineered';
}

/**
 * Check for critical red flags that override score
 */
function hasCriticalFlags(claims: Claims): boolean {
    // Guaranteed profit claim
    if (claims.promises_guaranteed_profit) {
        return true;
    }

    // Anonymous team with custodial funds
    if (claims.team_is_anonymous && claims.smart_contract_controls_funds) {
        return true;
    }

    // RWA without legal structure
    if (claims.uses_rwa_without_legal_structure) {
        return true;
    }

    // Web3 completely unnecessary (score < 20) and buzzword heavy
    if (claims.can_run_on_web2 && claims.is_buzzword_heavy) {
        return true;
    }

    return false;
}
