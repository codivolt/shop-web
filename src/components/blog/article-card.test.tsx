import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('next/link', () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children?: ReactNode;
    href: string;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

import { ArticleCard } from './article-card';
import type { Article } from '@/lib/types';

const article: Article = {
  id: 'a1',
  title: 'راهنمای انتخاب کاغذ رول',
  slug: 'choosing-paper',
  excerpt: 'خلاصه مقاله',
  content: '<p>متن</p>',
  coverImage: '/files/articles/cover.webp',
  authorName: 'نویسنده',
  status: 'published',
  publishedAt: '2024-01-01T00:00:00.000Z',
  metaTitle: null,
  metaDescription: null,
  viewCount: 0,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('ArticleCard', () => {
  it('links to the article detail page', () => {
    render(<ArticleCard article={article} />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/blog/choosing-paper');
  });

  it('renders the title, excerpt and author', () => {
    render(<ArticleCard article={article} />);
    expect(screen.getByText('راهنمای انتخاب کاغذ رول')).toBeInTheDocument();
    expect(screen.getByText('خلاصه مقاله')).toBeInTheDocument();
    expect(screen.getByText('نویسنده')).toBeInTheDocument();
  });
});