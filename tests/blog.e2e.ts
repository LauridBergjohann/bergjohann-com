import { test, expect } from '@playwright/test';

test('blog filter, native tag targets and language remain URL driven', async ({ page }) => {
	await page.goto('/de/blog');
	await expect(page.locator('h1')).toHaveText('Blog');
	await expect(page.locator('.ps-media-text')).toHaveCount(3);
	await expect(page.locator('#blog-cards')).toHaveCount(0);
	const heading = page.locator('#blog-overview h1');
	const title = await heading.boundingBox();
	await expect(page.getByRole('link', { name: 'RSS-Feed' })).toHaveJSProperty(
		'pathname',
		'/de/blog/feed.xml'
	);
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
	expect(await heading.boundingBox()).toEqual(title);
	await expect(page.locator('#blog-filters [role=status]')).toHaveText('2 Beiträge');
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
	await page.locator('.summary h2 a[href*="warum-ich-wieder"]').first().click();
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
	for (const selector of [
		'.summary h2 a[href*="1-0-0"]',
		'.summary h2 a[href*="warum-ich-wieder"]'
	]) {
		const link = page.locator(selector).first();
		await link.focus();
		await link.press('Enter');
		await expect(page.locator('#blog-heading .cover :is(img, video)')).toBeVisible();
		await expect(page.locator('main.blog-index, .panorama')).toHaveCount(0);
		await expect(page.locator('#blog-cards')).toHaveCount(1);
		await page.locator('#blog-links a[href="/de/blog"]').click();
		await expect(page.locator('#blog-overview')).toBeVisible();
		await expect(page.locator('.ps-media-text')).toHaveCount(3);
		await expect(page.locator('#blog-cards')).toHaveCount(0);
	}
});

test('article cover leads the grid and shares the left inset with body prose', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.goto('/de/blog/spatial-elements-1-0-0');
	await expect(page.locator('.ps-page-content #blog-cards')).toHaveCount(0);
	await expect(page.locator('#blog-cards')).toHaveCount(1);
	const menu = page.locator('.ps-content-menu-slot .desktop:visible');
	await expect(menu).toBeVisible();
	await expect(menu.locator('a[href="#blog-cards"]')).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Weitere Beiträge' })).toBeVisible();
	await expect(page.locator('#blog-links li a')).toHaveCount(1);
	await expect(page.locator('#blog-heading video')).toHaveAttribute(
		'poster',
		'/images/blog/spatial-elements.webp'
	);
	await expect(page.locator('#blog-heading video source')).toHaveAttribute(
		'src',
		/spatial-elements-teaser\.mp4$/
	);
	const sheet = await page.locator('.ps-page-content').boundingBox();
	expect((await menu.boundingBox())!.x).toBeCloseTo(sheet!.x + sheet!.width, 0);
	const cover = await page.locator('#blog-heading .cover').boundingBox();
	await expect(page.locator('#blog-heading .ps-prose p').first()).toHaveCSS('font-size', '16px');
	const intro = await page.locator('#blog-heading .ps-prose').boundingBox();
	const copy = page.locator('#spatial-interaction .text p').first();
	await expect(copy).toHaveCSS('font-size', '16px');
	const media = await copy.boundingBox();
	expect(cover!.width).toBeLessThan(800);
	expect(cover!.x + cover!.width).toBeLessThan(intro!.x);
	expect(intro!.y).toBeLessThan(550);
	expect(cover!.x).toBeCloseTo(media!.x, 0);
	await page.locator('.ps-content-menu-slot a[href="#spatial-technology"]:visible').first().click();
	await expect(page).toHaveURL(/#spatial-technology$/);
	await expect(page.locator('#spatial-technology')).toBeInViewport();
	await expect
		.poll(async () => (await page.locator('#spatial-technology').boundingBox())!.y)
		.toBeGreaterThanOrEqual(64);
});

test('the blog panorama frames the server-rendered heading without moving the filter panel', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		colorScheme: 'dark',
		viewport: { width: 1920, height: 900 }
	});
	try {
		await page.goto('/en/blog');
		await expect(page.locator('h1')).toHaveText('Blog');
		const sky = page.locator('.panorama');
		await expect(sky).toHaveCSS('background-image', /02-moon/);
		await expect(sky).toHaveCSS('pointer-events', 'none');
		expect((await sky.boundingBox())!.y).toBe(0);
		const panel = await page.locator('#blog-filters').boundingBox();
		expect(panel!.y).toBeGreaterThanOrEqual(230);
		expect(panel!.y).toBeLessThanOrEqual(250);
		await expect(page.locator('.preview-image').first()).toBeInViewport({ ratio: 1 });
		await expect(
			page.getByRole('link', { name: 'Read post', exact: true }).first()
		).toBeInViewport();
		await expect(page.locator('.ps-media-text').nth(1)).toBeInViewport();
		await expect(page.locator('.summary p').first()).toHaveCSS('font-size', '16px');
		for (const width of [1366, 960, 768, 390, 320]) {
			await page.setViewportSize({ width, height: 800 });
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			await expect(page.getByRole('link', { name: 'RSS feed' })).toBeInViewport({ ratio: 1 });
		}
		await page.emulateMedia({ colorScheme: 'light' });
		await expect(sky).toHaveCSS('background-image', /02-sun/);
		await page.getByRole('button', { name: 'Software', exact: true }).click();
		await expect(page.locator('main.blog-index')).toBeVisible();
		await expect(page.locator('#blog-cards')).toHaveCount(0);
		await page.goBack();
		await expect(page.locator('.ps-media-text')).toHaveCount(3);
	} finally {
		await page.close();
	}
});

test('article copy uses one share URL even for different translated slugs', async ({
	context,
	page,
	request,
	baseURL
}) => {
	await context.grantPermissions(['clipboard-write', 'clipboard-read']);
	const shared = '/blog/b-different-games-birka-bieber';
	for (const [locale, slug, copy, copied] of [
		['de', shared, 'Link kopieren', 'Link kopiert'],
		['en', '/blog/b-different-games-birka-beaver', 'Copy link', 'Link copied']
	]) {
		const path = '/' + locale + slug;
		await page.goto(path + '?source=example#blog-heading');
		await expect(page.locator('#blog-heading .cover img')).toHaveAttribute(
			'src',
			'/images/blog/birka-' + locale + '.webp'
		);
		const button = page.locator('#blog-heading').getByRole('button', { name: copy });
		await button.click();
		await expect(page.locator('#blog-heading button')).toHaveText(copied);
		const url = await page.evaluate(() => navigator.clipboard.readText());
		expect(url).toBe(baseURL + shared);
		const redirect = await request.get(url, {
			headers: { accept: 'text/html', 'Accept-Language': locale },
			maxRedirects: 0
		});
		expect(redirect.status()).toBe(307);
		expect(redirect.headers().location).toBe(path + '?__language=auto');
	}
});

test('the filtered blog carries the cover and title to the video and back with its scroll position', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/de/blog?tag=ux');
	const post = page.locator('.summary h2 a[href*="1-0-0"]').first();
	await expect(post).toBeVisible();
	await post.focus();
	await page.evaluate(() => {
		window.scrollTo({ top: 150, behavior: 'instant' });
		const seen: string[][] = [];
		const native = document.startViewTransition.bind(document);
		// Record both captures without changing the browser animation.
		const names = () =>
			Array.from(document.querySelectorAll<HTMLElement>('[data-spatial-transition-key]'))
				.map((el) => el.style.viewTransitionName)
				.filter(Boolean)
				.sort();
		Object.assign(window, { seen });
		Object.assign(document, {
			startViewTransition: (update: () => Promise<void>) => {
				seen.push(names());
				return native(async () => {
					await update();
					seen.push(names());
				});
			}
		});
	});
	const read = () =>
		page.evaluate(() => (window as Window & typeof globalThis & { seen: string[][] }).seen);
	const y = await page.evaluate(() => scrollY);
	const keys = ['blog-image', 'blog-title'];
	await post.press('Enter');
	await expect(page.locator('#blog-heading video')).toBeVisible();
	await expect.poll(read).toEqual([keys, keys]);
	await expect(page.locator('[style*="view-transition-name"]')).toHaveCount(0);
	await page.goBack();
	await expect(page).toHaveURL(/\/de\/blog\?tag=ux$/);
	await expect.poll(read).toEqual([keys, keys, keys, keys]);
	await expect(page.locator('[style*="view-transition-name"]')).toHaveCount(0);
	expect(await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 390, height: 844 });
	await post.click();
	await expect(page.locator('#blog-heading video')).toBeVisible();
	const cover = (await page.locator('#blog-heading .cover').boundingBox())!;
	const title = (await page.locator('#blog-heading h1').boundingBox())!;
	expect(cover.y + cover.height).toBeLessThan(title.y);
	expect(await read()).toHaveLength(4);
});
