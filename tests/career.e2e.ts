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
	const hero = page.locator('#vaillant-porsche');
	for (const [title, job] of [
		['Werdegang', 'Software Architect bei der Vaillant Group'],
		['Career', 'Software Architect at the Vaillant Group']
	]) {
		if (title === 'Career') {
			await page.locator('[data-header-language]:visible a[href*="/en/"]').click();
			await expect(page).toHaveURL(en);
		}
		await expect(page.locator('.breadcrumbs nav')).toHaveCount(1);
		await expect(page.locator('h1')).toHaveText(title);
		await expect(hero.locator('h1')).toHaveText(title);
		await expect(hero.locator('p')).toHaveCount(2);
		await expect(hero.locator('p strong')).toHaveText(job);
		await expect(hero.locator('img')).toHaveAttribute('alt', '');
		await expect(hero.locator('a,button')).toHaveCount(0);
		await expect(page.locator('#journey .ps-timeline[data-enhanced="true"]')).toBeInViewport();
	}
	await page.goBack();
	await expect(page).toHaveURL(de);
	await expect(hero.locator('h1')).toHaveText('Werdegang');
	await expect(page.locator('#journey .ps-timeline[data-enhanced="true"]')).toBeInViewport();
	await page.goBack();
	await expect(page).toHaveURL('/de');
	await expect(canvas).toBeVisible({ timeout: 45000 });
});
