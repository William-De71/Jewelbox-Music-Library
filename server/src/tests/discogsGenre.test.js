import { describe, it, expect, vi, afterEach } from 'vitest';
import { discogsGenre, searchDiscogsByQuery } from '../utils/discogs.js';

describe('discogsGenre', () => {
  it('prefers the first style over the broad genre', () => {
    expect(discogsGenre({ genres: ['Rock'], styles: ['Black Metal', 'Doom Metal'] }))
      .toBe('Black Metal');
  });

  it('falls back to the genre when there is no style', () => {
    expect(discogsGenre({ genres: ['Electronic'], styles: [] })).toBe('Electronic');
    expect(discogsGenre({ genres: ['Classical'] })).toBe('Classical');
  });

  it('skips blank entries and trims', () => {
    expect(discogsGenre({ genres: ['Rock'], styles: ['', ' Sludge Metal '] }))
      .toBe('Sludge Metal');
  });

  it('returns an empty string when nothing is known', () => {
    expect(discogsGenre({})).toBe('');
    expect(discogsGenre(null)).toBe('');
  });
});

describe('searchDiscogsByQuery', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('gives each result its precise genre', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({
      ok: true,
      json: async () => ({
        results: [
          { id: 1, title: 'Emperor - Anthems', style: ['Black Metal'], genre: ['Rock'] },
          { id: 2, title: 'Orbital - Snivilisation', genre: ['Electronic'] },
        ],
      }),
    })));

    const results = await searchDiscogsByQuery({ artist: 'Emperor', title: 'Anthems' });
    expect(results.map(r => r.genre)).toEqual(['Black Metal', 'Electronic']);
  });
});
