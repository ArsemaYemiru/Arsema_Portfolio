import { rateLimitedUntil } from './github.client.js';

const res = (status: number, headers: Record<string, string> = {}) => new Response(null, { status, headers });
const now = Date.UTC(2026, 11, 27);

describe('rateLimitedUntil', () => {
  it('reads the reset time when the quota is used up', () => {
    const reset = now / 1000 + 600;
    expect(rateLimitedUntil(res(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(reset) }), now)).toEqual(new Date(now + 600_000));
  });

  it('prefers retry-after', () => {
    expect(rateLimitedUntil(res(429, { 'retry-after': '30' }), now)).toEqual(new Date(now + 30_000));
  });

  it('does not mistake other failures for a rate limit', () => {
    expect(rateLimitedUntil(res(403, { 'x-ratelimit-remaining': '12' }), now)).toBeNull();
    expect(rateLimitedUntil(res(500), now)).toBeNull();
  });
});
