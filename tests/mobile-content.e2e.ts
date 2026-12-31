import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 412, height: 747 }, isMobile: true, hasTouch: true });

test('touching a compact title returns without selecting text', async ({ page }) => {
	await page.goto('/de/werkstatt');
	const hero = page.locator('[data-spatial-hero]');
	const title = hero.locator('h1');
	await expect(hero.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
	await expect(title).toHaveCSS('user-select', 'text');
	await page.evaluate(() => window.scrollTo({ top: innerHeight * 1.5, behavior: 'instant' }));
	await expect(title).toHaveCSS('user-select', 'none');
	await title.tap();
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
	expect(await page.evaluate(() => getSelection()?.toString())).toBe('');
	await expect(title).toHaveCSS('user-select', 'text');
});

test('a project opens at the top and Back restores the card', async ({ page }) => {
	await page.goto('/de');
	await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
	const link = page.locator('main a[href="/de/software/page-sections"]').last();
	// Scroll the document, since the spatial content itself is a fixed layer.
	await link.evaluate((a) =>
		window.scrollTo({
			top: a.getBoundingClientRect().top + scrollY - innerHeight / 2,
			behavior: 'instant'
		})
	);
	await expect(link).toBeInViewport();
	const y = await page.evaluate(() => scrollY);
	expect(y).toBeGreaterThan(500);
	await link.tap();
	await expect(page).toHaveURL('/de/software/page-sections');
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
	await page.goBack();
	await expect(page).toHaveURL('/de');
	await expect.poll(() => page.evaluate(() => scrollY), { timeout: 30000 }).toBeCloseTo(y, 0);
});

test('the ten editorial images precede the text even without client scripting', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		viewport: { width: 390, height: 844 },
		javaScriptEnabled: false
	});
	try {
		for (const [route, count] of [
			['hobbies', 3],
			['werdegang', 7]
		] as const) {
			await page.goto('/de/ueber-mich/' + route);
			const rows = page.locator('.ps-media-text').filter({ has: page.locator('.medium img') });
			await expect(rows).toHaveCount(count);
			for (const row of await rows.all()) {
				await expect(row.locator(':scope > .medium + .copy')).toHaveCount(1);
				const image = await row.locator('.medium').boundingBox();
				const text = await row.locator('.copy').boundingBox();
				expect(image!.y + image!.height).toBeLessThanOrEqual(text!.y + 1);
			}
		}
	} finally {
		await page.close();
	}
});
