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
      { label: 'Introduction', items: ['guides/overview', 'guides/how-it-works', 'guides/quickstart', 'guides/compatibility'] },
      { label: 'For authors', items: ['guides/creating-prompts', 'guides/format-reference', 'guides/arguments', 'guides/using-skills', 'guides/using-mcp', 'guides/packaging', 'guides/examples', 'guides/example-create-website', 'guides/evaluating-prompts', 'guides/troubleshooting'] },
      { label: 'For implementers', items: ['guides/client-integration', 'guides/conformance', 'guides/security', 'guides/design-decisions'] },
      { label: 'Reference', items: ['reference/specification', 'guides/versioning', 'guides/changes', 'guides/review', 'guides/governance'] }
    ]
  })]
});
