import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const routerMocks = vi.hoisted(() => ({
  back: vi.fn(),
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => routerMocks,
}));

import { BackButton } from './back-button';

function mockHistoryLength(length: number) {
  Object.defineProperty(window.history, 'length', {
    configurable: true,
    get: () => length,
  });
}

describe('BackButton', () => {
  beforeEach(() => {
    routerMocks.back.mockClear();
    routerMocks.push.mockClear();
  });

  afterEach(() => {
    Reflect.deleteProperty(window.history, 'length');
  });

  it('renders an accessible back button', () => {
    render(<BackButton />);
    expect(screen.getByRole('button', { name: 'بازگشت' })).toBeInTheDocument();
  });

  it('goes back in history when possible', () => {
    mockHistoryLength(2);
    render(<BackButton />);

    fireEvent.click(screen.getByRole('button', { name: 'بازگشت' }));

    expect(routerMocks.back).toHaveBeenCalledTimes(1);
    expect(routerMocks.push).not.toHaveBeenCalled();
  });

  it('falls back to the given href on a fresh entry', () => {
    mockHistoryLength(1);
    render(<BackButton fallbackHref="/products" />);

    fireEvent.click(screen.getByRole('button', { name: 'بازگشت' }));

    expect(routerMocks.back).not.toHaveBeenCalled();
    expect(routerMocks.push).toHaveBeenCalledWith('/products');
  });
});
