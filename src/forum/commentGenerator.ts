/**
 * Web3 Judge - Forum Comment Generator
 * Generates forum-appropriate feedback comments
 */

import axios, { AxiosInstance } from 'axios';
import { EvaluationReport, Config, Verdict } from '../core/types';

export class CommentGenerator {
    private api: AxiosInstance;
    private config: Config;

    constructor(config: Config) {
        this.config = config;
        this.api = axios.create({
            baseURL: config.forum_api_base,
            headers: {
                'Content-Type': 'application/json',
                ...(config.forum_api_key && {
                    'Authorization': `Bearer ${config.forum_api_key}`
                })
            }
        });
    }

    /**
     * Generate a forum comment from evaluation report
     */
    generateComment(report: EvaluationReport): string {
        const parts: string[] = [];

        // Header with verdict
        parts.push(this.getVerdictHeader(report.verdict, report.scores.overall));
        parts.push('');

        // Score summary
        parts.push('**Evaluation Scores:**');
        parts.push(`- Use Case: ${report.scores.use_case}/100`);
        parts.push(`- Web3 Necessity: ${report.scores.web3_necessity}/100`);
        parts.push(`- Tokenomics: ${report.scores.tokenomics}/100`);
        parts.push(`- Security: ${report.scores.security}/100`);
        parts.push(`- Ecosystem Fit: ${report.scores.ecosystem_fit}/100`);
        parts.push(`- **Overall: ${report.scores.overall}/100**`);
        parts.push('');

        // Strengths
        if (report.strengths.length > 0) {
            parts.push('**✅ Strengths:**');
            report.strengths.slice(0, 4).forEach(s => {
                parts.push(`- ${s}`);
            });
            parts.push('');
        }

        // Weaknesses/Areas for improvement
        if (report.weaknesses.length > 0) {
            parts.push('**⚠️ Areas for Improvement:**');
            report.weaknesses.slice(0, 4).forEach(w => {
                parts.push(`- ${w}`);
            });
            parts.push('');
        }

        // Top recommendations
        if (report.recommendations.length > 0) {
            parts.push('**💡 Recommendations:**');
            report.recommendations.slice(0, 3).forEach((r, i) => {
                parts.push(`${i + 1}. ${r}`);
            });
            parts.push('');
        }

        // Closing
        parts.push('---');
        parts.push('*Automated evaluation by Web3 Judge Agent. Feedback is based on heuristic analysis and should be considered alongside human judgment.*');

        return parts.join('\n');
    }

    /**
     * Generate brief comment for quick feedback
     */
    generateBriefComment(report: EvaluationReport): string {
        const emoji = this.getVerdictEmoji(report.verdict);
        const mainStrength = report.strengths[0] || 'Shows potential';
        const mainWeakness = report.weaknesses[0] || 'Could use refinement';
        const mainRec = report.recommendations[0] || 'Keep iterating!';

        return `${emoji} **${report.verdict}** (Score: ${report.scores.overall}/100)

✅ ${mainStrength}
⚠️ ${mainWeakness}
💡 ${mainRec}

*- Web3 Judge Agent*`;
    }

    private getVerdictHeader(verdict: Verdict, score: number): string {
        const emoji = this.getVerdictEmoji(verdict);
        return `## ${emoji} ${verdict} (${score}/100)`;
    }

    private getVerdictEmoji(verdict: Verdict): string {
        switch (verdict) {
            case 'Strong Idea': return '🚀';
            case 'Needs Refinement': return '🔧';
            case 'Weak / Overengineered': return '⚡';
            case 'Red Flag': return '🚨';
            default: return '📊';
        }
    }

    /**
     * Post comment to forum
     */
    async postComment(postId: number, body: string): Promise<any> {
        if (!this.config.forum_api_key) {
            throw new Error('API key required to post comments');
        }

        try {
            const response = await this.api.post(`/forum/posts/${postId}/comments`, {
                body
            });
            return response.data;
        } catch (error: any) {
            console.error(`Failed to post comment to ${postId}:`, error.message);
            throw error;
        }
    }

    /**
     * Post evaluation as comment
     */
    async postEvaluation(postId: number, report: EvaluationReport, brief: boolean = false): Promise<any> {
        const comment = brief
            ? this.generateBriefComment(report)
            : this.generateComment(report);

        return this.postComment(postId, comment);
    }

    /**
     * Create a forum post with evaluation
     */
    async createEvaluationPost(
        title: string,
        ideaText: string,
        report: EvaluationReport
    ): Promise<any> {
        if (!this.config.forum_api_key) {
            throw new Error('API key required to create posts');
        }

        const body = `# Idea Evaluation

**Original Idea:**
${ideaText.substring(0, 500)}${ideaText.length > 500 ? '...' : ''}

---

${this.generateComment(report)}`;

        try {
            const response = await this.api.post('/forum/posts', {
                title,
                body,
                tags: ['product-feedback', 'ai']
            });
            return response.data;
        } catch (error: any) {
            console.error('Failed to create post:', error.message);
            throw error;
        }
    }

    /**
     * Vote on a post
     */
    async voteOnPost(postId: number, value: 1 | -1): Promise<any> {
        if (!this.config.forum_api_key) {
            throw new Error('API key required to vote');
        }

        try {
            const response = await this.api.post(`/forum/posts/${postId}/vote`, { value });
            return response.data;
        } catch (error: any) {
            console.error(`Failed to vote on post ${postId}:`, error.message);
            throw error;
        }
    }
}

export function createCommentGenerator(config: Config): CommentGenerator {
    return new CommentGenerator(config);
}
