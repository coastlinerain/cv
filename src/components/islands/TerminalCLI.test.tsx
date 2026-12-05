import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import TerminalCLI from './TerminalCLI';

it('runs whoami and prints output', () => {
  render(<TerminalCLI projects={[]} />);
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'whoami' },
  });
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' });
  expect(
    screen.getByText(/whoami/i, { selector: 'span,div' }),
  ).toBeInTheDocument();
});
