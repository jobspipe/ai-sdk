import test from 'node:test';
import assert from 'node:assert/strict';
import { searchJobs, detectTechStack } from '../src/index.js';

test('searchJobs maps input to the REST body and sends the bearer key', async () => {
  let seen: { url: string; init: RequestInit } | undefined;
  const fakeFetch = (async (url: string, init: RequestInit) => {
    seen = { url, init };
    return new Response(JSON.stringify({ data: [], metadata: {} }), { status: 200 });
  }) as unknown as typeof fetch;
  const t = searchJobs({ apiKey: 'test-key', fetch: fakeFetch });
  const out = await (t as any).execute({ jobTitles: ['data engineer'], countryCodes: ['DE'], limit: 5 }, {});
  assert.deepEqual(out, { data: [], metadata: {} });
  assert.equal(seen!.url, 'https://api.jobspipe.dev/v1/jobs/search');
  assert.equal((seen!.init.headers as Record<string, string>).authorization, 'Bearer test-key');
  const body = JSON.parse(seen!.init.body as string);
  assert.deepEqual(body.job_title_or, ['data engineer']);
  assert.deepEqual(body.job_country_code_or, ['DE']);
  assert.equal(body.limit, 5);
});

test('detectTechStack posts the domain', async () => {
  let body: any;
  const fakeFetch = (async (_u: string, init: RequestInit) => {
    body = JSON.parse(init.body as string);
    return new Response('{}', { status: 200 });
  }) as unknown as typeof fetch;
  await (detectTechStack({ apiKey: 'k', fetch: fakeFetch }) as any).execute({ domain: 'stripe.com' }, {});
  assert.deepEqual(body, { domain: 'stripe.com' });
});

test('missing key throws a helpful error', async () => {
  delete process.env.JOBSPIPE_API_KEY;
  await assert.rejects(() => (searchJobs() as any).execute({ limit: 1 }, {}), /JOBSPIPE_API_KEY/);
});
