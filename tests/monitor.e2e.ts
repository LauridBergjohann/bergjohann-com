import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

test('the installed hero keeps its wallpaper until it supports monitor windows', async ({
	page
}) => {
	test.setTimeout(90000);
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/en');
	await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
	const displays = page.locator('[data-spatial-surface]');
	const supported = existsSync(
		'node_modules/@spatial-elements/sveltekit/dist/spatial-element/SpatialSurface.svelte'
	);
	await expect(displays).toHaveCount(supported ? 2 : 0);
	if (!supported) return;
	const editor = displays.getByRole('link', { name: 'Software' });
	await expect(editor).toHaveAttribute('href', '/en/software');
	await editor.focus();
	await page.keyboard.press('Tab');
	await expect(displays.getByRole('link', { name: 'Blog' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/en/blog');
	await page.goBack();
	await expect(editor).toBeVisible({ timeout: 45000 });
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(displays).toHaveCount(0);
	await expect(page.locator('#welcome a[href="/en/software"]').first()).toBeVisible();
});

test('production pages exclude local blog previews', async ({ request }) => {
	for (const [locale, preview] of [
		['de', 'mein-vw-t3'],
		['en', 'my-vw-t3']
	]) {
		const response = await request.get('/api/pages?lang=' + locale);
		expect(response.ok()).toBe(true);
		expect(JSON.stringify(await response.json())).not.toContain('/blog/' + preview);
		expect((await request.get('/api/pages/blog/' + preview + '?lang=' + locale)).status()).toBe(
			404
		);
	}
});

test('the monitor leaves the original poster and navigation intact', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
	await page.goto('/de');
	await expect(page.locator('.spatial-hero .poster')).toBeVisible();
	await expect(page.locator('[data-spatial-surface] a:visible')).toHaveCount(0);
	await expect(page.locator('#welcome a[href="/de/software"]').first()).toBeVisible();
});
