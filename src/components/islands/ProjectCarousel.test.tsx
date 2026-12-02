import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProjectCarousel from './ProjectCarousel';

const projects = [
  {
    title: 'One',
    description: 'd',
    stack: [],
    link: 'https://x.dev',
    image: 'a',
    featured: true,
  },
  {
    title: 'Two',
    description: 'd',
    stack: [],
    link: 'https://x.dev',
    image: 'b',
    featured: false,
  },
];

describe('ProjectCarousel', () => {
  it('renders only featured projects', () => {
    render(<ProjectCarousel projects={projects} />);
    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.queryByText('Two')).not.toBeInTheDocument();
  });
});
