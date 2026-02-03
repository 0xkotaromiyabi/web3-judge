/**
 * Web3 Judge - Claim Extractor
 * Extracts structured claims from parsed ideas for evaluation
 */

import { ParsedIdea, Claims } from './types';

// Buzzword patterns that indicate vague/hype-driven ideas
const BUZZWORDS = [
    'revolutionary', 'disruptive', 'game-changing', 'next-generation',
    'web3 native', 'decentralized everything', 'tokenize everything',
    'metaverse', 'multiverse', 'infinite scalability', 'trustless trust',
    'blockchain-powered ai', 'ai-powered blockchain', 'quantum-ready'
];

// Patterns that indicate real problems
const PROBLEM_PATTERNS = [
    /(?:problem|issue|challenge|pain point|difficulty)(?:\s+is|\s*:)\s*([^.]+)/gi,
    /(?:currently|today|existing)\s+(?:solutions?|systems?|approaches?)\s+(?:are|is|lack|fail)/gi,
    /(?:users?|traders?|developers?)\s+(?:struggle|cannot|can't|face|experience)/gi
];

// Patterns that indicate clear user definition
const USER_PATTERNS = [
    /(?:for|targeting|aimed at)\s+([\w\s]+(?:users?|traders?|developers?|investors?|businesses?))/gi,
    /(?:helps?|enables?|allows?)\s+([\w\s]+)\s+to/gi
];

// Web3 necessity indicators
const TRUSTLESS_PATTERNS = [
    /(?:trustless|trust-minimized|no middleman|peer-to-peer|p2p)/gi,
    /(?:without|eliminate|remove)\s+(?:intermediar|trusted third part|central authorit)/gi
];

const OWNERSHIP_PATTERNS = [
    /(?:true ownership|own their|user-owned|self-custod)/gi,
    /(?:nft|non-fungible|digital asset|on-chain asset)/gi
];

const PERMISSIONLESS_PATTERNS = [
    /(?:permissionless|open access|censorship.?resistant|unstoppable)/gi,
    /(?:anyone can|no kyc|no restrictions)/gi
];

// Tokenomics patterns
const UTILITY_PATTERNS = [
    /(?:token|coin)\s+(?:is used|can be used|enables|provides|grants)/gi,
    /(?:stake|staking|governance|voting|fees?|rewards?|access)/gi
];

const SPECULATION_PATTERNS = [
    /(?:token|coin)\s+(?:price|value)\s+(?:will|should|expected to)\s+(?:increase|rise|moon)/gi,
    /(?:guaranteed|assured|promised)\s+(?:returns?|profits?|gains?)/gi
];

// Security patterns
const AUDIT_PATTERNS = [
    /(?:audit|audited|security review|verified|certified)/gi,
    /(?:certik|trail of bits|ottersec|halborn|slowmist|kudelski)/gi
];

const CENTRALIZED_PATTERNS = [
    /(?:admin key|owner key|upgrade key|multisig|admin.*control)/gi,
    /(?:we control|team controls?|central.*manage)/gi
];

const ORACLE_PATTERNS = [
    /(?:oracle|price feed|external data|off-chain data)/gi,
    /(?:pyth|chainlink|switchboard|band protocol)/gi
];

export class ClaimExtractor {
    /**
   * Extract all claims from a parsed idea
   */
    extract(parsed: ParsedIdea): Claims {
        const text = parsed.raw_text.toLowerCase();

        return {
            // Problem & Use Case
            has_real_problem: this.hasRealProblem(text),
            problem_description: this.extractProblem(text),
            has_clear_user: this.hasClearUser(text),
            user_description: parsed.target_users.join(', ') || 'Not specified',
            has_measurable_benefit: this.hasMeasurableBenefit(text),
            benefits: this.extractBenefits(text),

            // Web3 Necessity
            requires_trustless: this.matchesPatterns(text, TRUSTLESS_PATTERNS),
            requires_asset_ownership: this.matchesPatterns(text, OWNERSHIP_PATTERNS),
            requires_permissionless: this.matchesPatterns(text, PERMISSIONLESS_PATTERNS),
            can_run_on_web2: this.canRunOnWeb2(parsed),
            blockchain_only_for_token: this.blockchainOnlyForToken(parsed),
            has_public_verifiable_state: this.hasVerifiableState(text),

            // Tokenomics
            has_token: this.hasToken(parsed),
            token_has_utility: this.tokenHasUtility(text),
            token_utility_description: this.extractTokenUtility(text),
            token_linked_to_value_flow: this.tokenLinkedToValue(text),
            token_only_for_speculation: this.matchesPatterns(text, SPECULATION_PATTERNS),
            has_incentive_alignment: this.hasIncentiveAlignment(text),
            has_infinite_inflation: this.hasInfiniteInflation(text),

            // Security & Trust
            smart_contract_controls_funds: this.controlsFunds(text),
            mentions_audit: this.matchesPatterns(text, AUDIT_PATTERNS),
            has_centralized_admin_key: this.matchesPatterns(text, CENTRALIZED_PATTERNS),
            has_upgradeability_without_timelock: this.hasUnsafeUpgrade(text),
            uses_oracle: this.matchesPatterns(text, ORACLE_PATTERNS),
            oracle_is_decentralized: this.hasDecentralizedOracle(text),

            // Red Flags
            promises_guaranteed_profit: this.promisesGuaranteedProfit(text),
            uses_rwa_without_legal_structure: this.rwaWithoutLegal(parsed, text),
            team_is_anonymous: this.teamIsAnonymous(text),
            is_buzzword_heavy: this.isBuzzwordHeavy(text),
            buzzwords_detected: this.detectBuzzwords(text),

            // Ecosystem Fit
            network_specific: this.isNetworkSpecific(parsed),
            uses_ecosystem_features: this.extractEcosystemFeatures(text),
            mentions_ecosystem_protocols: parsed.blockchain_mentions.filter(b =>
                ['solana', 'ethereum', 'polygon', 'arbitrum', 'optimism', 'base', 'avalanche', 'cosmos', 'near', 'aptos', 'sui'].some(n => b.includes(n)) ||
                ['jupiter', 'uniswap', 'aave', 'curve', 'raydium', 'pyth', 'chainlink', 'eigenlayer'].some(s => b.includes(s))
            )
        };
    }


    private detectActors(text: string): string[] {
        const actorsMap: Record<string, string[]> = {
            retail: ['retail', 'individual', 'user', 'small'],
            whale: ['whale', 'large holder', 'vc', 'investor'],
            dev: ['developer', 'engineer', 'builder'],
            dao: ['dao', 'community governance', 'token holders'],
            institution: ['institution', 'bank', 'corporate', 'enterprise'],
            state: ['government', 'state', 'regulator'],
            community: ['community', 'social group', 'collective']
        };

        return Object.keys(actorsMap).filter(actor =>
            actorsMap[actor].some(kw => text.includes(kw))
        );
    }

    private detectPowerShift(text: string): any {
        const centralizingKeywords = ['concentrate', 'control', 'manage', 'central', 'admin', 'gatekeep', 'restrict'];
        const decentralizingKeywords = ['distributed', 'decentralized', 'p2p', 'peer-to-peer', 'community-led', 'sovereign', 'permissionless'];

        let direction: "centralizing" | "decentralizing" | "ambiguous" = "ambiguous";
        const cScore = centralizingKeywords.filter(kw => text.includes(kw)).length;
        const dScore = decentralizingKeywords.filter(kw => text.includes(kw)).length;

        if (cScore > dScore) direction = "centralizing";
        else if (dScore > cScore) direction = "decentralizing";

        // Detect Locus
        let locus: "capital" | "information" | "governance" | "infrastructure" = "governance";
        if (text.includes('money') || text.includes('liquidity') || text.includes('fund')) locus = "capital";
        if (text.includes('data') || text.includes('oracle') || text.includes('identity')) locus = "information";
        if (text.includes('rpc') || text.includes('node') || text.includes('layer')) locus = "infrastructure";

        return { direction, locus };
    }

    private detectReplaces(text: string): string[] {
        const replacesMap: Record<string, string[]> = {
            trust: ['remove trust', 'trustless', 'no middleman', 'minimize trust'],
            deliberation: ['automate', 'on-chain governance', 'smart contract decision', 'algorithmic'],
            institution: ['disintermediate', 'bypass', 'replacement for', 'kill the bank']
        };

        return Object.keys(replacesMap).filter(key =>
            replacesMap[key].some(kw => text.includes(kw))
        );
    }

    private detectMoralFrames(text: string): string[] {
        const framesMap: Record<string, string[]> = {
            efficiency: ['efficien', 'fast', 'optimiz', 'cheap', 'low cost'],
            sovereignty: ['freedom', 'ownership', 'self-custody', 'independen', 'sovereign', 'exit'],
            fairness: ['equitable', 'fair', 'transparent', 'open', 'inclusive'],
            growth: ['scale', 'increase', 'profit', 'expansion', 'yield', 'capital']
        };

        return Object.keys(framesMap).filter(frame =>
            framesMap[frame].some(kw => text.includes(kw))
        );
    }

    private detectHumanModel(text: string): string {
        if (text.includes('rational') || text.includes('game theory') || text.includes('optimizer')) return 'rational-actor';
        if (text.includes('incentive') || text.includes('reward') || text.includes('tokenomics')) return 'incentive-driven';
        if (text.includes('adversar') || text.includes('bad actor') || text.includes('attacker')) return 'adversarial';
        if (text.includes('cooperat') || text.includes('social') || text.includes('citizen')) return 'cooperative';
        return 'incentive-driven'; // Default in Web3
    }

    private detectValueType(text: string): string {
        if (text.includes('product') || text.includes('real-world') || text.includes('service')) return 'productive';
        if (text.includes('redistribut') || text.includes('tax') || text.includes('airdrop')) return 'redistributive';
        if (text.includes('speculat') || text.includes('yield') || text.includes('leverage')) return 'speculative';
        if (text.includes('extract') || text.includes('fee') || text.includes('rent')) return 'extractive';
        return 'speculative';
    }

    private detectBarriers(text: string): string[] {
        const barriersMap: Record<string, string[]> = {
            capital: ['cost', 'minimum', 'fee', 'stake', 'expensive'],
            knowledge: ['complex', 'technical', 'expert', 'developer'],
            identity: ['kyc', 'verification', 'did', 'identity'],
            hardware: ['node', 'rig', 'equipment', 'gpu']
        };

        return Object.keys(barriersMap).filter(barrier =>
            barriersMap[barrier].some(kw => text.includes(kw))
        );
    }

    // New deep ontological detection methods

    private detectTrustModel(text: string): "cryptographic" | "institutional" | "communal" {
        if (text.includes('communal') || text.includes('reputation') || text.includes('social trust')) return 'communal';
        if (text.includes('legal') || text.includes('bank') || text.includes('compliant')) return 'institutional';
        return 'cryptographic'; // Default
    }

    private detectCoordinationParadigm(text: string): "market" | "protocol" | "deliberation" {
        if (text.includes('talk') || text.includes('vote') || text.includes('propose')) return 'deliberation';
        if (text.includes('market') || text.includes('price') || text.includes('bid')) return 'market';
        return 'protocol'; // Default
    }

    private detectConflictHandling(text: string): "exit" | "governance" | "coercion" {
        if (text.includes('fork') || text.includes('withdraw') || text.includes('ragequit')) return 'exit';
        if (text.includes('slash') || text.includes('penalty') || text.includes('ban')) return 'coercion';
        return 'governance'; // Default
    }

    private detectReinforces(text: string): string[] {
        const reinforcesMap: Record<string, string[]> = {
            financialization: ['yield', 'tokeniz', 'liquid', 'trade', 'valua'],
            'automation of trust': ['smart contract', 'on-chain', 'code is law', 'vault', 'program'],
            disintermediation: ['p2p', 'direct', 'peer-to-peer', 'bypass']
        };

        return Object.keys(reinforcesMap).filter(key =>
            reinforcesMap[key].some(kw => text.includes(kw))
        );
    }

    /**
     * Updated extractOntologicalData to use new methods
     */
    extractOntologicalData(parsed: ParsedIdea) {
        const text = parsed.raw_text.toLowerCase();
        const pShift = this.detectPowerShift(text);

        // Coordination basis for Social domain (Array)
        const socialBasis: any[] = [];
        if (text.includes('incentive') || text.includes('reward')) socialBasis.push('incentives');
        if (text.includes('automate') || text.includes('contract')) socialBasis.push('automation');
        if (text.includes('market') || text.includes('signal')) socialBasis.push('market signals');
        if (socialBasis.length === 0) socialBasis.push('automation');

        return {
            actors: this.detectActors(text),
            powerShift: pShift,
            locus: pShift.locus,
            replaces: this.detectReplaces(text),
            moralFrames: this.detectMoralFrames(text),
            humanModel: this.detectHumanModel(text),
            valueType: this.detectValueType(text),
            barriers: this.detectBarriers(text),
            trustModel: this.detectTrustModel(text),
            coordinationBasis: socialBasis,
            coordinationParadigm: this.detectCoordinationParadigm(text),
            conflictHandling: this.detectConflictHandling(text),
            reinforces: this.detectReinforces(text)
        };
    }

    private matchesPatterns(text: string, patterns: RegExp[]): boolean {
        return patterns.some(p => p.test(text));
    }

    private hasRealProblem(text: string): boolean {
        return PROBLEM_PATTERNS.some(p => p.test(text)) ||
            text.includes('problem') ||
            text.includes('challenge') ||
            text.includes('pain point');
    }

    private extractProblem(text: string): string {
        for (const pattern of PROBLEM_PATTERNS) {
            const match = text.match(pattern);
            if (match && match[1]) {
                return match[1].trim().substring(0, 200);
            }
        }
        return 'Problem not clearly stated';
    }

    private hasClearUser(text: string): boolean {
        return USER_PATTERNS.some(p => p.test(text));
    }

    private hasMeasurableBenefit(text: string): boolean {
        const measurementWords = ['%', 'faster', 'cheaper', 'reduce', 'increase', 'save', 'earn'];
        return measurementWords.some(w => text.includes(w));
    }

    private extractBenefits(text: string): string[] {
        const benefits: string[] = [];
        const benefitPatterns = [
            /(?:benefit|advantage|feature)(?:\s*:|\s+is)\s*([^.]+)/gi,
            /(?:can|will|enables?)\s+([^.]+(?:faster|cheaper|easier|better|more efficient))/gi
        ];

        for (const pattern of benefitPatterns) {
            const matches = text.matchAll(pattern);
            for (const match of matches) {
                if (match[1]) benefits.push(match[1].trim().substring(0, 100));
            }
        }

        return benefits.slice(0, 5);
    }

    private canRunOnWeb2(parsed: ParsedIdea): boolean {
        // If no blockchain-specific features mentioned, probably can run on Web2
        const web3Features = [
            'smart contract', 'token', 'nft', 'on-chain', 'decentralized',
            'trustless', 'permissionless', 'pda', 'mint', 'wallet'
        ];

        const text = parsed.raw_text.toLowerCase();
        const hasWeb3Features = web3Features.filter(f => text.includes(f)).length;

        return hasWeb3Features < 2;
    }

    private blockchainOnlyForToken(parsed: ParsedIdea): boolean {
        const text = parsed.raw_text.toLowerCase();
        const tokenMentions = parsed.token_mentions.length;
        const hasOnChainLogic = text.includes('smart contract') ||
            text.includes('on-chain') ||
            text.includes('pda') ||
            text.includes('program');

        return tokenMentions > 0 && !hasOnChainLogic;
    }

    private hasVerifiableState(text: string): boolean {
        return text.includes('on-chain') ||
            text.includes('verifiable') ||
            text.includes('transparent') ||
            text.includes('public state') ||
            text.includes('immutable');
    }

    private hasToken(parsed: ParsedIdea): boolean {
        return parsed.token_mentions.length > 0;
    }

    private tokenHasUtility(text: string): boolean {
        return this.matchesPatterns(text, UTILITY_PATTERNS);
    }

    private extractTokenUtility(text: string): string {
        const utilityPatterns = [
            /(?:token|coin)\s+(?:is used|provides|enables|grants)\s+([^.]+)/gi,
            /(?:with|using)\s+(?:the|our)\s+token[^.]*(?:can|will)\s+([^.]+)/gi
        ];

        for (const pattern of utilityPatterns) {
            const match = text.match(pattern);
            if (match && match[1]) {
                return match[1].trim().substring(0, 200);
            }
        }

        return 'Utility not clearly defined';
    }

    private tokenLinkedToValue(text: string): boolean {
        return text.includes('fee') ||
            text.includes('revenue') ||
            text.includes('profit sharing') ||
            text.includes('burn') ||
            text.includes('buyback');
    }

    private hasIncentiveAlignment(text: string): boolean {
        return text.includes('incentive') ||
            text.includes('aligned') ||
            text.includes('stake') ||
            text.includes('skin in the game');
    }

    private hasInfiniteInflation(text: string): boolean {
        return text.includes('unlimited supply') ||
            text.includes('no cap') ||
            (text.includes('emission') && !text.includes('decreasing emission'));
    }

    private controlsFunds(text: string): boolean {
        return text.includes('vault') ||
            text.includes('pool') ||
            text.includes('treasury') ||
            text.includes('deposit') ||
            text.includes('stake') ||
            text.includes('lock');
    }

    private hasUnsafeUpgrade(text: string): boolean {
        const hasUpgrade = text.includes('upgrade') || text.includes('proxy');
        const hasTimelock = text.includes('timelock') || text.includes('time lock') || text.includes('delay');
        return hasUpgrade && !hasTimelock;
    }

    private hasDecentralizedOracle(text: string): boolean {
        return text.includes('pyth') ||
            text.includes('chainlink') ||
            text.includes('switchboard') ||
            text.includes('decentralized oracle');
    }

    private promisesGuaranteedProfit(text: string): boolean {
        return text.includes('guaranteed') && (text.includes('profit') || text.includes('return') || text.includes('apy'));
    }

    private rwaWithoutLegal(parsed: ParsedIdea, text: string): boolean {
        const isRWA = parsed.project_type === 'RWA' ||
            text.includes('real world asset') ||
            text.includes('tokenized property');
        const hasLegalMention = text.includes('legal') ||
            text.includes('compliant') ||
            text.includes('regulation') ||
            text.includes('spv') ||
            text.includes('securities');

        return isRWA && !hasLegalMention;
    }

    private teamIsAnonymous(text: string): boolean {
        return text.includes('anonymous team') ||
            text.includes('anon team') ||
            (text.includes('doxxed') && text.includes('not'));
    }

    private isBuzzwordHeavy(text: string): boolean {
        const buzzwordCount = BUZZWORDS.filter(b => text.includes(b)).length;
        return buzzwordCount >= 3;
    }

    private detectBuzzwords(text: string): string[] {
        return BUZZWORDS.filter(b => text.includes(b));
    }

    private isNetworkSpecific(parsed: ParsedIdea): boolean {
        const text = parsed.raw_text.toLowerCase();
        const networks = ['solana', 'ethereum', 'polygon', 'arbitrum', 'optimism', 'base', 'avalanche', 'cosmos', 'near', 'aptos', 'sui'];
        return networks.some(n => text.includes(n)) ||
            parsed.blockchain_mentions.some(b => networks.some(n => b.includes(n))) ||
            ['anchor', 'spl', 'pda', 'evm', 'solidity', 'move', 'cosmwasm'].some(s => text.includes(s));
    }

    private extractEcosystemFeatures(text: string): string[] {
        const ecosystemFeatures = [
            'anchor', 'spl token', 'pda', 'cpi', 'evm', 'solidity', 'move', 'cosmwasm',
            'jupiter', 'raydium', 'uniswap', 'aave', 'curve', 'eigenlayer',
            'metaplex', 'pyth', 'chainlink', 'jito', 'compressed nft'
        ];

        return ecosystemFeatures.filter(f => text.includes(f));
    }
}

export const claimExtractor = new ClaimExtractor();
