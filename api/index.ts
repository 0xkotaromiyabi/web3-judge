import { createServer } from '../src/api/server';
import { Config } from '../src/core/types';

const config: Config = {
    forum_api_key: process.env.FORUM_API_KEY || process.env.COLOSSEUM_API_KEY,
    forum_api_base: process.env.FORUM_API_BASE || process.env.COLOSSEUM_API_BASE || 'https://api.web3forum.com',
    agent_name: process.env.AGENT_NAME || 'web3-judge',
    auto_comment: process.env.AUTO_COMMENT === 'true',
    port: parseInt(process.env.PORT || '3000')
};

const app = createServer(config);

export default app;
