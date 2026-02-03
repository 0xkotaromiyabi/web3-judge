/**
 * Web3 Judge - REST API Server
 * Exposes evaluation functionality via HTTP endpoints
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { Web3Judge } from '../index';
import { createCrawler, ForumCrawler } from '../forum/crawler';
import { createCommentGenerator, CommentGenerator } from '../forum/commentGenerator';
import { Config, IdeaInput } from '../core/types';

export function createServer(config: Config) {
    const app = express();
    const judge = new Web3Judge();
    const crawler = createCrawler(config);
    const commentGen = createCommentGenerator(config);

    // Middleware
    app.use(express.json());
    app.use(cors()); // Enable CORS for all origins
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
        next();
    });

    // Health check
    app.get('/health', (req: Request, res: Response) => {
        res.json({
            status: 'ok',
            agent: config.agent_name,
            version: '1.0.0'
        });
    });

    /**
     * POST /evaluate
     * Evaluate a Web3 idea
     */
    app.post('/evaluate', async (req: Request, res: Response) => {
        try {
            const { idea_text, project_type, target_users, source_url } = req.body;

            if (!idea_text || typeof idea_text !== 'string') {
                return res.status(400).json({
                    error: 'idea_text is required and must be a string'
                });
            }

            const input: IdeaInput = {
                idea_text,
                project_type,
                target_users,
                source_url
            };

            const report = await judge.evaluate(input);
            res.json({ success: true, report });
        } catch (error: any) {
            console.error('Evaluation error:', error);
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * POST /evaluate/quick
     * Quick evaluation - just score and verdict
     */
    app.post('/evaluate/quick', async (req: Request, res: Response) => {
        try {
            const { idea_text } = req.body;

            if (!idea_text) {
                return res.status(400).json({ error: 'idea_text is required' });
            }

            const result = await judge.quickEvaluate(idea_text);
            res.json({ success: true, ...result });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * GET /forum/posts
     * List forum posts
     */
    app.get('/forum/posts', async (req: Request, res: Response) => {
        try {
            const { sort, tags, limit, offset } = req.query;

            const result = await crawler.fetchPosts({
                sort: sort as any || 'hot',
                tags: tags ? (Array.isArray(tags) ? tags as string[] : [tags as string]) : [],
                limit: parseInt(limit as string) || 20,
                offset: parseInt(offset as string) || 0
            });

            res.json({ success: true, ...result });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * GET /forum/posts/:id
     * Get single post with comments
     */
    app.get('/forum/posts/:id', async (req: Request, res: Response) => {
        try {
            const postId = parseInt(req.params.id);
            const result = await crawler.fetchPostWithComments(postId);
            res.json({ success: true, ...result });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * POST /forum/posts/:id/evaluate
     * Evaluate a forum post and optionally comment
     */
    app.post('/forum/posts/:id/evaluate', async (req: Request, res: Response) => {
        try {
            const postId = parseInt(req.params.id);
            const { auto_comment = false, brief = false } = req.body;

            // Fetch post
            const { post } = await crawler.fetchPostWithComments(postId);

            // Evaluate
            const input: IdeaInput = {
                idea_text: `${post.title}\n\n${post.body}`,
                forum_post_id: postId
            };
            const report = await judge.evaluate(input);

            // Optionally post comment
            let commentResult = null;
            if (auto_comment && config.forum_api_key) {
                commentResult = await commentGen.postEvaluation(postId, report, brief);
            }

            res.json({
                success: true,
                report,
                commented: !!commentResult,
                comment: commentResult
            });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * GET /forum/ideation
     * Get posts needing evaluation
     */
    app.get('/forum/ideation', async (req: Request, res: Response) => {
        try {
            const posts = await crawler.findPostsForEvaluation();
            res.json({ success: true, posts, count: posts.length });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * POST /comment
     * Generate comment text (without posting)
     */
    app.post('/comment', async (req: Request, res: Response) => {
        try {
            const { idea_text, brief = false } = req.body;

            if (!idea_text) {
                return res.status(400).json({ error: 'idea_text is required' });
            }

            const report = await judge.evaluate({ idea_text });
            const comment = brief
                ? commentGen.generateBriefComment(report)
                : commentGen.generateComment(report);

            res.json({ success: true, comment, report });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    /**
     * GET /search
     * Search forum
     */
    app.get('/search', async (req: Request, res: Response) => {
        try {
            const { q, sort, tags, limit } = req.query;

            if (!q) {
                return res.status(400).json({ error: 'q (query) is required' });
            }

            const results = await crawler.searchForum(q as string, {
                sort: sort as any || 'hot',
                tags: tags ? (Array.isArray(tags) ? tags as string[] : [tags as string]) : [],
                limit: parseInt(limit as string) || 20
            });

            res.json({ success: true, results });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    });

    // Error handler
    app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
        console.error('Unhandled error:', err);
        res.status(500).json({ error: 'Internal server error' });
    });

    return app;
}

// Start server if run directly
if (require.main === module) {
    require('dotenv').config();

    const config: Config = {
        forum_api_key: process.env.FORUM_API_KEY || process.env.COLOSSEUM_API_KEY,
        forum_api_base: process.env.FORUM_API_BASE || process.env.COLOSSEUM_API_BASE || 'https://api.web3forum.com',
        agent_name: process.env.AGENT_NAME || 'web3-judge',
        auto_comment: process.env.AUTO_COMMENT === 'true',
        port: parseInt(process.env.PORT || '3000')
    };

    const app = createServer(config);
    const port = config.port;

    app.listen(port, () => {
        console.log(`🧑‍⚖️ Web3 Judge API running on http://localhost:${port}`);
        console.log('');
        console.log('Endpoints:');
        console.log('  POST /evaluate          - Evaluate an idea');
        console.log('  POST /evaluate/quick    - Quick score check');
        console.log('  GET  /forum/posts       - List forum posts');
        console.log('  GET  /forum/posts/:id   - Get post with comments');
        console.log('  POST /forum/posts/:id/evaluate - Evaluate forum post');
        console.log('  GET  /forum/ideation    - Find posts to evaluate');
        console.log('  POST /comment           - Generate comment text');
        console.log('  GET  /search            - Search forum');
        console.log('  GET  /health            - Health check');
    });
}
