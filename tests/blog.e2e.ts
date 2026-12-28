import { test, expect } from '@playwright/test';

test('blog filter, native tag targets and language remain URL driven', async ({ page }) => {
	await page.goto('/de/blog');
	await expect(page.locator('h1')).toHaveText('Blog');
	await expect(page.locator('.ps-media-text')).toHaveCount(3);
	await expect(page.locator('#blog-cards')).toHaveCount(0);
	for (const row of await page.locator('.ps-media-text').all()) {
		const target = await row.getByRole('link', { name: 'Beitrag lesen' }).getAttribute('href');
		await expect(row.locator('.medium a')).toHaveAttribute('href', target!);
		await expect(row.locator('h2 a')).toHaveAttribute('href', target!);
	}
	const chip = page.getByRole('button', { name: 'User Experience', exact: true });
	await chip.focus();
	await chip.press('Enter');
	await expect(chip).toHaveAttribute('aria-pressed', 'true');
	await expect(chip).toBeFocused();
	await expect(page.locator('#blog-cards')).toHaveCount(0);
	await expect(page.locator('.ps-media-text')).toHaveCount(2);
	await page.getByRole('button', { name: 'Spieleentwicklung' }).click();
	await expect(page.locator('.ps-media-text')).toHaveCount(3);
	await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
		'href',
		'https://bergjohann.com/de/blog'
	);
	await page.locator('[data-header-language]:visible a[href*="/en"]').first().click();
	await expect(page).toHaveURL(/\/en\/blog\?tag=ux&tag=games/);
	await page.reload();
	await page.locator('#blog-birka-beta a[href*="tag=games"]').click();
	await expect(page.locator('.ps-media-text')).toHaveCount(1);
	await page.getByRole('link', { name: 'Read post' }).click();
	await expect(page.locator('h1')).toHaveText('Birka Beaver kicks off b-different.games');
	await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
	await expect(page.locator('a[href="/en/blog"]').first()).toBeAttached();
	await page.goBack();
	await expect(page.locator('.ps-media-text')).toHaveCount(1);
	await page.getByRole('link', { name: 'Reset', exact: true }).click();
	await page.locator('.summary a[href*="tag=personal"]').first().click();
	await expect(page).toHaveURL(/\/en\/blog\?tag=personal/);
	await expect(page.locator('.ps-media-text')).toHaveCount(2);
});

test('phone without scripts can filter, read and compare both scenes', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		baseURL,
		viewport: { width: 390, height: 844 },
		colorScheme: 'dark'
	});
	const page = await context.newPage();
	await page.goto('/de/blog?tag=other&tag=3d&tag=3d');
	await expect(page.locator('.ps-media-text')).toHaveCount(1);
	await page.getByRole('button', { name: 'Spieleentwicklung' }).click();
	await expect(page.locator('.ps-media-text')).toHaveCount(2);
	await page.getByRole('button', { name: 'Alle', exact: true }).click();
	await page.locator('.medium a[href*="warum-ich-wieder"]').first().click();
	await expect(page.locator('h1')).toHaveText('Warum ich wieder blogge');
	for (const src of ['day', 'night'])
		await expect(page.locator('img[src="/assets/home/' + src + '.webp"]').first()).toBeVisible();
	await context.close();
});

test('feeds and sitemap parse as XML and contain only public canonical links', async ({
	page,
	request
}) => {
	for (const path of ['/de/blog/feed.xml', '/en/blog/feed.xml', '/sitemap.xml']) {
		const response = await request.get(path);
		expect(response.ok()).toBeTruthy();
		const map = path === '/sitemap.xml';
		if (!map) expect(response.headers()['content-type']).toContain('application/rss+xml');
		const result = await page.evaluate(
			({ source, map }) => {
				const doc = new DOMParser().parseFromString(source, 'application/xml');
				const texts = (selector: string) =>
					Array.from(doc.querySelectorAll(selector), (node) => node.textContent);
				return {
					error: doc.querySelector('parsererror')?.textContent,
					lang: texts('language')[0],
					urls: texts(map ? 'loc' : 'item > link'),
					guids: texts('guid')
				};
			},
			{ source: await response.text(), map }
		);
		expect(result.error).toBeUndefined();
		expect(result.urls.length).toBeGreaterThanOrEqual(3);
		expect(
			result.urls.every((u) => u?.startsWith('https://bergjohann.com/') && !u.includes('?'))
		).toBeTruthy();
		expect(new Set(result.urls).size).toBe(result.urls.length);
		if (!map) {
			expect(result.lang).toBe(path.slice(1, 3));
			expect(result.guids).toHaveLength(3);
			expect(new Set(result.guids).size).toBe(3);
			expect(result.urls[0]).toContain('/blog/spatial-elements-1-0-0');
		}
	}
});

test('overview, article and related cards can reuse section ids on client navigation', async ({
	page
}) => {
	await page.goto('/de/blog');
	for (const selector of ['.summary h2 a[href*="1-0-0"]', '.medium a[href*="warum-ich-wieder"]']) {
		const link = page.locator(selector).first();
		await link.focus();
		await link.press('Enter');
		await expect(page.locator('#blog-heading .cover img')).toBeVisible();
		await expect(page.locator('#blog-cards')).toHaveCount(1);
		await page.locator('#blog-links a[href="/de/blog"]').click();
		await expect(page.locator('#blog-overview')).toBeVisible();
		await expect(page.locator('.ps-media-text')).toHaveCount(3);
		await expect(page.locator('#blog-cards')).toHaveCount(0);
	}
});

test('article sections share the page grid and prose starts at its left inset', async ({
	page
}) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('/de/blog/spatial-elements-1-0-0');
	const cover = await page.locator('#blog-heading .cover').boundingBox();
	const intro = await page.locator('#spatial-intro .ps-prose').boundingBox();
	const media = await page.locator('#spatial-interaction .ps-media-text').boundingBox();
	expect(cover!.width).toBeGreaterThan(1120);
	expect(cover!.x).toBeCloseTo(media!.x, 0);
	expect(cover!.width).toBeCloseTo(media!.width, 0);
	expect(intro!.x).toBeCloseTo(media!.x, 0);
	expect(intro!.width).toBeLessThan(cover!.width);
});
