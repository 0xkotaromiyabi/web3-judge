/**
 * Web3 Judge - Social Impact Evaluator
 * Analyzes power shifts, access models, and coordination effects
 */

import { SocialImpact, Actor, ActorType, ImpactScore } from '../core/types';

export function evaluateSocialImpact(ontologicalData: any): SocialImpact {
    const { actors, powerShift, replaces, barriers } = ontologicalData;

    const beneficiaries: Actor[] = actors.map((type: ActorType) => ({
        type,
        description: `Identified as a primary beneficiary based on project text.`
    }));

    // Logic to infer excluded groups
    const excludedGroups: Actor[] = [];
    if (barriers.includes('capital')) {
        excludedGroups.push({ type: 'retail', description: 'Financial barriers exclude low-capital users.' });
    }
    if (barriers.includes('knowledge')) {
        excludedGroups.push({ type: 'community', description: 'Technical complexity excludes non-expert users.' });
    }

    const accessModel = {
        barrier: barriers,
        permissionless: ontologicalData.permissionless ?? true,
        hiddenGatekeeping: barriers.length > 2
    };

    const coordinationEffect = {
        replaces,
        with: ontologicalData.coordinationBasis ?? ["incentives", "market signals"],
        explanation: `Replaces ${replaces.join(' and ')} with automated ${ontologicalData.coordinationBasis?.join(' and ') || 'incentives'}.`
    };

    // Calculate Social Impact Score
    let value = 0.5;
    if (powerShift.direction === 'decentralizing') value += 0.2;
    if (powerShift.direction === 'centralizing') value -= 0.2;
    if (accessModel.permissionless) value += 0.1;
    if (accessModel.hiddenGatekeeping) value -= 0.1;

    const score: ImpactScore = {
        value: Math.max(0, Math.min(100, value * 100)),
        confidence: 0.7,
        rationale: `Analyzed power shift (${powerShift.direction}) and access barriers (${barriers.join(', ')}).`
    };

    return {
        beneficiaries,
        excludedGroups,
        powerShift: {
            ...powerShift,
            locus: ontologicalData.locus ?? "governance",
            explanation: `Project shifts power towards ${powerShift.direction === 'decentralizing' ? 'the community' : 'centralized entities'}.`
        },
        accessModel,
        coordinationEffect,
        risks: accessModel.hiddenGatekeeping ? ["Hidden gatekeeping via technical/capital barriers"] : [],
        score
    };
}
