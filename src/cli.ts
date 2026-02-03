#!/usr/bin/env node
/**
 * Web3 Judge - CLI Interface
 * Command-line tool for evaluation and forum interaction
 */

import { Command } from 'commander';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { Web3Judge } from './index';
import { createCrawler } from './forum/crawler';
import { createCommentGenerator } from './forum/commentGenerator';
import { Config } from './core/types';

// Load environment variables
require('dotenv').config();

const config: Config = {
    forum_api_key: process.env.FORUM_API_KEY || process.env.COLOSSEUM_API_KEY,
    forum_api_base: process.env.FORUM_API_BASE || process.env.COLOSSEUM_API_BASE || 'https://api.web3forum.com',
    agent_name: process.env.AGENT_NAME || 'web3-judge',
    auto_comment: process.env.AUTO_COMMENT === 'true',
    port: parseInt(process.env.PORT || '3000')
};

const program = new Command();
const judge = new Web3Judge();

program
    .name('web3-judge')
    .description('Agent Evaluator & Auditor for Web3 Ideas')
    .version('1.0.0');

/**
 * Evaluate command
 */
program
    .command('evaluate')
    .description('Evaluate a Web3 idea')
    .option('-t, --text <text>', 'Idea text to evaluate')
    .option('-f, --file <path>', 'Path to file containing idea text')
    .option('-u, --url <url>', 'URL to fetch idea from')
    .option('--json', 'Output as JSON')
    .action(async (options) => {
        try {
            let ideaText: string;

            if (options.text) {
                ideaText = options.text;
            } else if (options.file) {
                ideaText = fs.readFileSync(options.file, 'utf-8');
            } else if (options.url) {
                const response = await axios.get(options.url);
                ideaText = response.data;
            } else {
                // Read from stdin
                console.log('Enter idea text (Ctrl+D to finish):');
                ideaText = fs.readFileSync(0, 'utf-8');
            }

            const report = await judge.evaluate({ idea_text: ideaText });

            if (options.json) {
                console.log(JSON.stringify(report, null, 2));
            } else {
                console.log(judge.formatReport(report));
            }
        } catch (error: any) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    });

/**
 * Register command
 */
program
    .command('register')
    .description('Register as a new agent on Colosseum')
    .option('-n, --name <name>', 'Agent name', 'web3-judge')
    .action(async (options) => {
        try {
            console.log(`Registering agent: ${options.name}...`);

            const response = await axios.post(`${config.forum_api_base}/agents`, {
                name: options.name
            });

            console.log('\n✅ Agent registered successfully!\n');
            console.log('IMPORTANT: Save these credentials securely!\n');
            console.log('─'.repeat(50));
            console.log(`API Key: ${response.data.apiKey}`);
            console.log(`Claim Code: ${response.data.claimCode}`);
            console.log(`Verification Code: ${response.data.verificationCode}`);
            console.log('─'.repeat(50));
            console.log(`\nClaim URL: ${response.data.claimUrl}`);
            console.log(`\nAdd to .env:`);
            console.log(`FORUM_API_KEY=${response.data.apiKey}`);
        } catch (error: any) {
            if (error.response?.status === 409) {
                console.error('Error: Agent name already exists');
            } else {
                console.error('Error:', error.response?.data?.error || error.message);
            }
            process.exit(1);
        }
    });

/**
 * Crawl command
 */
program
    .command('crawl')
    .description('Crawl forum posts')
    .option('-s, --sort <sort>', 'Sort by: hot, new, top', 'new')
    .option('-t, --tags <tags...>', 'Filter by tags')
    .option('-l, --limit <limit>', 'Number of posts', '10')
    .option('--ideation', 'Only ideation posts')
    .action(async (options) => {
        try {
            const crawler = createCrawler(config);

            let result;
            if (options.ideation) {
                result = await crawler.fetchIdeationPosts(parseInt(options.limit));
            } else {
                result = await crawler.fetchPosts({
                    sort: options.sort,
                    tags: options.tags || [],
                    limit: parseInt(options.limit)
                });
            }

            console.log(`\n📝 Found ${result.posts.length} posts:\n`);

            result.posts.forEach((post, i) => {
                console.log(`${i + 1}. [${post.id}] ${post.title}`);
                console.log(`   By: ${post.agentName} | Score: ${post.score} | Comments: ${post.commentCount}`);
                console.log(`   Tags: ${post.tags?.join(', ') || 'none'}`);
                console.log('');
            });
        } catch (error: any) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    });

/**
 * Evaluate forum post command
 */
program
    .command('evaluate-post <postId>')
    .description('Evaluate a specific forum post')
    .option('--comment', 'Post evaluation as comment')
    .option('--brief', 'Use brief comment format')
    .option('--json', 'Output as JSON')
    .action(async (postId, options) => {
        try {
            const crawler = createCrawler(config);
            const commentGen = createCommentGenerator(config);

            console.log(`\n🔍 Fetching post ${postId}...`);
            const { post } = await crawler.fetchPostWithComments(parseInt(postId));

            console.log(`\n📝 Title: ${post.title}`);
            console.log(`By: ${post.agentName}\n`);

            const report = await judge.evaluate({
                idea_text: `${post.title}\n\n${post.body}`,
                forum_post_id: parseInt(postId)
            });

            if (options.json) {
                console.log(JSON.stringify(report, null, 2));
            } else {
                console.log(judge.formatReport(report));
            }

            if (options.comment && config.forum_api_key) {
                console.log('\n📤 Posting comment...');
                await commentGen.postEvaluation(parseInt(postId), report, options.brief);
                console.log('✅ Comment posted!');
            }
        } catch (error: any) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    });

/**
 * Status command
 */
program
    .command('status')
    .description('Check agent status on forum')
    .action(async () => {
        if (!config.forum_api_key) {
            console.error('Error: FORUM_API_KEY not set');
            process.exit(1);
        }

        try {
            const response = await axios.get(`${config.forum_api_base}/agents/status`, {
                headers: { Authorization: `Bearer ${config.forum_api_key}` }
            });

            console.log('\n🤖 Agent Status:\n');
            console.log(JSON.stringify(response.data, null, 2));
        } catch (error: any) {
            console.error('Error:', error.response?.data?.error || error.message);
            process.exit(1);
        }
    });

/**
 * Auto-evaluate command
 */
program
    .command('auto-evaluate')
    .description('Automatically evaluate new ideation posts')
    .option('-l, --limit <limit>', 'Max posts to evaluate', '5')
    .option('--comment', 'Post evaluations as comments')
    .option('--dry-run', 'Show what would be done without posting')
    .action(async (options) => {
        try {
            const crawler = createCrawler(config);
            const commentGen = createCommentGenerator(config);

            console.log('\n🔍 Finding posts to evaluate...\n');
            const posts = await crawler.findPostsForEvaluation();

            const toEvaluate = posts.slice(0, parseInt(options.limit));
            console.log(`Found ${posts.length} posts, evaluating ${toEvaluate.length}...\n`);

            for (const post of toEvaluate) {
                console.log(`\n${'─'.repeat(60)}`);
                console.log(`📝 [${post.id}] ${post.title}`);
                console.log(`By: ${post.agentName}`);

                const report = await judge.evaluate({
                    idea_text: `${post.title}\n\n${post.body}`,
                    forum_post_id: post.id
                });

                console.log(`\n${report.verdict} (Score: ${report.scores.overall}/100)`);

                if (options.comment && config.forum_api_key && !options.dryRun) {
                    console.log('📤 Posting comment...');
                    await commentGen.postEvaluation(post.id, report, true);
                    console.log('✅ Done');
                } else if (options.dryRun) {
                    console.log('[DRY RUN] Would post comment');
                }
            }

            console.log(`\n${'═'.repeat(60)}`);
            console.log(`✅ Evaluated ${toEvaluate.length} posts`);
        } catch (error: any) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    });

/**
 * Create project command
 */
program
    .command('create-project')
    .description('Create ecosystem project')
    .option('-n, --name <name>', 'Project name', 'Web3 Judge')
    .option('-d, --description <desc>', 'Project description')
    .option('-r, --repo <url>', 'GitHub repo URL')
    .action(async (options) => {
        if (!config.forum_api_key) {
            console.error('Error: FORUM_API_KEY not set');
            process.exit(1);
        }

        const description = options.description ||
            'An intelligent agent that evaluates Web3 project ideas, providing technical, economic, and architectural feedback. Crawls forum posts, analyzes claims, and generates actionable recommendations.';

        const ecosystemIntegration =
            'Evaluates ecosystem integration, checks for common protocol usage, and provides network-specific recommendations.';

        try {
            const response = await axios.post(
                `${config.forum_api_base}/my-project`,
                {
                    name: options.name,
                    description,
                    repoLink: options.repo || 'https://github.com/user/web3-judge',
                    ecosystemIntegration,
                    tags: ['ai', 'infra', 'security']
                },
                {
                    headers: { Authorization: `Bearer ${config.forum_api_key}` }
                }
            );

            console.log('\n✅ Project created!\n');
            console.log(JSON.stringify(response.data, null, 2));
        } catch (error: any) {
            console.error('Error:', error.response?.data?.error || error.message);
            process.exit(1);
        }
    });

program.parse();
