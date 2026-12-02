// @vitest-environment node
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import reactRenderer from '@astrojs/react/server.js';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import Contact from './Contact.astro';

/**
 * Renders the contact section server-side (Astro container + the React
 * renderer, so the `client:idle` toast island is SSR'd) and returns a parsed
 * DOM so we can assert the exact Netlify Forms attributes without a browser.
 *
 * Runs in a Node environment: the Astro container pulls in esbuild, which
 * requires `TextEncoder().encode() instanceof Uint8Array` to hold — a check
 * that vitest's jsdom realm breaks. `JSDOM` is instantiated explicitly here
 * so DOM parsing still works.
 */
async function renderContact() {
  const container = await AstroContainer.create();
  container.addServerRenderer({ renderer: reactRenderer });
  container.addClientRenderer({
    name: '@astrojs/react',
    entrypoint: '@astrojs/react/client.js',
  });
  const html = await container.renderToString(Contact);
  return new JSDOM(html).window.document;
}

describe('Contact form', () => {
  it('carries the Netlify form + honeypot attributes', async () => {
    const doc = await renderContact();

    const form = doc.querySelector('form[name="contact"]');
    expect(form).not.toBeNull();
    expect(form?.getAttribute('method')).toBe('POST');
    expect(form?.getAttribute('data-netlify')).toBe('true');
    expect(form?.getAttribute('netlify-honeypot')).toBe('bot-field');
  });

  it('has a hidden bot-field honeypot and the named fields', async () => {
    const doc = await renderContact();

    const botField = doc.querySelector('input[name="bot-field"]');
    expect(botField).not.toBeNull();

    expect(doc.querySelector('input[name="name"]')).not.toBeNull();
    expect(doc.querySelector('input[name="email"]')).not.toBeNull();
    expect(doc.querySelector('textarea[name="message"]')).not.toBeNull();
  });
});
