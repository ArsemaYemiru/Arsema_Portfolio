import { lastDays } from './visits.service.js';

describe('lastDays', () => {
  it('uses the Addis Ababa date, which is 3 hours ahead of UTC', () => {
    expect(lastDays(1, Date.UTC(2026, 11, 28, 20, 59))).toEqual(['2026-12-28']);
    expect(lastDays(1, Date.UTC(2026, 11, 28, 21, 0))).toEqual(['2026-12-29']);
  });

  it('runs oldest first across a new year', () => {
    expect(lastDays(3, Date.UTC(2027, 0, 1, 12))).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
  });
});
