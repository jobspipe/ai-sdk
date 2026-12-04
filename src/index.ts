import { tool } from 'ai';
import { z } from 'zod';

export interface JobsPipeOptions {
  /** Your JobsPipe API key (jp_live_...). Defaults to process.env.JOBSPIPE_API_KEY. */
  apiKey?: string;
  /** Override the API base URL. Defaults to https://api.jobspipe.dev. */
  baseUrl?: string;
  /** Custom fetch, for tests or proxies. */
  fetch?: typeof fetch;
}

const DEFAULT_BASE_URL = 'https://api.jobspipe.dev';

async function call(
  path: string,
  body: unknown,
  options: JobsPipeOptions,
): Promise<unknown> {
  const apiKey = options.apiKey ?? process.env.JOBSPIPE_API_KEY;
  if (!apiKey) {
    throw new Error(
      'JobsPipe API key missing. Set JOBSPIPE_API_KEY or pass { apiKey }. Get a free key at https://jobspipe.dev/signup.',
    );
  }
  const doFetch = options.fetch ?? fetch;
  const res = await doFetch(`${options.baseUrl ?? DEFAULT_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`JobsPipe API error ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return res.json();
}

/** Search live, deduplicated job postings from 30+ ATS feeds and job boards. */
export const searchJobs = (options: JobsPipeOptions = {}) =>
  tool({
    description:
      'Search live job postings by title, company, location, skills and freshness. Returns normalized postings from 30+ ATS feeds and job boards. Uses the caller\'s JobsPipe credits.',
    inputSchema: z.object({
      jobTitles: z.array(z.string()).max(60).optional().describe('Match jobs whose title contains any of these.'),
      companyNames: z.array(z.string()).max(100).optional().describe('Match jobs at companies whose name contains any of these.'),
      countryCodes: z.array(z.string().length(2)).optional().describe('ISO alpha-2 country codes, e.g. US, GB.'),
      skills: z.array(z.string()).optional().describe('Skill slugs, e.g. python, kubernetes.'),
      remote: z.boolean().optional().describe('true for remote-only, false to exclude remote.'),
      postedWithinDays: z.number().int().min(0).max(365).optional().describe('Only postings newer than this many days.'),
      limit: z.number().int().min(1).max(100).default(10).describe('Maximum postings to return. Each new posting costs one credit.'),
    }),
    execute: async (input) =>
      call(
        '/v1/jobs/search',
        {
          job_title_or: input.jobTitles,
          company_name_or: input.companyNames,
          job_country_code_or: input.countryCodes,
          skills_or: input.skills,
          remote: input.remote,
          posted_at_max_age_days: input.postedWithinDays,
          limit: input.limit,
        },
        options,
      ),
  });

/** Detect the technologies a company serves on its public domain. */
export const detectTechStack = (options: JobsPipeOptions = {}) =>
  tool({
    description:
      "Scan a company domain and report the frameworks, CDNs, analytics, payments and SaaS widgets it serves, each with a confidence score.",
    inputSchema: z.object({
      domain: z.string().describe('The domain to scan, e.g. stripe.com.'),
    }),
    execute: async ({ domain }) => call('/v1/stack/scan', { domain }, options),
  });

/** Both tools, ready to spread into generateText({ tools }). */
export const jobspipeTools = (options: JobsPipeOptions = {}) => ({
  searchJobs: searchJobs(options),
  detectTechStack: detectTechStack(options),
});
