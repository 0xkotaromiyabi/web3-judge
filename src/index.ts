/**
 * Web3 Judge - Main Evaluator
 * Orchestrates parsing, extraction, and evaluation
 */

import {
    IdeaInput,
    ParsedIdea,
    Claims,
    EvaluationScores,
    EvaluationReport,
    RedFlag,
    Verdict
} from './core/types';
import { IdeaParser } from './core/parser';
import { ClaimExtractor } from './core/claimExtractor';
import { aggregateScores } from './evaluators/aggregator';
import { detectRedFlags } from './detection/redFlagDetector';
import { generateRecommendations } from './detection/recommendations';

// Impact Ontology imports
import { evaluateSocialImpact } from './evaluators/socialImpactEvaluator';
import { evaluateEconomicImpact } from './evaluators/economicImpactEvaluator';
import { evaluatePhilosophicalImpact } from './evaluators/philosophicalImpactEvaluator';
import { evaluateEcosystemFit } from './evaluators/ecosystemFitEvaluator';
import { aggregateImpactOntology } from './evaluators/impactAggregator';

export class Web3Judge {
    private parser: IdeaParser;
    private extractor: ClaimExtractor;

    constructor() {
        this.parser = new IdeaParser();
        this.extractor = new ClaimExtractor();
    }

    /**
     * Main evaluation pipeline
     */
    async evaluate(input: IdeaInput): Promise<EvaluationReport> {
        // 1. Parse raw text
        const parsed = this.parser.parse(input);

        // 2. Extract claims
        const claims = this.extractor.extract(parsed);
        const ontoData = this.extractor.extractOntologicalData(parsed);

        // 3. Run individual evaluators
        const aggregated = aggregateScores(claims, parsed);
        const scores = aggregated.scores;

        // 4. Run Impact Ontology analysis
        const social = evaluateSocialImpact(ontoData);
        const economic = evaluateEconomicImpact(ontoData);
        const philosophical = evaluatePhilosophicalImpact(ontoData);
        const impactOntology = aggregateImpactOntology(social, economic, philosophical);

        // 5. Detect red flags
        const flags = detectRedFlags(claims, scores);

        // 6. Generate recommendations
        const recommendations = generateRecommendations(claims, scores, flags);

        // 7. Extract strengths and weaknesses
        const strengths = this.extractStrengths(claims, scores);
        const weaknesses = this.extractWeaknesses(claims, scores);

        // 8. Determine final verdict
        const verdict = aggregated.verdict;

        // 9. Compile report
        return {
            idea_id: input.forum_post_id?.toString(),
            source_url: input.source_url,
            scores,
            impact_ontology: impactOntology,
            verdict,
            flags,
            strengths,
            weaknesses,
            recommendations: recommendations.map(r => r.description),
            detailed_analysis: {
                use_case_analysis: aggregated.useCaseResult.analysis,
                web3_necessity_analysis: aggregated.web3NecessityResult.analysis,
                tokenomics_analysis: aggregated.tokenomicsResult.analysis,
                security_analysis: aggregated.securityResult.analysis,
                ecosystem_fit_analysis: aggregated.ecosystemFitResult.analysis
            },
            generated_at: new Date().toISOString()
        };
    }

    /**
     * Quick evaluation
     */
    async quickEvaluate(ideaText: string): Promise<{ score: number; verdict: string }> {
        const report = await this.evaluate({ idea_text: ideaText });
        return {
            score: report.scores.overall,
            verdict: report.verdict
        };
    }

    private extractStrengths(claims: Claims, scores: EvaluationScores): string[] {
        const strengths: string[] = [];
        if (claims.has_real_problem) strengths.push('Clear problem identified');
        if (claims.token_linked_to_value_flow) strengths.push('Token linked to protocol value flow');
        if (claims.network_specific) strengths.push('Explicitly targeting a specific network');
        if (claims.mentions_ecosystem_protocols.length > 0) {
            strengths.push(`Integrates ecosystem protocols: ${claims.mentions_ecosystem_protocols.join(', ')}`);
        }
        return strengths.length > 0 ? strengths : ['Potential for decentralized coordination'];
    }

    private extractWeaknesses(claims: Claims, scores: EvaluationScores): string[] {
        const weaknesses: string[] = [];
        if (claims.can_run_on_web2) weaknesses.push('Could be built on Web2 without blockchain');
        if (!claims.mentions_audit && claims.smart_contract_controls_funds) {
            weaknesses.push('No audit mentioned for fund-controlling contracts');
        }
        if (scores.use_case < 50) weaknesses.push('Value proposition is unclear or too broad');
        return weaknesses.length > 0 ? weaknesses : ['Needs more technical detail'];
    }

    /**
     * Format report for display (CLI/Forum)
     */
    formatReport(report: EvaluationReport): string {
        let output = '';
        const divider = '─'.repeat(60);
        const heavyDivider = '═'.repeat(60);

        output += `\n${heavyDivider}\n`;
        output += `  WEB3 JUDGE EVALUATION REPORT\n`;
        output += `${heavyDivider}\n\n`;

        output += `  ${report.verdict === 'Strong Idea' ? '🚀' : report.verdict === 'Needs Refinement' ? '🔧' : report.verdict === 'Red Flag' ? '🚨' : '⚡'} VERDICT: ${report.verdict}\n`;
        output += `  📊 OVERALL SCORE: ${report.scores.overall}/100\n\n`;

        output += `${divider}\n`;
        output += `  SCORE BREAKDOWN\n`;
        output += `${divider}\n`;
        output += `  Use Case:       ${this.formatBar(report.scores.use_case)} ${report.scores.use_case}/100\n`;
        output += `  Web3 Necessity: ${this.formatBar(report.scores.web3_necessity)} ${report.scores.web3_necessity}/100\n`;
        output += `  Tokenomics:     ${this.formatBar(report.scores.tokenomics)} ${report.scores.tokenomics}/100\n`;
        output += `  Security:       ${this.formatBar(report.scores.security)} ${report.scores.security}/100\n`;
        output += `  Ecosystem Fit:  ${this.formatBar(report.scores.ecosystem_fit)} ${report.scores.ecosystem_fit}/100\n\n`;

        if (report.impact_ontology) {
            output += `${divider}\n`;
            output += `  IMPACT ONTOLOGY (Social, Economic, Philosophical)\n`;
            output += `${divider}\n`;
            const meta = report.impact_ontology.meta;
            output += `  🌐 SOCIAL:    ${report.impact_ontology.domains.social.powerShift.direction} | Beneficiaries: ${report.impact_ontology.domains.social.beneficiaries.map(b => b.type).join(', ')}\n`;
            output += `  💰 ECONOMIC:  ${report.impact_ontology.domains.economic.valueModel.type} | Source: ${report.impact_ontology.domains.economic.valueModel.source.join(', ')}\n`;
            output += `  🧠 PHILO:     ${report.impact_ontology.domains.philosophical.humanModel.assumedAgent} agent | Ethic: ${report.impact_ontology.domains.philosophical.moralFrame.implicitEthic.join(', ')}\n`;
            output += `\n  💡 SYNTHESIS:\n  "${meta.synthesis}"\n\n`;
            output += `  ⚠️ ASSUMPTIONS:\n  • ${meta.assumptions.join('\n  • ')}\n\n`;
        }

        if (report.flags.length > 0) {
            output += `${divider}\n`;
            output += `  🚨 RED FLAGS\n`;
            output += `${divider}\n`;
            report.flags.forEach(f => {
                output += `  ${f.severity === 'critical' ? '🔴' : '🟡'} ${f.description}\n`;
            });
            output += `\n`;
        }

        output += `${divider}\n`;
        output += `  ✅ STRENGTHS\n`;
        output += `${divider}\n`;
        report.strengths.forEach(s => output += `  • ${s}\n`);
        output += `\n`;

        output += `${divider}\n`;
        output += `  ⚠️ WEAKNESSES\n`;
        output += `${divider}\n`;
        report.weaknesses.forEach(w => output += `  • ${w}\n`);
        output += `\n`;

        output += `${divider}\n`;
        output += `  💡 RECOMMENDATIONS\n`;
        output += `${divider}\n`;
        report.recommendations.forEach((r, i) => output += `  ${i + 1}. ${r}\n`);
        output += `\n`;

        output += `${heavyDivider}\n`;
        output += `  Generated: ${report.generated_at}\n`;
        output += `${heavyDivider}\n`;

        return output;
    }

    private formatBar(score: number): string {
        const total = 20;
        const filled = Math.round((score / 100) * total);
        return '█'.repeat(filled) + '░'.repeat(total - filled);
    }
}
