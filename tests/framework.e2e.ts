import { test, expect } from '@playwright/test';

test('concurrent server responses keep package labels and breadcrumb URLs local to each request', async ({
	request
}) => {
	const checks = [
		{
			slug: 'de/modellbau',
			crumb: 'Brotkrumennavigation',
			step: 'Nächster Bauschritt',
			popup: 'Popup schließen',
			home: '/de'
		},
		{
			slug: 'en/model-making',
			crumb: 'Breadcrumb',
			step: 'Next building step',
			popup: 'Close popup',
			home: '/en'
		}
	];
	await Promise.all(
		checks.map(async ({ slug, crumb, step, popup, home }, i) => {
			const response = await request.get('/' + slug + '/brick-design/brick-volcano-atv');
			expect(response.ok()).toBe(true);
			const html = (await response.text()).split('<script type="application/json"')[0];
			for (const label of [crumb, step, popup])
				expect(html).toContain('aria-label="' + label + '"');
			const trail = html.split('aria-label="' + crumb + '"')[1].split('</nav>')[0];
			const links = Array.from(
				trail.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g),
				([, href]) => new URL(href, response.url()).href
			);
			expect(links).toEqual(
				[home, '/' + slug, '/' + slug + '/brick-design'].map(
					(path) => new URL(path, response.url()).href
				)
			);
			const other = checks[1 - i];
			for (const label of [other.crumb, other.step, other.popup])
				expect(html).not.toContain('aria-label="' + label + '"');
		})
	);
});

test('article sections inherit the reading measure and use the navigation parent', async ({
	page
}) => {
	await page.goto('/de/blog/spatial-elements-1-0-0');
	const trail = page.getByRole('navigation', { name: 'Brotkrumennavigation' });
	await expect(trail.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/de/blog');
	await expect(page.locator('#blog-heading')).toHaveAttribute('data-reading', 'true');
	await expect(page.locator('[data-reading] .ps-media-text').first()).toBeVisible();
	await expect(page.locator('#blog-heading .ps-prose p').first()).toHaveCSS('font-size', '16px');
});
