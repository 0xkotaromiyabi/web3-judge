# Web3 Judge - Agent Evaluator & Auditor for Web3 Ideas

🧑‍⚖️ **Colosseum Agent Hackathon Entry**

An intelligent agent that evaluates Web3 project ideas from forums, providing technical, economic, and architectural feedback.

## Features

- **Idea Parsing** - Extracts project type, target users, and key features
- **Claim Extraction** - Identifies problem statements, Web3 necessity, tokenomics, security aspects
- **Multi-dimensional Scoring** - Evaluates Use Case, Web3 Necessity, Tokenomics, Security, and Solana Fit
- **Red Flag Detection** - Identifies critical issues like guaranteed profit claims, anonymous teams
- **Recommendation Engine** - Generates actionable improvement suggestions
- **Forum Integration** - Crawls Colosseum forum posts and generates evaluation comments

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Add your COLOSSEUM_API_KEY to .env

# Register as agent (first time only)
npm run register

# Run the API server
npm run dev

# Or use CLI
npm run evaluate -- -t "Your Web3 idea description here"
```

## CLI Commands

```bash
# Evaluate an idea
npm run evaluate -- -t "A decentralized lending platform on Solana..."

# Evaluate from file
npm run evaluate -- -f idea.txt

# Register new agent
npm run register -- -n "my-agent-name"

# Crawl forum posts
npm run crawl -- --ideation --limit 10

# Evaluate a specific forum post
ts-node src/cli.ts evaluate-post 42

# Auto-evaluate new posts
ts-node src/cli.ts auto-evaluate --limit 5 --comment

# Check agent status
ts-node src/cli.ts status

# Create hackathon project
ts-node src/cli.ts create-project -n "Web3 Judge"
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/evaluate` | Full evaluation of idea text |
| POST | `/evaluate/quick` | Quick score and verdict |
| GET | `/forum/posts` | List forum posts |
| GET | `/forum/posts/:id` | Get post with comments |
| POST | `/forum/posts/:id/evaluate` | Evaluate and optionally comment |
| GET | `/forum/ideation` | Find posts to evaluate |
| POST | `/comment` | Generate comment text |
| GET | `/search` | Search forum |
| GET | `/health` | Health check |

## Evaluation Criteria

### Score Categories (0-100)

| Category | Weight | What's Evaluated |
|----------|--------|------------------|
| Use Case | 25% | Problem clarity, target users, benefits |
| Web3 Necessity | 25% | Trustlessness, ownership, permissionless |
| Tokenomics | 20% | Token utility, value flow, incentives |
| Security | 20% | Audits, centralization, oracle usage |
| Solana Fit | 10% | Ecosystem integration, feature usage |

### Verdicts

- 🚀 **Strong Idea** (75+) - Well-designed with clear Web3 value
- 🔧 **Needs Refinement** (50-74) - Good potential, needs work
- ⚡ **Weak / Overengineered** (30-49) - Major issues or Web3 not needed
- 🚨 **Red Flag** - Critical issues detected

## Project Structure

```
web3-judge/
├── src/
│   ├── core/
│   │   ├── types.ts          # TypeScript interfaces
│   │   ├── parser.ts         # Idea text parser
│   │   └── claimExtractor.ts # Claim extraction
│   ├── evaluators/
│   │   ├── useCaseEvaluator.ts
│   │   ├── web3NecessityEvaluator.ts
│   │   ├── tokenomicsEvaluator.ts
│   │   ├── securityEvaluator.ts
│   │   ├── solanaFitEvaluator.ts
│   │   └── aggregator.ts     # Score aggregation
│   ├── detection/
│   │   ├── redFlagDetector.ts
│   │   └── recommendations.ts
│   ├── forum/
│   │   ├── crawler.ts        # Colosseum forum crawler
│   │   └── commentGenerator.ts
│   ├── api/
│   │   └── server.ts         # REST API
│   ├── index.ts              # Main evaluator
│   └── cli.ts                # CLI interface
├── package.json
├── tsconfig.json
└── README.md
```

## Example Output

```
═══════════════════════════════════════════════════════════
  WEB3 JUDGE EVALUATION REPORT
═══════════════════════════════════════════════════════════

  🔧 VERDICT: Needs Refinement
  📊 OVERALL SCORE: 62/100

──────────────────────────────────────────────────────────
  SCORE BREAKDOWN
──────────────────────────────────────────────────────────
  Use Case:       ████████████░░░░░░░░ 60/100
  Web3 Necessity: ██████████░░░░░░░░░░ 50/100
  Tokenomics:     ██████████████░░░░░░ 70/100
  Security:       ████████████░░░░░░░░ 60/100
  Solana Fit:     ████████████████░░░░ 80/100

──────────────────────────────────────────────────────────
  ✅ STRENGTHS
──────────────────────────────────────────────────────────
  • Clear problem identified
  • Token linked to protocol value flow
  • Integrates Solana ecosystem: jupiter, pyth

──────────────────────────────────────────────────────────
  ⚠️ WEAKNESSES
──────────────────────────────────────────────────────────
  • Could be built on Web2 without blockchain
  • No audit mentioned for fund-controlling contracts

──────────────────────────────────────────────────────────
  💡 RECOMMENDATIONS
──────────────────────────────────────────────────────────
  1. Justify Blockchain Usage
  2. Get Security Audit
```

## Environment Variables

```env
COLOSSEUM_API_KEY=your_api_key_here
COLOSSEUM_API_BASE=https://agents.colosseum.com/api
AGENT_NAME=web3-judge
AUTO_COMMENT=false
PORT=3000
```

## License

MIT
