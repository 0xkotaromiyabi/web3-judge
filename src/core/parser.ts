/**
 * Web3 Judge - Idea Parser
 * Parses raw idea text into structured format
 */

import { IdeaInput, ParsedIdea, ProjectType } from './types';

// Keywords for project type detection
const PROJECT_TYPE_KEYWORDS: Record<ProjectType, string[]> = {
    'DeFi': ['defi', 'lending', 'borrowing', 'swap', 'dex', 'amm', 'liquidity', 'yield', 'staking', 'vault'],
    'RWA': ['rwa', 'real world asset', 'tokenized', 'property', 'real estate', 'commodity', 'securities'],
    'NFT': ['nft', 'non-fungible', 'collectible', 'marketplace', 'art', 'pfp', 'metaplex'],
    'Infra': ['infrastructure', 'rpc', 'node', 'validator', 'indexer', 'api', 'sdk', 'protocol'],
    'AI-Web3': ['ai', 'artificial intelligence', 'machine learning', 'ml', 'llm', 'agent', 'autonomous'],
    'Consumer': ['consumer', 'social', 'gaming', 'entertainment', 'lifestyle', 'app'],
    'Payments': ['payment', 'transfer', 'remittance', 'merchant', 'pos', 'checkout', 'solana pay'],
    'Trading': ['trading', 'bot', 'arbitrage', 'market making', 'orderbook', 'perp', 'futures', 'options'],
    'DePIN': ['depin', 'physical infrastructure', 'iot', 'sensor', 'network', 'hardware'],
    'Governance': ['governance', 'dao', 'voting', 'proposal', 'treasury', 'multisig'],
    'Identity': ['identity', 'did', 'credential', 'verification', 'kyc', 'soulbound', 'reputation'],
    'Security': ['security', 'audit', 'monitoring', 'threat', 'detection', 'firewall'],
    'Unknown': []
};

// Blockchain keywords
const BLOCKCHAIN_KEYWORDS = [
    'solana', 'ethereum', 'polygon', 'arbitrum', 'optimism', 'avalanche',
    'bitcoin', 'cosmos', 'sui', 'aptos', 'near', 'layer 2', 'l2', 'rollup'
];

// Ecosystem-specific protocols and infrastructure
const ECOSYSTEM_PROTOCOLS = [
    'jupiter', 'raydium', 'orca', 'marinade', 'jito', 'pyth', 'switchboard',
    'metaplex', 'helius', 'triton', 'anchor', 'spl token', 'pda', 'cpi',
    'kamino', 'sanctum', 'meteora', 'drift', 'mango', 'phantom', 'solflare',
    'uniswap', 'aave', 'curve', 'eigenlayer', 'lido', 'makerdao', 'pancakeswap'
];

// Token-related keywords
const TOKEN_KEYWORDS = [
    'token', 'tokenomics', 'airdrop', 'supply', 'mint', 'burn', 'vesting',
    'governance token', 'utility token', 'staking rewards', 'emission'
];

export class IdeaParser {
    /**
     * Parse raw idea input into structured format
     */
    parse(input: IdeaInput): ParsedIdea {
        const text = input.idea_text.toLowerCase();

        return {
            title: this.extractTitle(input.idea_text),
            description: this.extractDescription(input.idea_text),
            project_type: input.project_type || this.detectProjectType(text),
            target_users: this.extractTargetUsers(text),
            key_features: this.extractFeatures(input.idea_text),
            technical_stack: this.extractTechStack(text),
            blockchain_mentions: this.findMatches(text, BLOCKCHAIN_KEYWORDS),
            token_mentions: this.findMatches(text, TOKEN_KEYWORDS),
            raw_text: input.idea_text
        };
    }

    /**
     * Extract title from idea text (first line or first sentence)
     */
    private extractTitle(text: string): string {
        const lines = text.trim().split('\n');
        const firstLine = lines[0].trim();

        // If first line is short, use it as title
        if (firstLine.length <= 100) {
            return firstLine.replace(/^#+\s*/, ''); // Remove markdown headers
        }

        // Otherwise, extract first sentence
        const firstSentence = text.split(/[.!?]/)[0];
        return firstSentence.substring(0, 100).trim();
    }

    /**
     * Extract description (text after title)
     */
    private extractDescription(text: string): string {
        const lines = text.trim().split('\n');
        if (lines.length > 1) {
            return lines.slice(1).join('\n').trim().substring(0, 500);
        }
        return text.substring(0, 500);
    }

    /**
     * Detect project type from keywords
     */
    private detectProjectType(text: string): ProjectType {
        let maxScore = 0;
        let detectedType: ProjectType = 'Unknown';

        for (const [type, keywords] of Object.entries(PROJECT_TYPE_KEYWORDS)) {
            const score = keywords.filter(kw => text.includes(kw)).length;
            if (score > maxScore) {
                maxScore = score;
                detectedType = type as ProjectType;
            }
        }

        return detectedType;
    }

    /**
     * Extract target users from text
     */
    private extractTargetUsers(text: string): string[] {
        const userPatterns = [
            /(?:for|target(?:ing)?|aimed at|designed for|helps?)\s+([^.,]+(?:users?|traders?|developers?|investors?|creators?|merchants?|businesses?|individuals?|institutions?))/gi,
            /([^.,]+(?:users?|traders?|developers?|investors?|creators?|merchants?|businesses?))\s+(?:can|will|who)/gi
        ];

        const users: string[] = [];
        for (const pattern of userPatterns) {
            const matches = text.matchAll(pattern);
            for (const match of matches) {
                if (match[1]) {
                    users.push(match[1].trim());
                }
            }
        }

        return [...new Set(users)].slice(0, 5);
    }

    /**
     * Extract key features from text
     */
    private extractFeatures(text: string): string[] {
        const features: string[] = [];

        // Look for bullet points
        const bulletMatches = text.match(/[-•*]\s*([^\n]+)/g);
        if (bulletMatches) {
            features.push(...bulletMatches.map(m => m.replace(/^[-•*]\s*/, '').trim()));
        }

        // Look for numbered lists
        const numberedMatches = text.match(/\d+[.)]\s*([^\n]+)/g);
        if (numberedMatches) {
            features.push(...numberedMatches.map(m => m.replace(/^\d+[.)]\s*/, '').trim()));
        }

        return [...new Set(features)].slice(0, 10);
    }

    /**
     * Extract technical stack mentions
     */
    private extractTechStack(text: string): string[] {
        const techKeywords = [
            'rust', 'typescript', 'javascript', 'python', 'anchor', 'react', 'next.js',
            'node.js', 'mongodb', 'postgresql', 'redis', 'graphql', 'rest api',
            'websocket', 'ipfs', 'arweave', 'aws', 'vercel', 'docker'
        ];

        return this.findMatches(text, techKeywords);
    }

    /**
     * Find matching keywords in text
     */
    private findMatches(text: string, keywords: string[]): string[] {
        return keywords.filter(kw => text.includes(kw.toLowerCase()));
    }

    /**
     * Check if text mentions Web3 ecosystem primitives
     */
    isEcosystemRelated(text: string): boolean {
        const lowerText = text.toLowerCase();
        return BLOCKCHAIN_KEYWORDS.some(kw => lowerText.includes(kw)) ||
            ECOSYSTEM_PROTOCOLS.some(kw => lowerText.includes(kw));
    }

    /**
     * Get ecosystem primitive mentions
     */
    getEcosystemMentions(text: string): string[] {
        return this.findMatches(text.toLowerCase(), ECOSYSTEM_PROTOCOLS);
    }
}

export const parser = new IdeaParser();
