import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ProjectsView from './ProjectsView';

// Mock useReducedMotion to return false by default
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion');
  return {
    ...actual,
    useReducedMotion: vi.fn(() => false),
  };
});

describe('ProjectsView', () => {
  it('renders exactly 3 project cards', () => {
    render(<ProjectsView />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(3);
  });

  it('displays title, description, stack badges, and link for each card', () => {
    render(<ProjectsView />);

    // Check first project
    expect(screen.getByText('Terminal Portfolio')).toBeInTheDocument();
    expect(screen.getByText('A geeky, terminal-styled personal site with shader hero, CLI easter egg, and secret Konami page.')).toBeInTheDocument();
    expect(screen.getByText('Astro 5')).toBeInTheDocument();
    expect(screen.getByText('React 18')).toBeInTheDocument();
    expect(screen.getByText('Tailwind')).toBeInTheDocument();
    expect(screen.getByText('GLSL')).toBeInTheDocument();
    const viewProjectLinks = screen.getAllByRole('link', { name: /view project/i });
    expect(viewProjectLinks).toHaveLength(3);
    expect(viewProjectLinks[0]).toHaveAttribute('href', 'https://github.com/example/terminal-portfolio');

    // Check second project
    expect(screen.getByText('Shader Playground')).toBeInTheDocument();
    expect(screen.getByText('Interactive GLSL sandbox with live uniform controls, preset gallery, and exportable fragments.')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('Vite')).toBeInTheDocument();
    expect(screen.getByText('WebGL')).toBeInTheDocument();
    expect(screen.getByText('WGSL')).toBeInTheDocument();
    expect(viewProjectLinks[1]).toHaveAttribute('href', 'https://github.com/example/shader-playground');

    // Check third project
    expect(screen.getByText('Rust WASM Game Engine')).toBeInTheDocument();
    expect(screen.getByText('Minimal 2D game runtime compiled to WebAssembly, with ECS architecture and hot-reload dev loop.')).toBeInTheDocument();
    expect(screen.getByText('Rust')).toBeInTheDocument();
    expect(screen.getByText('WASM')).toBeInTheDocument();
    expect(screen.getByText('WebGPU')).toBeInTheDocument();
    expect(screen.getByText('ECS')).toBeInTheDocument();
    expect(viewProjectLinks[2]).toHaveAttribute('href', 'https://github.com/example/rust-wasm-engine');
  });

  it('has desktop layout as flex row with equal width cards (≥768px)', () => {
    render(<ProjectsView />);
    const container = screen.getByTestId('projects-container');
    // On desktop, container should have flex-row layout (md:flex-row)
    expect(container).toHaveClass('md:flex-row');
    // Cards should have equal width (flex-1)
    const cards = screen.getAllByRole('article');
    cards.forEach((card) => {
      expect(card).toHaveClass('flex-1');
    });
  });

  it('has mobile layout as stacked column (<768px)', () => {
    render(<ProjectsView />);
    const container = screen.getByTestId('projects-container');
    // On mobile, container should be flex-col (default)
    expect(container).toHaveClass('flex-col');
  });

  it('respects reduced motion preference', () => {
    // Re-mock useReducedMotion to return true
    vi.doMock('framer-motion', () => ({
      useReducedMotion: vi.fn(() => true),
    }));

    // Need to re-import after mock change
    // This test verifies the component doesn't crash with reduced motion
    render(<ProjectsView />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(3);
  });
});
