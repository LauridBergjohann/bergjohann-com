import { expect, test } from '@playwright/test';

for (const [locale, slug] of [
	['de', 'ueber-mich/veroeffentlichungen'],
	['en', 'about/publications']
] as const) {
	test(`publication covers and link targets in ${locale}`, async ({ page }) => {
		const images = new Set<string>();
		page.on('request', (request) => {
			const path = new URL(request.url()).pathname;
			if (path.startsWith('/images/publications/')) images.add(path);
		});
		await page.goto(`/${locale}/${slug}`);
		const rows = page.locator('#publications [data-ps-section^="publication-"]');
		await expect(rows).toHaveCount(10);
		await expect(rows.locator('a.ps-document-preview')).toHaveCount(8);
		for (const row of await rows.all()) {
			const id = (await row.getAttribute('id'))!.replace(/^publication-/, '');
			const preview = row.locator('.ps-document-preview');
			await preview.scrollIntoViewIfNeeded();
			await expect(row.getByRole('heading', { level: 2 })).toBeVisible();
			const cover = preview.locator('img').first();
			const front = /^(siggraph-|rev-2012-|ct-hacks-|ix-)/.test(id) ? 'cover' : 'page-01';
			await expect(cover).toHaveAttribute('src', `/images/publications/pages/${id}/${front}.webp`);
			await expect
				.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth))
				.toBeGreaterThan(0);

			const actions = row.locator('.ps-actions a');
			if (id.startsWith('master-thesis-') || id.startsWith('siggraph-')) {
				await expect(preview).not.toHaveAttribute('href');
				await expect(preview.getByRole('img')).toHaveAccessibleName(/.+/);
				const links = await actions.evaluateAll((items) =>
					items.map((a) => a.getAttribute('href'))
				);
				expect(links).toEqual(
					id.startsWith('master-thesis-')
						? []
						: ['https://doi.org/10.1145/2543651.2543684', 'https://doi.org/10.1145/2543651.2543658']
				);
			} else {
				await expect(actions).toHaveCount(1);
				await expect(preview).toHaveAttribute('href', (await actions.getAttribute('href'))!);
				await expect(preview).toHaveAccessibleName(locale === 'de' ? /ansehen$/ : /^View /);
			}
		}
		expect([...images].filter((path) => !path.startsWith('/images/publications/pages/'))).toEqual(
			[]
		);
	});
}
