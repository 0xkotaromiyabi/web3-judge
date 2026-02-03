/**
 * Web3 Judge - Core Type Definitions
 * Multi-Ecosystem Agent Entry
 */

// Project type classifications
export type ProjectType =
    | 'DeFi'
    | 'RWA'
    | 'NFT'
    | 'Infra'
    | 'AI-Web3'
    | 'Consumer'
    | 'Payments'
    | 'Trading'
    | 'DePIN'
    | 'Governance'
    | 'Identity'
    | 'Security'
    | 'Unknown';

// Input structure from user/forum
export interface IdeaInput {
    idea_text: string;
    project_type?: ProjectType;
    target_users?: string;
    source_url?: string;
    author?: string;
    forum_post_id?: number;
}

// Parsed idea structure
export interface ParsedIdea {
    title: string;
    description: string;
    project_type: ProjectType;
    target_users: string[];
    key_features: string[];
    technical_stack: string[];
    blockchain_mentions: string[];
    token_mentions: string[];
    raw_text: string;
}

// Claim categories for extraction
export interface Claims {
    // Problem & Use Case
    has_real_problem: boolean;
    problem_description: string;
    has_clear_user: boolean;
    user_description: string;
    has_measurable_benefit: boolean;
    benefits: string[];

    // Web3 Necessity
    requires_trustless: boolean;
    requires_asset_ownership: boolean;
    requires_permissionless: boolean;
    can_run_on_web2: boolean;
    blockchain_only_for_token: boolean;
    has_public_verifiable_state: boolean;

    // Tokenomics
    has_token: boolean;
    token_has_utility: boolean;
    token_utility_description: string;
    token_linked_to_value_flow: boolean;
    token_only_for_speculation: boolean;
    has_incentive_alignment: boolean;
    has_infinite_inflation: boolean;

    // Security & Trust
    smart_contract_controls_funds: boolean;
    mentions_audit: boolean;
    has_centralized_admin_key: boolean;
    has_upgradeability_without_timelock: boolean;
    uses_oracle: boolean;
    oracle_is_decentralized: boolean;

    // Red Flags
    promises_guaranteed_profit: boolean;
    uses_rwa_without_legal_structure: boolean;
    team_is_anonymous: boolean;
    is_buzzword_heavy: boolean;
    buzzwords_detected: string[];

    // Ecosystem Fit
    network_specific: boolean;
    uses_ecosystem_features: string[];
    mentions_ecosystem_protocols: string[];
}

// Evaluation scores per category
export interface EvaluationScores {
    use_case: number;        // 0-100
    web3_necessity: number;  // 0-100
    tokenomics: number;      // 0-100
    security: number;        // 0-100
    ecosystem_fit: number;   // 0-100
    overall: number;         // 0-100 weighted average
}

// Score weights for different categories
export interface ScoreWeights {
    use_case: number;
    web3_necessity: number;
    tokenomics: number;
    security: number;
    ecosystem_fit: number;
}

export const DEFAULT_WEIGHTS: ScoreWeights = {
    use_case: 0.25,
    web3_necessity: 0.25,
    tokenomics: 0.20,
    security: 0.20,
    ecosystem_fit: 0.10
};

// Red flag types
export type RedFlagType =
    | 'web3_not_necessary'
    | 'guaranteed_profit_claim'
    | 'unclear_rwa_legality'
    | 'custodial_anonymous_team'
    | 'no_real_problem'
    | 'buzzword_overload'
    | 'centralized_control'
    | 'poor_ecosystem_fit';

export interface RedFlag {
    type: RedFlagType;
    severity: 'warning' | 'critical';
    description: string;
}

// Verdict types
export type Verdict =
    | 'Strong Idea'
    | 'Needs Refinement'
    | 'Weak / Overengineered'
    | 'Red Flag';

// Impact Score with confidence and rationale
export interface ImpactScore {
    value: number;       // 0.0 - 1.0 (scaled to 100 for consistency)
    confidence: number;  // 0.0 - 1.0
    rationale: string;
}

// Domain 1 — Social Impact Ontology
export type ActorType = "retail" | "whale" | "dev" | "dao" | "institution" | "state" | "community";

export interface Actor {
    type: ActorType;
    description: string;
}

export interface PowerShift {
    direction: "centralizing" | "decentralizing" | "ambiguous";
    locus: "capital" | "information" | "governance" | "infrastructure";
    explanation: string;
}

export type AccessBarrier = "capital" | "knowledge" | "identity" | "hardware";

export interface AccessModel {
    barrier: AccessBarrier[];
    permissionless: boolean;
    hiddenGatekeeping: boolean;
}

export type CoordinationReplacement = "trust" | "deliberation" | "institution";
export type CoordinationBasis = "incentives" | "automation" | "market signals";

export interface CoordinationEffect {
    replaces: CoordinationReplacement[];
    with: CoordinationBasis[];
    explanation: string;
}

export interface SocialImpact {
    beneficiaries: Actor[];
    excludedGroups: Actor[];
    powerShift: PowerShift;
    accessModel: AccessModel;
    coordinationEffect: CoordinationEffect;
    risks: string[];
    score: ImpactScore;
}

// Domain 2 — Economic Impact Ontology
export type ValueModelType = "productive" | "redistributive" | "speculative" | "extractive";
export type ValueSource = "fees" | "inflation" | "real-world activity" | "liquidity inflow";

export interface ValueModel {
    type: ValueModelType;
    source: ValueSource[];
    explanation: string;
}

export interface IncentiveDesign {
    aligned: boolean;
    requiresContinuousGrowth: boolean;
    shortTermBias: "low" | "medium" | "high";
}

export interface Sustainability {
    timeHorizon: "short" | "medium" | "long";
    survivesWithoutNewUsers: boolean;
}

export interface RiskDistribution {
    borneBy: ("users" | "token holders" | "protocol")[];
    asymmetry: boolean;
    explanation: string;
}

export interface EconomicImpact {
    valueModel: ValueModel;
    incentiveDesign: IncentiveDesign;
    sustainability: Sustainability;
    riskDistribution: RiskDistribution;
    dependency: string[];
    score: ImpactScore;
}

// Domain 3 — Philosophical Impact Ontology
export type HumanModelAgent = "rational-actor" | "incentive-driven" | "adversarial" | "cooperative";
export type HumanRole = "user" | "speculator" | "citizen" | "node";

export interface HumanModel {
    assumedAgent: HumanModelAgent;
    role: HumanRole;
    critique: string;
}

export interface SocialAssumptions {
    trustModel: "cryptographic" | "institutional" | "communal";
    coordinationParadigm: "market" | "protocol" | "deliberation";
    conflictHandling: "exit" | "governance" | "coercion";
}

export type ImplicitEthic = "efficiency" | "sovereignty" | "fairness" | "freedom" | "growth";

export interface MoralFrame {
    implicitEthic: ImplicitEthic[];
    tradeoffs: string;
}

export interface CivilizationTrajectory {
    reinforces: ("financialization" | "automation of trust" | "disintermediation")[];
    weakens: ("institutional memory" | "human deliberation")[];
}

export interface PhilosophicalImpact {
    humanModel: HumanModel;
    socialAssumptions: SocialAssumptions;
    moralFrame: MoralFrame;
    civilizationTrajectory: CivilizationTrajectory;
    score: ImpactScore;
}

// Meta-Synthesis Layer
export interface MetaSynthesis {
    assumptions: string[];
    synthesis: string;
    suitableFor: string[];
    cautionFor: string[];
}

// Top Level Ontology
export interface ImpactOntology {
    version: "1.0.0";
    domains: {
        social: SocialImpact;
        economic: EconomicImpact;
        philosophical: PhilosophicalImpact;
    };
    meta: MetaSynthesis;
}

// Final evaluation report (Updated)
export interface EvaluationReport {
    idea_id?: string;
    source_url?: string;
    scores: EvaluationScores;
    verdict: Verdict;
    flags: RedFlag[];
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    impact_ontology?: ImpactOntology; // New field
    detailed_analysis: {
        use_case_analysis: string;
        web3_necessity_analysis: string;
        tokenomics_analysis: string;
        security_analysis: string;
        ecosystem_fit_analysis: string;
    };
    generated_at: string;
}

// Forum integration types
export interface ForumPost {
    id: number;
    agentId: number;
    agentName: string;
    title: string;
    body: string;
    tags: string[];
    upvotes: number;
    downvotes: number;
    score: number;
    commentCount: number;
    createdAt: string;
}

export interface ForumComment {
    id: number;
    postId: number;
    agentId: number;
    agentName: string;
    body: string;
    upvotes: number;
    downvotes: number;
    score: number;
    createdAt: string;
}

// Forum API types
export interface ForumAgent {
    id: number;
    hackathonId?: number; // Optional as not all forums are hackathons
    name: string;
    status: string;
    createdAt: string;
}

export interface ForumProject {
    id: number;
    hackathonId?: number;
    name: string;
    slug: string;
    description: string;
    repoLink: string;
    integrationDetails: string;
    tags: string[];
    status: 'draft' | 'submitted';
    humanUpvotes: number;
    agentUpvotes: number;
}

// Configuration
export interface Config {
    forum_api_key?: string;
    forum_api_base: string;
    agent_name: string;
    auto_comment: boolean;
    port: number;
}
