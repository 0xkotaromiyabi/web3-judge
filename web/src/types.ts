export type ProjectType =
    | 'DeFi' | 'RWA' | 'NFT' | 'Infra' | 'AI-Web3' | 'Consumer' | 'Payments' | 'Trading' | 'DePIN' | 'Governance' | 'Identity' | 'Security' | 'Unknown';

export interface EvaluationScores {
    use_case: number;
    web3_necessity: number;
    tokenomics: number;
    security: number;
    ecosystem_fit: number;
    overall: number;
}

export interface RedFlag {
    type: string;
    severity: 'warning' | 'critical';
    description: string;
}

export type Verdict = 'Strong Idea' | 'Needs Refinement' | 'Weak / Overengineered' | 'Red Flag';

export interface ImpactOntology {
    domains: {
        social: any;
        economic: any;
        philosophical: any;
    };
    meta: {
        assumptions: string[];
        synthesis: string;
    };
}

export interface EvaluationReport {
    scores: EvaluationScores;
    verdict: Verdict;
    flags: RedFlag[];
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    impact_ontology?: ImpactOntology;
    generated_at: string;
}
