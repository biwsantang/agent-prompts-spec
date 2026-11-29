import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  srcDir: './website/src',
  publicDir: './website/public',
  outDir: './website/dist',
  site: process.env.SITE_URL || 'https://biwsantang.github.io',
  base: process.env.BASE_PATH || '/agent-prompts-spec',
  integrations: [starlight({
    title: 'Agent Prompts',
    description: 'A draft open format for reusable agent prompts.',
    customCss: ['./website/src/styles/custom.css'],
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/biwsantang/agent-prompts-spec' }],
    sidebar: [
      { label: 'Introduction', items: ['guides/overview', 'guides/quickstart', 'guides/examples'] },
      { label: 'For authors', items: ['guides/creating-prompts', 'guides/arguments', 'guides/versioning', 'guides/using-skills', 'guides/using-mcp', 'guides/evaluating-prompts', 'guides/packaging'] },
      { label: 'For implementers', items: ['guides/client-integration', 'guides/conformance', 'guides/design-decisions'] },
      { label: 'Reference', items: ['reference/specification', 'guides/review', 'guides/governance'] }
    ]
  })]
});
