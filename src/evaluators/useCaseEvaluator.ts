/**
 * Web3 Judge - Use Case Evaluator
 * Scores ideas based on problem clarity and user benefit
 */

import { Claims } from '../core/types';

export interface UseCaseResult {
    score: number;
    analysis: string;
    positives: string[];
    negatives: string[];
}

/**
 * Evaluate use case validity
 * Score: 0-100
 */
export function evaluateUseCase(claims: Claims): UseCaseResult {
    let score = 50; // Start at neutral
    const positives: string[] = [];
    const negatives: string[] = [];

    // Real problem identification (+30 / -20)
    if (claims.has_real_problem) {
        score += 30;
        positives.push('Clear problem identified');
    } else {
        score -= 20;
        negatives.push('Problem not clearly defined');
    }

    // Clear user definition (+20)
    if (claims.has_clear_user) {
        score += 20;
        positives.push('Target users well defined');
    } else {
        score -= 10;
        negatives.push('Target users not specified');
    }

    // Measurable benefit (+20)
    if (claims.has_measurable_benefit) {
        score += 20;
        positives.push('Measurable benefits stated');
    } else {
        score -= 5;
        negatives.push('No measurable benefits mentioned');
    }

    // Buzzword penalty (-40 if heavy, -15 if some)
    if (claims.is_buzzword_heavy) {
        score -= 40;
        negatives.push(`Heavy buzzword usage: ${claims.buzzwords_detected.join(', ')}`);
    } else if (claims.buzzwords_detected.length > 0) {
        score -= 15;
        negatives.push(`Some buzzwords detected: ${claims.buzzwords_detected.join(', ')}`);
    }

    // Benefits count bonus
    if (claims.benefits.length >= 3) {
        score += 10;
        positives.push('Multiple concrete benefits listed');
    }

    // Clamp score
    score = Math.max(0, Math.min(100, score));

    const analysis = generateUseCaseAnalysis(claims, score, positives, negatives);

    return { score, analysis, positives, negatives };
}

function generateUseCaseAnalysis(
    claims: Claims,
    score: number,
    positives: string[],
    negatives: string[]
): string {
    let analysis = '';

    if (score >= 75) {
        analysis = 'Strong use case with clear problem definition and target users. ';
    } else if (score >= 50) {
        analysis = 'Moderate use case clarity. Some aspects need refinement. ';
    } else {
        analysis = 'Weak use case. Problem and target users need clearer definition. ';
    }

    if (claims.problem_description !== 'Problem not clearly stated') {
        analysis += `Problem: "${claims.problem_description.substring(0, 100)}..." `;
    }

    if (claims.user_description !== 'Not specified') {
        analysis += `Target: ${claims.user_description}. `;
    }

    return analysis.trim();
}
