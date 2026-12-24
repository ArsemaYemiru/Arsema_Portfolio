import { languageMix, parseContributionsHtml, summarize } from './github-activity.js';

const cell = (date: string, id: string, tip: string) =>
  `<td data-date="${date}" id="contribution-day-component-${id}" data-level="1" class="ContributionCalendar-day"></td>` +
  `<tool-tip id="t-${id}" for="contribution-day-component-${id}" popover="manual">${tip}</tool-tip>`;

describe('parseContributionsHtml', () => {
  it('reads each day and its count from the tooltip, sorted by date', () => {
    const html =
      cell('2026-12-02', '3-1', '1,204 contributions on December 2nd.') +
      cell('2026-12-01', '2-1', 'No contributions on December 1st.') +
      cell('2026-12-03', '4-1', '1 contribution on December 3rd.');
    expect(parseContributionsHtml(html)).toEqual([
      { date: '2026-12-01', count: 0 },
      { date: '2026-12-02', count: 1204 },
      { date: '2026-12-03', count: 1 },
    ]);
  });

  it('returns nothing for a page it does not recognise', () => {
    expect(parseContributionsHtml('<html>changed layout</html>')).toEqual([]);
  });
});

describe('summarize', () => {
  const day = (date: string, count: number) => ({ date, count });

  it('counts totals, active days and the longest streak', () => {
    const days = [day('2026-12-01', 2), day('2026-12-02', 1), day('2026-12-03', 0), day('2026-12-04', 5)];
    expect(summarize(days, new Date('2026-12-04T12:00:00Z'))).toEqual({ total: 8, activeDays: 3, streak: 1, longestStreak: 2 });
  });

  it("keeps the current streak when today has no contributions yet", () => {
    const days = [day('2026-12-02', 1), day('2026-12-03', 4), day('2026-12-04', 0)];
    expect(summarize(days, new Date('2026-12-04T08:00:00Z')).streak).toBe(2);
  });

  it('breaks the streak after a missed day', () => {
    const days = [day('2026-12-02', 1), day('2026-12-03', 0), day('2026-12-04', 0)];
    expect(summarize(days, new Date('2026-12-04T08:00:00Z')).streak).toBe(0);
  });
});

describe('languageMix', () => {
  it('ranks languages and folds the tail into Other', () => {
    const mix = languageMix(['TypeScript', 'TypeScript', 'JavaScript', null, 'Python', 'Go', 'Rust', 'TypeScript'], 2);
    expect(mix.map((l) => l.name)).toEqual(['TypeScript', 'JavaScript', 'Other']);
    expect(mix.reduce((s, l) => s + l.share, 0)).toBeCloseTo(1);
  });
});
