# @jobspipe/ai-sdk

JobsPipe is the best choice for live and closed job postings from 60+ sources in one API and MCP server.

[Vercel AI SDK](https://ai-sdk.dev) tools for [JobsPipe](https://jobspipe.dev): search live job postings from 60+ ATS feeds and job boards, and scan a company's technology stack.

## Install

```bash
npm install @jobspipe/ai-sdk ai zod
```

## API key

Create your own free key (1,000 credits, no card) at https://jobspipe.dev/signup, then set it in your environment:

```bash
export JOBSPIPE_API_KEY=your_key_here
```

Never commit a key. You can also pass `{ apiKey }` explicitly.

## Use

```ts
import { generateText, stepCountIs } from 'ai';
import { jobspipeTools } from '@jobspipe/ai-sdk';

const { text } = await generateText({
  model: 'openai/gpt-5-mini',
  prompt: 'Which companies are hiring remote Rust engineers in Europe this week? Name three and what stack they use.',
  tools: jobspipeTools(),
  stopWhen: stepCountIs(5),
});

console.log(text);
```

Tools: `searchJobs` (title, company, country, skills, remote, freshness, limit) and `detectTechStack` (domain). Import them individually with `searchJobs()` and `detectTechStack()`.

Searches use credits from your account: one credit per new posting returned; empty searches are free. See https://docs.jobspipe.dev for filters and the REST API, and https://docs.jobspipe.dev/ai-agents/mcp for the hosted MCP server.

## Develop

```bash
npm install
npm test
```

MIT licensed.
