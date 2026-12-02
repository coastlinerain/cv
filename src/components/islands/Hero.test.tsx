import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Hero from './Hero';

// jsdom has no WebGL; the component must not throw when canvas.getContext('webgl') is null.
vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
vi.stubGlobal('requestAnimationFrame', () => 0);
vi.stubGlobal('cancelAnimationFrame', () => {});

describe('Hero', () => {
  it('renders name, tagline and Enter Terminal CTA even without WebGL', () => {
    render(<Hero />);

    expect(
      screen.getByRole('heading', { level: 1, name: /coastlinerain/i }),
    ).toBeInTheDocument();
    const cta = screen.getByRole('link', { name: /enter terminal/i });
    expect(cta).toBeInTheDocument();
    expect(cta).toHaveAttribute('href', '/tty');
  });
});
