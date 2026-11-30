import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('server-only', () => ({}));

vi.mock('./server', () => ({
  buildQuery: (params: Record<string, unknown>) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === '') continue;
      search.set(key, String(value));
    }
    const query = search.toString();
    return query ? `?${query}` : '';
  },
  serverFetch: vi.fn(),
}));

import { serverFetch } from './server';
import { getArticles, getArticleBySlug } from './articles';

const mockedFetch = vi.mocked(serverFetch);

beforeEach(() => {
  mockedFetch.mockReset();
});

describe('getArticles', () => {
  it('returns the server response', async () => {
    const page = { data: [{ id: 'a1' }], total: 1, page: 1, limit: 9, totalPages: 1 };
    mockedFetch.mockResolvedValue(page);

    const result = await getArticles({ page: 2, limit: 9 });

    expect(result).toEqual(page);
    expect(mockedFetch).toHaveBeenCalledWith('/articles?page=2&limit=9');
  });

  it('falls back to an empty page on error', async () => {
    mockedFetch.mockRejectedValue(new Error('boom'));

    const result = await getArticles({ limit: 9 });

    expect(result.data).toEqual([]);
    expect(result.limit).toBe(9);
  });
});

describe('getArticleBySlug', () => {
  it('encodes the slug and returns the article', async () => {
    mockedFetch.mockResolvedValue({ id: 'a1', slug: 'a b' });

    const result = await getArticleBySlug('a b');

    expect(result).toEqual({ id: 'a1', slug: 'a b' });
    expect(mockedFetch).toHaveBeenCalledWith('/articles/slug/a%20b');
  });

  it('returns null on error', async () => {
    mockedFetch.mockRejectedValue(new Error('boom'));

    await expect(getArticleBySlug('x')).resolves.toBeNull();
  });
});