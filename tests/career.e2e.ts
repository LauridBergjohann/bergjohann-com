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
	await page.mouse.click(510, 657);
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
			if (route === '/de') {
				// The introduction and monitor are part of the desk in both modes.
				await expect(hero.locator('a:not(#welcome a, [data-spatial-surface] a)')).toHaveCount(0);
				const destinations = (items: HTMLAnchorElement[]) =>
					items.map((a) => a.pathname + a.search);
				const monitor = hero.locator('[data-spatial-surface]');
				if (await monitor.count()) {
					const targets = await monitor.locator('a').evaluateAll(destinations);
					expect(targets.slice(0, 2)).toEqual(['/de/software', '/de/blog']);
					const posts = targets.slice(2);
					expect(posts).toHaveLength(3);
					for (const post of posts) expect(post).toMatch(/^\/de\/blog\//);
				}
				expect(await hero.locator('#welcome a').evaluateAll(destinations)).toEqual([
					'/de/software',
					'/de/blog?tag=ux&tag=ui',
					'/de/modellbau',
					'/de/werkstatt',
					'/de/blog'
				]);
			} else {
				await expect(hero.locator('a')).toHaveCount(0);
			}
			await expect(hero.locator('.poster,picture')).toBeVisible();
		}
		await expect(page.locator('h1')).toHaveText('Werdegang');
		await expect(page.locator('.career-intro strong')).toHaveText(
			'Software Architect bei der Vaillant Group'
		);
		await expect(page.locator('#journey')).toHaveCount(1);
		const poster = page.locator('[data-spatial-hero] .poster');
		for (const [width, height, day, night] of [
			[390, 844, 'atrium-tall', 'atrium-night-tall'],
			[1920, 900, 'werdegang-vaillant-porsche', 'atrium-night']
		] as const) {
			await page.setViewportSize({ width, height });
			for (const colorScheme of ['light', 'dark'] as const) {
				await page.emulateMedia({ colorScheme });
				const image = colorScheme === 'light' ? day : night;
				await expect
					.poll(() => poster.evaluate((element) => getComputedStyle(element).backgroundImage))
					.toContain('/images/career/' + image + '.webp');
			}
		}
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

test('career keeps the active theme and stage on history navigation with reduced motion', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
	await page.setViewportSize({ width: 1920, height: 900 });
	await page.goto('/de');
	const canvas = page.locator('.spatial-hero canvas.loaded');
	await expect(canvas).toBeVisible({ timeout: 45000 });
	const choices = page.locator('.preference-options:visible button');
	await choices.nth(1).click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	const link = page.locator('a[data-hero-link][href="/de/ueber-mich/werdegang"]');
	await link.focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/de/ueber-mich/werdegang');
	await expect(page.locator('.career-intro')).toBeVisible();
	await expect(canvas).toBeVisible({ timeout: 45000 });
	await page.goBack();
	await expect(page).toHaveURL('/de');
	await expect(link).toHaveCount(1);
	await page.goForward();
	await expect(page).toHaveURL('/de/ueber-mich/werdegang');
	await expect(page.locator('.career-intro')).toBeVisible();
	await expect(canvas).toBeVisible({ timeout: 45000 });
	await expect(page.locator('[data-hero-journey]')).toHaveCount(0);
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	const stage = await canvas.elementHandle();
	await choices.first().click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	await expect(canvas).toBeVisible();
	expect(await canvas.evaluate((current, prev) => current === prev, stage)).toBe(true);
});
