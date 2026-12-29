import { expect, test, type Page } from '@playwright/test';

test('the installed hero keeps its monitor links across orientation changes', async ({ page }) => {
	test.setTimeout(90000);
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/en');
	await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
	const displays = page.locator('[data-spatial-surface]:has(a)');
	await expect(displays).toHaveCount(2);
	const editor = displays.getByRole('link', { name: 'Software' });
	await expect(editor).toHaveAttribute('href', '/en/software');
	const canvas = page.locator('.spatial-hero canvas.loaded');
	await expect.poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).width)).toBe(2880);
	// Watch the live drawing buffer, not just the first and last frame.
	await canvas.evaluate((el) => {
		const pixels = (el as HTMLCanvasElement).width;
		new MutationObserver(() => {
			if ((el as HTMLCanvasElement).width < pixels) el.setAttribute('data-lost-detail', '');
		}).observe(el, { attributes: true, attributeFilter: ['width'] });
	});
	await page.mouse.move(900, 260, { steps: 12 });
	await editor.hover();
	await expect(canvas).not.toHaveAttribute('data-lost-detail');
	await expect(editor).toHaveCSS('outline-style', 'solid');
	await expect(editor).toHaveCSS('transform', 'none');
	await editor.focus();
	await page.keyboard.press('Tab');
	await expect(displays.getByRole('link', { name: 'Blog', exact: true })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/en/blog');
	await page.evaluate(() => {
		const selector = '[data-portal-prepare], [data-portal-reveal], .project';
		new MutationObserver((changes, observer) => {
			for (const change of changes) {
				for (const node of change.addedNodes) {
					if (node instanceof Element && (node.matches(selector) || node.querySelector(selector))) {
						document.documentElement.dataset.strayProject = '';
						observer.disconnect();
					}
				}
			}
		}).observe(document.body, { childList: true, subtree: true });
	});
	await page.goBack();
	await expect(editor).toBeVisible({ timeout: 45000 });
	await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
	await expect(page.locator('html')).not.toHaveAttribute('data-stray-project');
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(displays).toHaveCount(2);
	await expect.poll(() => canvas.evaluate((el) => (el as HTMLCanvasElement).width)).toBe(780);
	await expect(editor).toBeInViewport({ ratio: 0.99 });
	await expect(displays.getByRole('link', { name: 'Blog', exact: true })).toBeInViewport();
	await expect.poll(async () => (await editor.boundingBox())!.width).toBeGreaterThan(85);
	await expect(page.locator('#welcome a[href="/en/software"]').first()).toBeVisible();
});

test('the ultrawide compact title is centred and the open text matches the career hero', async ({
	page
}) => {
	await page.setViewportSize({ width: 2560, height: 1080 });
	await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
	const hero = page.locator('[data-spatial-hero]');
	const sizes = () =>
		hero.evaluate((node) =>
			['h1', '.support p'].map(
				(selector) => getComputedStyle(node.querySelector(selector)!).fontSize
			)
		);
	await page.goto('/de/ueber-mich/werdegang');
	const career = await sizes();
	for (const url of ['/de', '/de/software']) {
		await page.goto(url);
		await expect(page.locator('.stage')).toHaveAttribute('data-stage-state', 'fallback');
		await page.evaluate(() => document.fonts.ready);
		expect(await sizes()).toEqual(career);
		await page.evaluate(() => scrollTo(0, 1200));
		await expect(hero).toHaveAttribute('data-progress', '1.000');
		if (url === '/de') {
			await expect(hero).toHaveCSS('height', '0px');
			// The native sticky track uses display: contents on wide screens.
			const header = page.locator('[data-stage-scroll-shell] .ps-navigation > .header');
			await expect(header).toBeInViewport({ ratio: 0.99 });
			await expect.poll(async () => (await header.boundingBox())!.y).toBeCloseTo(0, 1);
			continue;
		}
		const box = (await hero.locator('h1 span').boundingBox())!;
		expect(Math.abs(box.x + box.width / 2 - 1280)).toBeLessThan(1);
	}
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

test('the poster keeps both native monitor links without WebGPU', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/de');
	await expect(page.locator('.spatial-hero .poster')).toBeVisible();
	const windows = page.locator('[data-spatial-surface]:visible');
	await expect(windows).toHaveCount(2);
	await expect(windows.getByRole('link', { name: 'Blog', exact: true })).toHaveAttribute(
		'href',
		'/de/blog'
	);
	await expect(page.locator('#welcome a[href="/de/software"]').first()).toBeVisible();
	await windows.getByRole('link', { name: 'Software' }).click();
	await expect(page).toHaveURL('/de/software');
	await expect(page.locator('.project a')).toHaveCount(3);
});

test('native links and themed landscape work with JavaScript disabled', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		colorScheme: 'dark',
		viewport: { width: 1440, height: 900 }
	});
	try {
		await page.goto('/en');
		const windows = page.locator('[data-spatial-surface]:has(a)');
		await expect(windows).toHaveCount(2);
		await expect(windows.locator('.controls circle')).toHaveCount(6);
		await expect(page.locator('#blog-cards article')).toHaveCount(3);
		await expect(page.locator('#blog-cards')).toHaveAttribute('data-background-color', 'standard');
		await expect(page.getByRole('link', { name: 'View all blog posts' })).toHaveJSProperty(
			'pathname',
			'/en/blog'
		);
		await expect(page.locator('.landscape.display')).toBeVisible();
		await windows.getByRole('link', { name: 'Software' }).click();
		await expect(page).toHaveURL('/en/software');
		await expect(page.locator('.landscape > div')).toHaveCount(7);
		await expect(page.locator('.landscape > div').nth(1)).toHaveCSS(
			'background-image',
			/dark\/02-moon/
		);
		await expect(page.locator('.controls circle')).toHaveCount(12);
		await page.setViewportSize({ width: 390, height: 844 });
		await expect(windows).toHaveCount(3);
		for (const link of await windows.locator('a').all())
			await expect(link).toBeInViewport({ ratio: 0.99 });
		await windows.locator('a').nth(1).focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL('/en/software/spatial-elements');
	} finally {
		await page.close();
	}
});

for (const viewport of [
	{ width: 720, height: 416 },
	{ width: 390, height: 844 }
]) {
	test(
		'the narrow desk keeps its text and window positions when WebGPU takes over at ' +
			viewport.width,
		async ({ browser, baseURL, page }) => {
			test.setTimeout(90000);
			const bounds = (view: Page) =>
				view
					.locator('[data-spatial-hero] :is(h1 span, .support p, [data-spatial-surface]:has(a))')
					.evaluateAll((nodes) =>
						nodes.flatMap((node) => {
							const { x, y, width, height } = node.getBoundingClientRect();
							return [x, y, width, height];
						})
					);

			const poster = await browser.newPage({ baseURL, javaScriptEnabled: false, viewport });
			try {
				await poster.goto('/de');
				await poster.evaluate(() => document.fonts.ready);
				const before = await bounds(poster);
				expect(before).toHaveLength(16);

				await page.setViewportSize(viewport);
				await page.goto('/de');
				await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
				await page.evaluate(() => document.fonts.ready);
				const after = await bounds(page);
				expect(after).toHaveLength(before.length);
				for (const [i, value] of after.entries()) {
					expect(Math.abs(value - before[i])).toBeLessThan(1);
				}
			} finally {
				await poster.close();
			}
		}
	);
}

test('the supporting copy rises with the heading on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
	for (const url of ['/de', '/de/software', '/de/ueber-mich/werdegang']) {
		await page.goto(url);
		await expect(page.locator('.stage')).toHaveAttribute('data-stage-state', 'fallback');
		await page.evaluate(() => document.fonts.ready);
		const hero = page.locator('[data-spatial-hero]');
		const pos = () =>
			hero.evaluate((element) =>
				['h1', '.support'].map(
					(selector) => element.querySelector(selector)!.getBoundingClientRect().top
				)
			);
		const [title, copy] = await pos();
		await page.evaluate(() => scrollTo(0, 85));
		await expect.poll(async () => copy - (await pos())[1]).toBeGreaterThan(5);
		const [heading, lead] = await pos();
		expect(heading).toBeLessThan(title);
		expect(Math.abs(title - heading - (copy - lead))).toBeLessThan(5);
		await page.evaluate(() => scrollTo(0, 0));
		await expect.poll(pos).toEqual([title, copy]);
	}
});

for (const width of [390, 1440, 1920]) {
	test('the home hero collapses under the pinned menu at ' + width, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		if (width === 390)
			await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
		await page.goto('/de');
		await expect(page.locator('.stage')).toHaveAttribute(
			'data-stage-state',
			width === 390 ? 'fallback' : 'enhanced',
			{ timeout: 45000 }
		);
		const menu = page.locator('[data-stage-scroll-shell]');
		const hero = page.locator('[data-spatial-hero]');
		await page.evaluate(() => document.fonts.ready);
		const initial = (await hero.boundingBox())!.height;
		expect(initial).toBeLessThan(844 * 0.9);
		const title = hero.locator('h1 span').first();
		const open = (await title.boundingBox())!;
		await page.evaluate(() => scrollTo(0, 250));
		await expect.poll(async () => (await hero.boundingBox())!.height).toBeLessThan(initial - 200);
		const during = (await title.boundingBox())!;
		const surfaces = hero.locator('.surfaces');
		await expect(surfaces).toHaveCSS('opacity', '1');
		await expect(surfaces.locator('[data-spatial-surface=desktop-blog]')).toBeVisible();
		expect(during.x).toBeCloseTo(open.x);
		expect(during.width).toBeCloseTo(open.width);
		expect(during.y).toBeLessThan(open.y);
		await page.evaluate(() => scrollTo(0, 1080));
		await expect(hero).toHaveCSS('height', '0px');
		await expect(hero.locator('.top')).toHaveCount(0);
		const header = menu.locator('.ps-navigation > .header');
		await expect.poll(async () => Math.abs((await header.boundingBox())!.y)).toBeLessThan(1);
		await page.evaluate(() => scrollTo(0, 0));
		await expect.poll(async () => (await hero.boundingBox())!.height).toBeCloseTo(initial);
	});
}

test('a moving gradient scans each project outline', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto('/de/software');
	await page.locator('.spatial-hero .scan').click();
	const project = page.locator('[data-spatial-surface]:has(a)').first();
	await expect
		.poll(() => project.evaluate((element) => getComputedStyle(element, '::after').backgroundImage))
		.toContain('linear-gradient');
	await expect
		.poll(() =>
			project.evaluate((element) =>
				parseFloat(getComputedStyle(element).getPropertyValue('--scan-phase'))
			)
		)
		.toBeGreaterThan(0.35);
	await expect(page.locator('[data-surface-scan]')).toHaveCount(0);
});

test('scan includes the two monitor links and three project windows', async ({ page }) => {
	test.setTimeout(90000);
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const [url, count] of [
		['/de', 2],
		['/de/software', 3]
	] as const) {
		await page.goto(url);
		const scan = page.locator('.spatial-hero .scan');
		await expect(scan).toBeVisible({ timeout: 45000 });
		await scan.click();
		const marked = page.locator('[data-surface-scan]');
		await expect(marked).toHaveCount(count);
		expect(
			await marked.evaluateAll((nodes) =>
				nodes.every(
					(node) =>
						node.hasAttribute('data-spatial-surface') &&
						getComputedStyle(node.firstElementChild!).outlineStyle === 'solid'
				)
			)
		).toBe(true);
		await expect(marked).toHaveCount(0);
	}
});
