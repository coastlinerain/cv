/** A single tool with an optional contextual note (e.g. "currently learning…"). */
export interface Tool {
  name: string;
  note?: string;
}

/** A named category grouping a list of tools. */
export interface ToolGroup {
  category: string;
  tools: Tool[];
}

/**
 * Grouped list of tools rendered by `src/components/ui/Tools.astro`.
 * Placeholder content — swap for real experience before launch.
 */
export const TOOL_GROUPS: ToolGroup[] = [
  {
    category: 'Languages',
    tools: [
      { name: 'TypeScript' },
      { name: 'JavaScript' },
      { name: 'Rust', note: 'currently learning…' },
    ],
  },
  {
    category: 'Frameworks',
    tools: [{ name: 'React' }, { name: 'Astro' }, { name: 'Node.js' }],
  },
  {
    category: 'Tools',
    tools: [{ name: 'Git' }, { name: 'Docker' }, { name: 'Figma' }],
  },
];
