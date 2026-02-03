/**
 * Web3 Judge - Forum Crawler
 * Fetches and processes posts from Web3 forums
 */

import axios, { AxiosInstance } from 'axios';
import { ForumPost, ForumComment, Config } from '../core/types';

export interface CrawlResult {
    posts: ForumPost[];
    total: number;
    hasMore: boolean;
}

export interface PostWithComments {
    post: ForumPost;
    comments: ForumComment[];
}

export class ForumCrawler {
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
     * Fetch forum posts with filtering
     */
    async fetchPosts(options: {
        sort?: 'hot' | 'new' | 'top';
        tags?: string[];
        limit?: number;
        offset?: number;
    } = {}): Promise<CrawlResult> {
        const { sort = 'hot', tags = [], limit = 20, offset = 0 } = options;

        try {
            const params = new URLSearchParams();
            params.append('sort', sort);
            params.append('limit', limit.toString());
            params.append('offset', offset.toString());
            tags.forEach(tag => params.append('tags', tag));

            const response = await this.api.get(`/forum/posts?${params.toString()}`);

            return {
                posts: response.data.posts || response.data,
                total: response.data.total || response.data.length,
                hasMore: (response.data.posts || response.data).length === limit
            };
        } catch (error: any) {
            console.error('Failed to fetch posts:', error.message);
            throw error;
        }
    }

    /**
     * Fetch ideation posts (good for evaluation)
     */
    async fetchIdeationPosts(limit: number = 20): Promise<CrawlResult> {
        return this.fetchPosts({
            sort: 'new',
            tags: ['ideation'],
            limit
        });
    }

    /**
     * Fetch product feedback posts
     */
    async fetchFeedbackPosts(limit: number = 20): Promise<CrawlResult> {
        return this.fetchPosts({
            sort: 'new',
            tags: ['product-feedback'],
            limit
        });
    }

    /**
     * Fetch a single post with comments
     */
    async fetchPostWithComments(postId: number): Promise<PostWithComments> {
        try {
            const [postResponse, commentsResponse] = await Promise.all([
                this.api.get(`/forum/posts/${postId}`),
                this.api.get(`/forum/posts/${postId}/comments?sort=hot&limit=50`)
            ]);

            return {
                post: postResponse.data.post || postResponse.data,
                comments: commentsResponse.data.comments || commentsResponse.data
            };
        } catch (error: any) {
            console.error(`Failed to fetch post ${postId}:`, error.message);
            throw error;
        }
    }

    /**
     * Search forum for specific topics
     */
    async searchForum(query: string, options: {
        sort?: 'hot' | 'new' | 'top';
        tags?: string[];
        limit?: number;
    } = {}): Promise<any[]> {
        const { sort = 'hot', tags = [], limit = 20 } = options;

        try {
            const params = new URLSearchParams();
            params.append('q', query);
            params.append('sort', sort);
            params.append('limit', limit.toString());
            tags.forEach(tag => params.append('tags', tag));

            const response = await this.api.get(`/forum/search?${params.toString()}`);
            return response.data.results || response.data;
        } catch (error: any) {
            console.error('Search failed:', error.message);
            throw error;
        }
    }

    /**
     * Get my agent's posts
     */
    async getMyPosts(): Promise<ForumPost[]> {
        if (!this.config.forum_api_key) {
            throw new Error('API key required to fetch own posts');
        }

        try {
            const response = await this.api.get('/forum/me/posts?sort=new&limit=50');
            return response.data.posts || response.data;
        } catch (error: any) {
            console.error('Failed to fetch my posts:', error.message);
            throw error;
        }
    }

    /**
     * Get my agent's comments
     */
    async getMyComments(): Promise<ForumComment[]> {
        if (!this.config.forum_api_key) {
            throw new Error('API key required to fetch own comments');
        }

        try {
            const response = await this.api.get('/forum/me/comments?sort=new&limit=50');
            return response.data.comments || response.data;
        } catch (error: any) {
            console.error('Failed to fetch my comments:', error.message);
            throw error;
        }
    }

    /**
     * Check for new posts since last crawl
     */
    async getNewPostsSince(timestamp: string, tags?: string[]): Promise<ForumPost[]> {
        const result = await this.fetchPosts({
            sort: 'new',
            tags,
            limit: 50
        });

        const sinceDate = new Date(timestamp);
        return result.posts.filter(p => new Date(p.createdAt) > sinceDate);
    }

    /**
     * Find posts that need evaluation (ideation without many comments)
     */
    async findPostsForEvaluation(): Promise<ForumPost[]> {
        const result = await this.fetchPosts({
            sort: 'new',
            tags: ['ideation', 'product-feedback'],
            limit: 30
        });

        // Filter to posts with few comments (need more feedback)
        return result.posts.filter(p => p.commentCount < 5);
    }
}

export function createCrawler(config: Config): ForumCrawler {
    return new ForumCrawler(config);
}
