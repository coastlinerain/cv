import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Clock from './Clock';

describe('Clock', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders zero-padded local time', () => {
    vi.setSystemTime(new Date('2026-12-04T09:07:00'));
    render(<Clock />);
    expect(screen.getByLabelText('Local time')).toHaveTextContent('09:07');
  });

  it('handles midnight and ticks every minute', () => {
    vi.setSystemTime(new Date('2026-12-04T00:00:00'));
    render(<Clock />);
    expect(screen.getByLabelText('Local time')).toHaveTextContent('00:00');
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByLabelText('Local time')).toHaveTextContent('00:01');
  });
});
