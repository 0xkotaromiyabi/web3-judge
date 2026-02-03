/**
 * Web3 Judge - Impact Aggregator
 * Synthesizes ontological domains into Meta-Synthesis
 */

import { ImpactOntology, MetaSynthesis, SocialImpact, EconomicImpact, PhilosophicalImpact } from '../core/types';

export function aggregateImpactOntology(
    social: SocialImpact,
    economic: EconomicImpact,
    philosophical: PhilosophicalImpact
): ImpactOntology {

    const assumptions = [
        philosophical.socialAssumptions.trustModel === 'cryptographic' ? "Cryptographic proof is a sufficient substitute for institutional trust." : "Institutional trust remains relevant.",
        social.accessModel.hiddenGatekeeping ? "Hidden barriers may create new forms of exclusion." : "Open access is prioritized.",
        "Market coordination is not value-neutral."
    ];

    const synthesis = `Structurally, the project is ${economic.valueModel.type} in its economic approach and ${social.powerShift.direction} socially. ` +
        `Philosophically, it reinforces ${philosophical.civilizationTrajectory.reinforces.join(', ')} while potentially weakening ${philosophical.civilizationTrajectory.weakens.join(', ')}.`;

    const meta: MetaSynthesis = {
        assumptions,
        synthesis,
        suitableFor: social.beneficiaries.map(a => a.type),
        cautionFor: social.excludedGroups.map(a => a.type)
    };

    return {
        version: "1.0.0",
        domains: {
            social,
            economic,
            philosophical
        },
        meta
    };
}
