import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ViewTabs from './ViewTabs';

const props = { activeView: 'resume' as const, onViewChange: vi.fn() };

describe('ViewTabs', () => {
  it('renders a tablist with three tabs', () => {
    render(<ViewTabs {...props} />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });

  it('marks only the active tab as selected', () => {
    render(<ViewTabs {...props} />);
    expect(screen.getByRole('tab', { name: /résumé/i })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('tab', { name: /projects/i })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('uses a roving tabindex', () => {
    render(<ViewTabs {...props} />);
    expect(screen.getByRole('tab', { name: /résumé/i })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: /projects/i })).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('moves focus with ArrowRight and ArrowLeft, wrapping', async () => {
    const user = userEvent.setup();
    render(<ViewTabs {...props} />);
    const [resume, projects, terminal] = screen.getAllByRole('tab');
    resume.focus();
    await user.keyboard('{ArrowRight}');
    expect(projects).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(terminal).toHaveFocus();
  });

  it('jumps with Home and End', async () => {
    const user = userEvent.setup();
    render(<ViewTabs {...props} />);
    const [resume, , terminal] = screen.getAllByRole('tab');
    terminal.focus();
    await user.keyboard('{Home}');
    expect(resume).toHaveFocus();
    await user.keyboard('{End}');
    expect(terminal).toHaveFocus();
  });

  it('activates on click', async () => {
    const user = userEvent.setup();
    render(<ViewTabs {...props} />);
    await user.click(screen.getByRole('tab', { name: /terminal/i }));
    expect(props.onViewChange).toHaveBeenCalledWith('terminal');
  });
});
