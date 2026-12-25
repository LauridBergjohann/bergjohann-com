import { expect, test } from '@playwright/test';

test('the Porsche opens one localized introduction immediately before the timeline', async ({
	page
}) => {
	await page.setViewportSize({ width: 1920, height: 900 });
	const de = '/de/ueber-mich/werdegang',
		en = '/en/about/career';
	await page.goto('/de');
	const canvas = page.locator('.spatial-hero canvas.loaded');
	await expect(canvas).toBeVisible({ timeout: 45000 });
	await canvas.screenshot();
	await page.mouse.click(591, 582);
	await expect(page).toHaveURL(de);
	const hero = page.locator('[data-spatial-hero]');
	for (const [title, job] of [
		['Werdegang', 'Software Architect bei der Vaillant Group'],
		['Career', 'Software Architect at the Vaillant Group']
	]) {
		if (title === 'Career') {
			await page.locator('[data-header-language]:visible a[href*="/en/"]').click();
			await expect(page).toHaveURL(en);
		}
		// The stage releases the outgoing hero after the shared flight.
		await expect(page.locator('h1')).toHaveCount(1);
		await expect(page.locator('.breadcrumbs nav')).toHaveCount(1);
		await expect(page.locator('h1')).toHaveText(title);
		await expect(hero.locator('h1')).toHaveText(title);
		await expect(hero.locator('p')).toHaveCount(2);
		await expect(hero.locator('p strong')).toHaveText(job);
		await expect(hero.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
		await expect(hero.locator('a[data-hero-link]')).toHaveCount(0);
		await expect(page.locator('#journey .ps-timeline[data-enhanced="true"]')).toBeInViewport();
	}
	await page.goBack();
	await expect(page).toHaveURL(de);
	await expect(page.locator('h1')).toHaveCount(1);
	await expect(hero.locator('h1')).toHaveText('Werdegang');
	await expect(page.locator('#journey .ps-timeline[data-enhanced="true"]')).toBeInViewport();
	await page.goBack();
	await expect(page).toHaveURL('/de');
	await expect(canvas).toBeVisible({ timeout: 45000 });
});

test('spatial posters never expose substitute navigation', async ({ browser, baseURL }) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	try {
		for (const route of [
			'/de',
			'/de/werkstatt',
			'/de/modellbau',
			'/de/modellbau/brick-design',
			'/de/ueber-mich/werdegang'
		]) {
			await page.goto(route);
			const hero = page.locator('[data-spatial-hero]');
			await expect(hero).toHaveCount(1);
			await expect(hero.locator('a')).toHaveCount(0);
			await expect(hero.locator('.poster,picture')).toBeVisible();
		}
		await expect(page.locator('h1')).toHaveText('Werdegang');
		await expect(page.locator('.career-intro strong')).toHaveText(
			'Software Architect bei der Vaillant Group'
		);
		await expect(page.locator('#journey')).toHaveCount(1);
	} finally {
		await page.close();
	}
});

test('direct career entry keeps a single model, heading and timeline through resize', async ({
	page
}) => {
	await page.goto('/en/about/career');
	const scene = page.locator('[data-spatial-hero]');
	await expect(scene.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
	await expect(scene.locator('a[data-hero-link]')).toHaveCount(0);
	await expect(page.locator('h1')).toHaveText('Career');
	await expect(page.locator('#journey')).toHaveCount(1);
	for (const width of [1440, 390, 844]) {
		await page.setViewportSize({ width, height: width === 844 ? 390 : 900 });
		await expect(scene).toHaveAttribute('data-ready', 'true');
		await expect(scene.locator('.career-intro')).toBeVisible();
		await expect
			.poll(async () => page.evaluate(() => document.documentElement.scrollWidth))
			.toBeLessThanOrEqual(width);
	}
});
