/**
 * Web3 Judge - Economic Impact Evaluator
 * Analyzes value creation vs. extraction
 */

import { EconomicImpact, ImpactScore, ValueModelType, ValueSource } from '../core/types';

export function evaluateEconomicImpact(ontologicalData: any): EconomicImpact {
    const { valueType, incentiveDesign, sustainability, risks } = ontologicalData;

    const valueModel = {
        type: valueType as ValueModelType,
        source: ontologicalData.valueSource ?? ["fees"],
        explanation: `Operates on a ${valueType} model focusing on ${ontologicalData.valueSource?.join(' and ') || 'transaction fees'}.`
    };

    const riskDistribution = {
        borneBy: ontologicalData.borneBy ?? ["users"],
        asymmetry: valueType === 'speculative' || valueType === 'extractive',
        explanation: valueType === 'speculative'
            ? "High risk asymmetry: retail users bear downside while protocol captures upside."
            : "Balanced risk distribution."
    };

    // Calculate Economic Impact Score
    let value = 0.5;
    if (valueType === 'productive') value += 0.3;
    if (valueType === 'redistributive') value += 0.1;
    if (valueType === 'extractive') value -= 0.3;
    if (valueType === 'speculative') value -= 0.1;

    const score: ImpactScore = {
        value: Math.max(0, Math.min(100, value * 100)),
        confidence: 0.8,
        rationale: `Economic model is primarily ${valueType} with value sourced from ${valueModel.source.join(', ')}.`
    };

    return {
        valueModel,
        incentiveDesign: {
            aligned: ontologicalData.aligned ?? true,
            requiresContinuousGrowth: valueType === 'speculative',
            shortTermBias: valueType === 'speculative' ? "high" : "low"
        },
        sustainability: {
            timeHorizon: valueType === 'productive' ? "long" : "short",
            survivesWithoutNewUsers: valueType === 'productive'
        },
        riskDistribution,
        dependency: ontologicalData.dependency ?? ["liquidity"],
        score
    };
}
