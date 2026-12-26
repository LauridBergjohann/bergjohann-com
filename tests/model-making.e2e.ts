import { expect, test } from '@playwright/test';

for (const [base, topics] of [
	['/de/modellbau', ['schiffe', 'brick-design', 'fahrzeuge', 'modellwelt']],
	['/en/model-making', ['ships', 'brick-design', 'vehicles', 'model-world']]
] as const) {
	test('workbench links and scene card on ' + base, async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));
		await page.goto(base);
		const hero = page.locator('[data-spatial-hero]');
		await expect(hero).toBeVisible();
		expect((await hero.boundingBox())!.height).toBeLessThan(page.viewportSize()!.height);
		const links = page.locator('a[data-hero-link]');
		await expect(links).toHaveCount(4);
		for (const [index, topic] of topics.entries()) {
			await expect(links.nth(index)).toHaveAttribute('href', base + '/' + topic);
		}
		const brick = base + '/brick-design';
		const card = page.locator('#model-topics .spatial-scene-card .primary-link');
		await expect(card).toHaveJSProperty('href', new URL(brick, page.url()).href);
		await expect(page.locator('#model-topics .ps-card')).toHaveCount(4);
		await card.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(brick);
		await expect(page.locator('#brick-builds')).toBeAttached();
		await page.goBack();
		await expect(page).toHaveURL(base);
		await expect(card).toBeVisible();
		expect(errors).toEqual([]);
	});
}

test('the mobile workbench and topic links work without JavaScript', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	try {
		await page.goto('/de/modellbau');
		const poster = page.locator('[data-spatial-hero] .poster');
		await expect(poster).toBeVisible();
		expect((await poster.boundingBox())!.height).toBeLessThan(844);
		await expect(poster).toHaveCSS('background-image', /day-tall\.webp/);
		await expect(page.locator('#model-topics .primary-link')).toHaveCount(4);
		await page.locator('#model-topics a[href$="/modellwelt"]').first().click();
		await expect(page).toHaveURL('/de/modellbau/modellwelt');
	} finally {
		await page.close();
	}
});
