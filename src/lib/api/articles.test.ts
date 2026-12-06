import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('server-only', () => ({}));

vi.mock('./server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./server')>();
  return {
    ...actual,
    serverFetch: vi.fn(),
  };
});

import { ApiError, serverFetch } from './server';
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

  it('rethrows non-404 errors', async () => {
    mockedFetch.mockRejectedValue(new Error('boom'));

    await expect(getArticleBySlug('x')).rejects.toThrow('boom');
  });

  it('returns null when the article is not found', async () => {
    mockedFetch.mockRejectedValue(new ApiError('not found', 404));

    await expect(getArticleBySlug('x')).resolves.toBeNull();
  });
});