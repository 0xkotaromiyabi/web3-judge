/**
 * Web3 Judge - Philosophical Impact Evaluator
 * Uncovers implicit worldviews and civilizations trajectories
 */

import { PhilosophicalImpact, ImpactScore, HumanModelAgent, HumanRole, ImplicitEthic } from '../core/types';

export function evaluatePhilosophicalImpact(ontologicalData: any): PhilosophicalImpact {
    const { humanModel, moralFrames, replaces } = ontologicalData;

    const roles: Record<HumanModelAgent, HumanRole> = {
        'rational-actor': 'speculator',
        'incentive-driven': 'user',
        'adversarial': 'node',
        'cooperative': 'citizen'
    };

    const humanModelObj = {
        assumedAgent: humanModel as HumanModelAgent,
        role: roles[humanModel as HumanModelAgent] || 'user',
        critique: `Views humans as ${humanModel}s whose primary interaction is ${humanModel === 'rational-actor' ? 'optimization' : 'participation'}.`
    };

    const moralFrame = {
        implicitEthic: moralFrames as ImplicitEthic[],
        tradeoffs: moralFrames.includes('efficiency') && moralFrames.includes('sovereignty')
            ? "Balances efficiency against individual sovereignty."
            : "Primarily prioritizes " + moralFrames.join(' and ') + "."
    };

    const reinforces: ("financialization" | "automation of trust" | "disintermediation")[] = [];
    if (ontologicalData.reinforces && ontologicalData.reinforces.length > 0) {
        ontologicalData.reinforces.forEach((r: string) => {
            if (["financialization", "automation of trust", "disintermediation"].includes(r)) {
                reinforces.push(r as any);
            }
        });
    }

    if (reinforces.length === 0) {
        reinforces.push("automation of trust");
    }

    const weakens: ("institutional memory" | "human deliberation")[] = [];
    if (replaces.includes('deliberation')) {
        weakens.push("human deliberation");
    } else {
        weakens.push("institutional memory");
    }

    const civilizationTrajectory = {
        reinforces,
        weakens
    };

    // Calculate Philosophical Impact Score (reflects alignment with human-centric decentralization)
    let value = 0.5;
    if (humanModel === 'cooperative') value += 0.2;
    if (humanModel === 'adversarial') value -= 0.1;
    if (moralFrames.includes('sovereignty')) value += 0.2;
    if (moralFrames.includes('efficiency') && !moralFrames.includes('fairness')) value -= 0.1;

    const score: ImpactScore = {
        value: Math.max(0, Math.min(100, value * 100)),
        confidence: 0.6,
        rationale: `Worldview prioritizes ${moralFrames.join(', ')} and assumes humans act as ${humanModel}s.`
    };

    return {
        humanModel: humanModelObj,
        socialAssumptions: {
            trustModel: ontologicalData.trustModel ?? "cryptographic",
            coordinationParadigm: ontologicalData.coordinationParadigm ?? "protocol",
            conflictHandling: ontologicalData.conflictHandling ?? "exit"
        },
        moralFrame,
        civilizationTrajectory,
        score
    };
}
