import { expect, test } from '@playwright/test';

for (const [base, title] of [
	['/de/werkstatt', 'Werkstatt'],
	['/en/workshop', 'Workshop']
] as const) {
	test('the T3 opens from ' + base + ' and returns to the garage', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		const target = base + '/vw-t3-california';
		await page.goto(base);
		await expect(page.locator('h1')).toHaveText(title);
		const link = page.locator('a[data-hero-link]');
		await expect(link).toHaveCount(1);
		await expect(link).toHaveAttribute('href', target);
		await expect(page.locator('#california a')).toHaveAttribute('href', target);
		await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
		// Observe the live 3D flight, even if it finishes before Playwright polls the page.
		const flights = await page.evaluateHandle(() => {
			const directions: string[] = [];
			const observer = new MutationObserver(() => {
				if (document.documentElement.hasAttribute('data-spatial-flight')) {
					const direction = document.querySelector<HTMLElement>('.stage')?.dataset.catalogDirection;
					if (direction && directions.at(-1) !== direction) directions.push(direction);
				}
			});
			observer.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ['data-spatial-flight']
			});
			return { directions, observer };
		});
		await link.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(target);
		await expect.poll(() => flights.evaluate((f) => f.directions)).toEqual(['forward']);
		await expect(page.locator('html[data-spatial-flight]')).toHaveCount(0);
		await expect(page.locator('h1')).toHaveCount(1);
		await expect(page.locator('h1')).toHaveText('VW T3 California');
		await expect(page.locator('#vw-t3-california-intro figure')).toHaveCount(3);
		await expect(page.locator('button[data-catalog-secondary]')).toHaveCount(0);
		const media = page.locator('[data-media-id="vineyard"] button');
		await media.click();
		await expect(page.locator('img[src$="/workshop/vineyard.webp"]')).toBeVisible();
		await page
			.getByRole('button', {
				name: base.startsWith('/de/') ? '3D-Modell' : '3D model',
				exact: true
			})
			.click();
		await expect(media).toHaveAttribute('aria-pressed', 'false');
		await page.goBack();
		await expect(page).toHaveURL(base);
		await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
		await expect.poll(() => flights.evaluate((f) => f.directions)).toEqual(['forward', 'return']);
		await flights.evaluate((f) => f.observer.disconnect());
		expect(errors).toEqual([]);
	});
}
test('the portrait poster has no substitute link without JavaScript', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		viewport: { width: 390, height: 844 },
		javaScriptEnabled: false
	});
	try {
		await page.goto('/de/werkstatt');
		await expect(page.locator('[data-spatial-hero] .poster')).toHaveCSS(
			'background-image',
			/day-tall\.webp/
		);
		await expect(page.locator('[data-spatial-hero] a')).toHaveCount(0);
		await page.locator('#california a').click();
		await expect(page).toHaveURL('/de/werkstatt/vw-t3-california');
		await expect(page.locator('h1')).toHaveText('VW T3 California');
		await expect(page.locator('main')).toHaveAttribute('lang', 'de');
		await expect(page.locator('#vw-t3-california-intro img')).toHaveCount(3);
	} finally {
		await page.close();
	}
});
