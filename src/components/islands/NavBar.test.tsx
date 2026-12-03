import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import NavBar from './NavBar';

// Mock useReducedMotion to return false by default
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion');
  return {
    ...actual,
    useReducedMotion: vi.fn(() => false),
  };
});

describe('NavBar', () => {
  const defaultProps = {
    activeView: 'resume' as const,
    onViewChange: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders 3 buttons: Résumé / Projects / Terminal', () => {
    render(<NavBar {...defaultProps} />);

    expect(screen.getByRole('button', { name: /résumé/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /projects/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /terminal/i })).toBeInTheDocument();
  });

  it('applies active state styling and aria-current="page" to active button', () => {
    render(<NavBar {...defaultProps} />);

    const resumeBtn = screen.getByRole('button', { name: /résumé/i });
    const projectsBtn = screen.getByRole('button', { name: /projects/i });
    const terminalBtn = screen.getByRole('button', { name: /terminal/i });

    expect(resumeBtn).toHaveAttribute('aria-current', 'page');
    expect(resumeBtn).toHaveClass('text-accent'); // accent color for active
    expect(projectsBtn).not.toHaveAttribute('aria-current');
    expect(terminalBtn).not.toHaveAttribute('aria-current');
  });

  it('calls onViewChange when button is clicked', async () => {
    const user = userEvent.setup();
    render(<NavBar {...defaultProps} />);

    await user.click(screen.getByRole('button', { name: /projects/i }));
    expect(defaultProps.onViewChange).toHaveBeenCalledWith('projects');

    await user.click(screen.getByRole('button', { name: /terminal/i }));
    expect(defaultProps.onViewChange).toHaveBeenCalledWith('terminal');
  });

  it('supports keyboard navigation: Tab/Shift+Tab between buttons', async () => {
    const user = userEvent.setup();
    render(<NavBar {...defaultProps} />);

    const resumeBtn = screen.getByRole('button', { name: /résumé/i });
    const projectsBtn = screen.getByRole('button', { name: /projects/i });
    const terminalBtn = screen.getByRole('button', { name: /terminal/i });

    // Focus first button explicitly (jsdom doesn't auto-focus)
    resumeBtn.focus();
    expect(resumeBtn).toHaveFocus();

    // Tab from resume to projects
    await user.tab();
    expect(projectsBtn).toHaveFocus();

    // Tab from projects to terminal
    await user.tab();
    expect(terminalBtn).toHaveFocus();

    // Shift+Tab back to projects
    await user.tab({ shift: true });
    expect(projectsBtn).toHaveFocus();
  });

  it('supports keyboard navigation: ArrowLeft/ArrowRight cycle between buttons', async () => {
    const user = userEvent.setup();
    render(<NavBar {...defaultProps} />);

    const resumeBtn = screen.getByRole('button', { name: /résumé/i });
    const projectsBtn = screen.getByRole('button', { name: /projects/i });
    const terminalBtn = screen.getByRole('button', { name: /terminal/i });

    // Focus resume, ArrowRight -> projects
    resumeBtn.focus();
    await user.keyboard('{ArrowRight}');
    expect(projectsBtn).toHaveFocus();

    // ArrowRight -> terminal
    await user.keyboard('{ArrowRight}');
    expect(terminalBtn).toHaveFocus();

    // ArrowRight cycles back to resume
    await user.keyboard('{ArrowRight}');
    expect(resumeBtn).toHaveFocus();

    // ArrowLeft from resume -> terminal
    await user.keyboard('{ArrowLeft}');
    expect(terminalBtn).toHaveFocus();
  });

  it('activates button on Enter/Space keypress', async () => {
    const user = userEvent.setup();
    render(<NavBar {...defaultProps} />);

    const projectsBtn = screen.getByRole('button', { name: /projects/i });
    projectsBtn.focus();

    await user.keyboard('{Enter}');
    expect(defaultProps.onViewChange).toHaveBeenCalledWith('projects');

    vi.clearAllMocks();
    const terminalBtn = screen.getByRole('button', { name: /terminal/i });
    terminalBtn.focus();

    await user.keyboard(' ');
    expect(defaultProps.onViewChange).toHaveBeenCalledWith('terminal');
  });

  it('has fixed top positioning with z-50', () => {
    render(<NavBar {...defaultProps} />);

    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('fixed');
    expect(nav).toHaveClass('top-0');
    expect(nav).toHaveClass('z-50');
  });

  it('is centered horizontally', () => {
    render(<NavBar {...defaultProps} />);

    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('left-1/2');
    expect(nav).toHaveClass('-translate-x-1/2');
  });
});
