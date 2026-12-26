import { afterEach, expect, it, vi } from 'vitest';
import worker from '../trigger/worker.mjs';

afterEach(() => vi.unstubAllGlobals());

it('starts the workflow on main with the token', async () => {
  const call = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', call);
  await worker.scheduled(null, { GITHUB_TOKEN: 't' });
  const [url, init] = call.mock.calls[0]!;
  expect(url).toMatch(/fetch-data\.yml\/dispatches$/);
  expect(init).toMatchObject({ method: 'POST', body: '{"ref":"main"}', headers: { authorization: 'Bearer t' } });
});
it('fails visibly when GitHub refuses', async () => {
  vi.stubGlobal('fetch', async () => new Response('Bad credentials', { status: 401 }));
  await expect(worker.scheduled(null, { GITHUB_TOKEN: 'x' })).rejects.toThrow('401');
});
