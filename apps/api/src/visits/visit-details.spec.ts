import { describeDevice, readCountry, readRef, readSource } from './visit-details.js';

describe('visit details', () => {
  it('names known sources, keeps other hosts, and treats none as direct', () => {
    expect(readSource('https://www.linkedin.com/feed/')).toBe('LinkedIn');
    expect(readSource('android-app://com.linkedin.android/')).toBe('LinkedIn');
    expect(readSource('https://www.google.com.et/')).toBe('Google');
    expect(readSource('https://notgithub.com/')).toBe('notgithub.com');
    expect(readSource(undefined)).toBeNull();
    expect(readSource('nonsense')).toBeNull();
  });

  it('describes common devices', () => {
    expect(describeDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Version/19.0 Mobile/15E148 Safari/604.1')).toBe('Phone · iPhone · Safari');
    expect(describeDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0')).toBe('Computer · Windows · Edge');
  });

  it('cleans the link name and country', () => {
    expect(readRef('  Acme \n HR ')).toBe('Acme HR');
    expect(readRef('  ')).toBeNull();
    expect(readCountry('ET')).toBe('ET');
    expect(readCountry('XX')).toBeNull();
    expect(readCountry('T1')).toBeNull();
  });
});
