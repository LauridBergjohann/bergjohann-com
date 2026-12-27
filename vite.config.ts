import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import path from 'node:path';
import { lstatSync } from 'node:fs';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

const local = lstatSync('node_modules/@spatial-elements/sveltekit', {
	throwIfNoEntry: false
})?.isSymbolicLink();

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig(({ mode }) => ({
	ssr: { noExternal: ['@spatial-elements/sveltekit'] },
	// Late icon discovery during a hero journey would reload the whole page.
	optimizeDeps: { exclude: ['@lucide/svelte'], include: ['@3dconnexion/3dconnexionjs'] },
	resolve: {
		dedupe: ['svelte', 'three', '@sveltejs/kit', '@page-sections/core', '@page-sections/svelte']
	},
	server: local
		? { fs: { allow: [process.cwd(), path.resolve('../spatial-elements')] } }
		: undefined,
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Browser tests need compiled client/server output, without Vercel's platform packaging.
			// The normal production build still uses the Vercel adapter.
			adapter: mode === 'preview' ? undefined : adapter()
		})
	],
	test: {
		expect: {
			requireAssertions: true
		},
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [
							{
								browser: 'chromium',
								headless: true
							}
						]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			},
			{
				extends: true,
				plugins: [
					// The plugin will run tests for the stories defined in your Storybook config
					// See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
					storybookTest({
						configDir: path.join(import.meta.dirname, '.storybook')
					})
				],
				test: {
					name: 'storybook',
					browser: {
						enabled: true,
						headless: true,
						provider: playwright({}),
						instances: [
							{
								browser: 'chromium'
							}
						]
					}
				}
			}
		]
	}
}));
