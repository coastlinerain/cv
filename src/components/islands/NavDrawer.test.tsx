import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NavDrawer from './NavDrawer';

describe('NavDrawer', () => {
  it('renders the three nav items', () => {
    render(<NavDrawer />);

    expect(screen.getByText('Résumé')).toBeInTheDocument();
    expect(screen.getByText('Projects')).toBeInTheDocument();
    expect(screen.getByText('Terminal')).toBeInTheDocument();
  });

  it('opens the drawer when the hamburger is clicked', () => {
    render(<NavDrawer />);

    const button = screen.getByRole('button', {
      name: /open navigation menu/i,
    });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the drawer on Escape', () => {
    render(<NavDrawer />);

    const button = screen.getByRole('button', {
      name: /open navigation menu/i,
    });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
