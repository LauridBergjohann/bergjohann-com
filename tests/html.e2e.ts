import { test, expect, type Page } from '@playwright/test';

const flight = '[data-spatial-html-flight="blog-overview"]';
const target = '[data-spatial-html-target="blog-overview"]';
const bar = '.window.blog .bar';

async function home(page: Page, locale = 'de') {
	await page.goto('/' + locale);
	await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
	await expect(page.locator(bar)).toBeVisible();
	await page.evaluate(() => {
		const html = document.documentElement;
		html.dataset.flights = '0';
		new MutationObserver((entries) => {
			for (const entry of entries)
				for (const node of entry.addedNodes)
					if (node instanceof HTMLElement && node.hasAttribute('data-spatial-html-flight'))
						html.dataset.flights = String(Number(html.dataset.flights) + 1);
		}).observe(document.body, { childList: true });
		new MutationObserver((entries) => {
			for (const { target } of entries)
				if (
					target instanceof HTMLElement &&
					target.hasAttribute('data-html-handoff') &&
					Number(target.dataset.elapsed) < 900
				)
					html.dataset.transferred = 'yes';
		}).observe(document.body, {
			attributes: true,
			attributeFilter: ['data-elapsed'],
			subtree: true
		});
	});
}

test.describe('HTML transition from the desk', () => {
	test.setTimeout(110000);

	test('keyboard and Back crossfade the full blog window even after scrolling, header reuses the panel', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		const softwareRequests: string[] = [];
		page.on('request', (request) => {
			if (new URL(request.url()).pathname === '/api/pages/software')
				softwareRequests.push(request.url());
		});
		let requests = 0;
		await page.route('**/api/pages/blog?*', async (route) => {
			requests++;
			await new Promise((resolve) => setTimeout(resolve, 700));
			await route.continue();
		});
		await home(page);
		const history = await page.evaluate(() => window.history.length);
		await page.locator(bar).hover();
		await page.waitForTimeout(540);
		await page.locator(bar).focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('html')).toHaveAttribute('data-transferred', 'yes');
		await expect(page.locator(flight)).toHaveCount(0);
		expect(requests).toBe(1);
		expect(softwareRequests).toEqual([]);
		await expect(page).toHaveURL('/de/blog');
		expect(await page.evaluate(() => window.history.length)).toBe(history + 1);
		await expect(page.locator(target)).toHaveCSS('transform', 'none');
		await expect(page.locator(target + ' .ps-media-text')).toHaveCount(3);
		await expect(page.locator('canvas')).toHaveCount(0);
		await expect(page.getByRole('link', { name: 'RSS-Feed' })).toHaveAttribute(
			'href',
			'/de/blog/feed.xml'
		);
		await page.mouse.wheel(0, 480);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(50);
		await page.evaluate(() => delete document.documentElement.dataset.transferred);
		await page.goBack();
		await expect(page.locator('html')).toHaveAttribute('data-transferred', 'yes');
		await expect(page.locator(flight)).toHaveCount(0);
		await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
		await page.locator('.site-header a[href="/de/blog"]:visible').first().click();
		await expect(page.locator(target)).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-flights', '3');
		await expect(page.locator(flight)).toHaveCount(0);
	});

	for (const [locale, query] of [
		['de', ''],
		['en', '?tag=ux&tag=ui']
	] as const) {
		test(
			'the intro opens the monitor panel and keeps the requested Blog URL in ' + locale,
			async ({ page }) => {
				await home(page, locale);
				const path = '/' + locale + '/blog' + query;
				await page.evaluate(() =>
					Object.assign(document.documentElement.dataset, { portalTest: '', portalStep: '0.7' })
				);
				await page.locator('#welcome a[href="' + path + '"]').press('Enter');
				const panel = page.locator(flight);
				await expect(panel).toHaveAttribute('data-elapsed', '630');
				await expect(page).toHaveURL(path);
				await expect(panel.locator('.window.blog')).toBeVisible();
				const keys = await page
					.locator(target + ' [data-spatial-transition-key]')
					.evaluateAll((nodes) =>
						nodes.map((el) => el.getAttribute('data-spatial-transition-key'))
					);
				const active = await panel
					.locator('[data-spatial-part]')
					.evaluateAll((nodes) => nodes.map((el) => el.getAttribute('data-spatial-part')));
				expect(active.sort()).toEqual(keys.sort());
				if (!query) expect(active).toHaveLength(9);
				await page.evaluate(() =>
					Object.assign(document.documentElement.dataset, { portalStep: '1', portalSwap: '' })
				);
				await expect(panel).toHaveCount(0);
				if (query)
					await expect(page.locator('#blog-filters button[aria-pressed=true]')).toHaveCount(2);
				await page.evaluate(() => {
					delete document.documentElement.dataset.portalSwap;
					document.documentElement.dataset.portalStep = '0.5';
				});
				await page.goBack();
				await expect(panel).toHaveAttribute('data-html-return', '');
				await expect(panel).toHaveAttribute('data-elapsed', '450', { timeout: 45000 });
				await page.evaluate(() =>
					Object.assign(document.documentElement.dataset, { portalStep: '1', portalSwap: '' })
				);
				await expect(panel).toHaveCount(0);
				await page.evaluate(() => {
					delete document.documentElement.dataset.portalSwap;
					document.documentElement.dataset.portalStep = '0.6';
				});
				await page.goForward();
				await expect(panel).toHaveAttribute('data-elapsed', '540');
				await expect(page).toHaveURL(path);
			}
		);
	}
	test('the entire blog panel returns to the desk in the reverse fade interval', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.emulateMedia({ colorScheme: 'dark' });
		await home(page);
		await page.evaluate(() => {
			const d = document.documentElement.dataset;
			d.portalTest = '';
			d.portalStep = '1';
			d.portalSwap = '';
		});
		await page.locator(bar).click();
		await expect(page).toHaveURL('/de/blog');
		await expect(page.locator(flight)).toHaveCount(0);
		await page.evaluate(() => {
			const d = document.documentElement.dataset;
			delete d.portalSwap;
			d.portalStep = '0';
		});
		await page.goBack();
		const overlay = page.locator(flight + '[data-html-return]');
		const preview = overlay.locator('.window.blog');
		for (const [ms, min, max] of [
			[100, 0, 0],
			[260, 0.35, 0.65],
			[400, 1, 1]
		] as const) {
			await page.evaluate(
				(ms) => (document.documentElement.dataset.portalStep = String(ms / 900)),
				ms
			);
			await expect(overlay).toHaveAttribute('data-elapsed', String(ms), { timeout: 45000 });
			await expect(preview).toHaveCSS('opacity', '1');
			const opacity = await preview
				.locator('..')
				.evaluate((el) => Number(getComputedStyle(el).opacity));
			expect(opacity).toBeGreaterThanOrEqual(min);
			expect(opacity).toBeLessThanOrEqual(max);
			await expect(overlay.locator('[data-spatial-shared-image]')).toHaveCount(0);
		}
		await page.evaluate(() => (document.documentElement.dataset.portalStep = '0.72'));
		await expect(overlay).toHaveAttribute('data-elapsed', '648');
		await expect(page.locator('[data-portal-room] .window.blog')).toHaveCSS('opacity', '1');
		await expect(overlay.locator('[data-spatial-parts]')).toBeVisible();
		await expect(page.locator('[data-portal-room] [data-backdrop-frame]')).toHaveCSS(
			'opacity',
			'1'
		);
		await expect(page.locator('[data-portal-room] [data-backdrop-strip]').first()).toHaveCSS(
			'opacity',
			'0'
		);
		await page.evaluate(() => (document.documentElement.dataset.portalStep = '0.8'));
		await expect(overlay).toHaveAttribute('data-html-handoff', '');
		await page.evaluate(() => {
			const d = document.documentElement.dataset;
			d.portalStep = '1';
			d.portalSwap = '';
		});
		await expect(overlay).toHaveCount(0);
		await expect(page.locator('canvas.loaded')).toHaveCount(1);
		await expect(page.locator(bar)).toBeVisible();
	});

	test('portrait touch keeps a single opaque panel through the handoff', async ({
		browser,
		baseURL
	}) => {
		const page = await browser.newPage({
			baseURL,
			viewport: { width: 390, height: 844 },
			isMobile: true,
			hasTouch: true,
			colorScheme: 'dark'
		});
		try {
			await home(page, 'en');
			await page.evaluate(() => {
				const d = document.documentElement.dataset;
				d.portalTest = '';
				d.portalStep = '0';
			});
			await page.locator(bar).tap();
			const overlay = page.locator(flight);
			await expect(overlay).toHaveAttribute('data-elapsed', '0');
			await expect(overlay).toHaveAttribute('inert', '');
			const widths = [];
			for (const ms of [280, 300, 340, 380, 420, 520, 640, 720, 900]) {
				await page.evaluate(
					(ms) => (document.documentElement.dataset.portalStep = String(ms / 900)),
					ms
				);
				await expect(overlay).toHaveAttribute('data-elapsed', String(ms));
				const rect = await overlay
					.locator('.window.blog')
					.evaluate(
						(el) =>
							(el.closest('[data-html-handoff]') ? el.parentElement! : el).getBoundingClientRect()
								.width
					);
				widths.push(rect);
				if (ms >= 340 && ms <= 640) {
					const clear = await overlay.locator('[data-spatial-parts]').evaluate((layer) => {
						const parts = Array.from(layer.querySelectorAll<HTMLElement>('[data-spatial-part]'));
						return parts
							.filter((el) => el.dataset.spatialPart!.endsWith('-title'))
							.every((el) => {
								const id = el.dataset.spatialPart!.replace(/-title$/, '-image');
								const image = parts.find((p) => p.dataset.spatialPart === id)!;
								// Compare local rectangles before the shared perspective transform.
								const a = new DOMMatrix(el.style.transform),
									b = new DOMMatrix(image.style.transform);
								return (
									a.m41 >= b.m41 + image.offsetWidth - 1 || a.m42 >= b.m42 + image.offsetHeight - 1
								);
							});
					});
					expect(clear).toBe(true);
				}
				await expect(overlay.locator('[data-spatial-shared-image]')).toHaveCount(0);
				if (ms === 520) {
					const frame = overlay.locator('[data-display] [data-backdrop-frame]');
					await expect(frame).toHaveCSS('visibility', 'visible');
					await expect(frame).toHaveCSS('opacity', '1');
					await expect(overlay.locator('[data-spatial-part] img')).toHaveCount(3);
					expect(
						await overlay
							.locator('[data-spatial-part] img')
							.evaluateAll((nodes) =>
								nodes.every((img) => (img as HTMLImageElement).naturalWidth > 0)
							)
					).toBe(true);
				}
				if (ms === 640) {
					const preview = overlay.locator('.window.blog');
					await expect(preview).toHaveCSS('opacity', '1');
					await expect(page.locator(target)).toHaveCSS('opacity', '1');
					const opacity = await preview
						.locator('..')
						.evaluate((el) => Number(getComputedStyle(el).opacity));
					expect(opacity).toBeGreaterThan(0.35);
					expect(opacity).toBeLessThan(0.65);
				}
			}
			expect(widths).toEqual([...widths].sort((a, b) => a - b));
			await expect(overlay).toHaveAttribute('data-html-handoff', '');
			const panel = await page.locator(target).boundingBox();
			const shell = await overlay.locator('.window.blog').locator('..').boundingBox();
			expect(shell!.y).toBeCloseTo(panel!.y, 0);
			expect(shell!.width).toBeCloseTo(panel!.width, 0);
			expect(shell!.height).toBeCloseTo(844 - panel!.y, 0);
			await page.evaluate(() => (document.documentElement.dataset.portalSwap = ''));
			await expect(overlay).toHaveCount(0);
			await page.getByRole('button', { name: '3D', exact: true }).click();
			await expect(page.locator('.ps-media-text')).toHaveCount(1);
			await page.getByRole('link', { name: 'Read post' }).click();
			await expect(page.locator('#blog-heading .ps-prose')).toBeVisible();
		} finally {
			await page.close();
		}
	});

	test('warm pointer visit can be interrupted without hiding the new page', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		await home(page, 'en');
		const ready = page.waitForResponse(/\/api\/pages\/blog\?lang=en/);
		await page.locator(bar).hover();
		await ready;
		await page.evaluate(() => {
			const d = document.documentElement.dataset;
			d.portalTest = '';
			d.portalStep = '0.5';
		});
		await page.locator(bar).click();
		await expect(page.locator(flight)).toHaveAttribute('data-html-handoff', '');
		await page.setViewportSize({ width: 1220, height: 840 });
		await expect(page.locator(flight)).toHaveCount(0);
		await expect(page.locator(target)).toHaveCSS('opacity', '1');
		await page.locator('.summary h2 a').first().click();
		await expect(page.locator('#blog-heading')).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-flights', '1');
	});

	test('Back during a portrait transfer restores the live desk and direct post links', async ({
		browser,
		baseURL
	}) => {
		const page = await browser.newPage({
			baseURL,
			viewport: { width: 390, height: 844 },
			isMobile: true,
			hasTouch: true,
			colorScheme: 'light'
		});
		try {
			await home(page);
			await page.evaluate(() => {
				const d = document.documentElement.dataset;
				d.portalTest = '';
				d.portalStep = '0.55';
			});
			await page.locator(bar).tap();
			await expect(page.locator(flight)).toHaveAttribute('data-html-handoff', '');
			await page.goBack();
			await expect(page).toHaveURL('/de');
			await expect(page.locator(flight)).toHaveAttribute('data-html-return', '');
			await expect(page.locator(flight)).toHaveAttribute('data-elapsed', '495');
			await expect(page.locator(flight + ' [data-spatial-shared-image]')).toHaveCount(0);
			await page.evaluate(() => {
				const d = document.documentElement.dataset;
				d.portalStep = '1';
				d.portalSwap = '';
			});
			await expect(page.locator(flight)).toHaveCount(0);
			await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
			const link = page.locator('.window.blog a.row').first();
			const href = await link.getAttribute('href');
			await link.tap();
			await expect(page).toHaveURL(href!);
			await expect(page.locator('#blog-heading')).toBeVisible();
			await expect(page.locator('html')).toHaveAttribute('data-flights', '3');
			await expect(page.locator('[data-spatial-html-flight]')).toHaveCount(0);
		} finally {
			await page.close();
		}
	});

	for (const [index, via] of [
		[0, 'back'],
		[1, 'link'],
		[2, 'back']
	] as const) {
		test('carries article ' + index + ' and returns via ' + via, async ({ page }) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await home(page);
			const row = page.locator('.window.blog .row').nth(index);
			const href = await row.getAttribute('href');
			const step = (value: number, swap = false) =>
				page.evaluate(
					([v, s]) => {
						const root = document.documentElement;
						root.dataset.portalTest = '';
						root.dataset.portalStep = String(v);
						root.toggleAttribute('data-portal-swap', s);
					},
					[value, swap] as const
				);
			await step(0.64);
			await row.press('Enter');
			const flight = page.locator('[data-spatial-html-flight]');
			await expect(flight).toHaveAttribute('data-elapsed', '576');
			await expect(flight.locator('[data-spatial-part]')).toHaveCount(3);
			await expect(page).toHaveURL(href!);
			await step(1);
			await expect(flight).toHaveAttribute('data-elapsed', '900');
			for (const part of await flight.locator('[data-spatial-part]').all()) {
				const key = await part.getAttribute('data-spatial-part');
				const actual = (await part.boundingBox())!;
				const goal = (await page
					.locator('#blog-heading [data-spatial-transition-key="' + key + '"]')
					.boundingBox())!;
				for (const axis of ['x', 'y', 'width', 'height'] as const)
					expect(Math.abs(actual[axis] - goal[axis])).toBeLessThan(1);
			}
			await step(1, true);
			await expect(flight).toHaveCount(0);
			await expect(page.locator('#blog-heading h1')).toHaveCSS('opacity', '1');
			await step(0.4);
			if (via === 'back') await page.goBack();
			else await page.locator('.site-header a[href="/de"]:visible').first().click();
			await expect(flight).toHaveAttribute('data-html-return', '');
			await expect(flight.locator('[data-spatial-part]')).toHaveCount(3, { timeout: 45000 });
			await step(1, true);
			await expect(flight).toHaveCount(0);
			await expect(row).toBeVisible();
		});
	}

	for (const [id, file, via] of [
		['sailing', 'sailing', 'back'],
		['cycling', 'cycling-courier', 'link'],
		['aviation', 'aviation-helicopter', 'back']
	] as const) {
		test(`carries the ${id} print to its section and returns by ${via}`, async ({ page }) => {
			await page.setViewportSize({ width: 1440, height: 900 });
			await home(page);
			await page.evaluate(() => {
				const d = document.documentElement.dataset;
				d.portalTest = '';
				d.portalStep = '0.5';
			});
			const photo = page.locator(`[data-spatial-surface="${id}"] [data-spatial-photo]`);
			await expect(
				page.locator(`[data-hero-placement="${id}"][data-spatial-image-target="hobbies-${id}"]`)
			).toHaveAttribute('data-spatial-media-id', id + '-photo');
			const rect = await photo.boundingBox();
			await page.mouse.click(rect!.x + rect!.width / 2, rect!.y + rect!.height / 2);
			const url = '/images/hobbies/' + file + '.webp';
			const overlay = page.locator('[data-spatial-html-flight]');
			const img = overlay.locator('[data-spatial-shared-image] img');
			await expect(overlay).toHaveAttribute('data-elapsed', '310');
			await expect(img).toHaveAttribute('src', new RegExp(file + '\\.webp$'));
			const midway = await img.boundingBox();
			expect(midway!.width).toBeGreaterThan(rect!.width);
			const finish = async () => {
				await page.evaluate(() => {
					const d = document.documentElement.dataset;
					d.portalStep = '1';
					d.portalSwap = '';
				});
				await expect(overlay).toHaveCount(0);
			};
			const destination = page.locator('#hobbies-' + id + ' img[src="' + url + '"]');
			// Simulate a font or image above the anchor changing the final layout.
			if (id === 'sailing')
				await destination.evaluate((node) => (node.closest('section')!.style.paddingTop = '21px'));
			await page.evaluate(() => (document.documentElement.dataset.portalStep = '1'));
			await expect(overlay).toHaveAttribute('data-elapsed', '620');
			const lastFrame = (await overlay.locator('[data-spatial-shared-image]').boundingBox())!;
			await finish();
			await expect(page).toHaveURL('/de/ueber-mich/hobbies#hobbies-' + id);
			const final = (await destination.boundingBox())!;
			for (const key of ['x', 'y', 'width', 'height'] as const)
				expect(Math.abs(lastFrame[key] - final[key])).toBeLessThan(1);
			await expect(
				page.locator(`[data-spatial-media-id="${id}-photo"] #hobbies-${id} img[src="${url}"]`)
			).toBeInViewport();
			await page.evaluate(() => {
				const d = document.documentElement.dataset;
				delete d.portalSwap;
				d.portalStep = '0.5';
			});
			if (via === 'back') await page.goBack();
			else await page.locator('.site-header a[href="/de"]:visible').first().click();
			await expect(overlay).toHaveAttribute('data-html-return', '');
			await expect(overlay).toHaveAttribute('data-elapsed', '310');
			await expect(img).toHaveAttribute('src', new RegExp(file + '\\.webp$'));
			await finish();
			await expect(photo).not.toHaveAttribute('data-spatial-lifted', '');
			await expect(page).toHaveURL('/de');
		});
	}
	test('the visible print takes priority over an old fragment', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 800 });
		await page.goto('/de/ueber-mich/hobbies#hobbies-sailing');
		const sailing = page.locator('#hobbies-sailing img');
		await expect(sailing).toBeInViewport();
		await page.evaluate(() => {
			document.getElementById('hobbies-aviation')!.scrollIntoView({ behavior: 'instant' });
			const d = document.documentElement.dataset;
			d.portalTest = '';
			d.portalStep = '0.5';
		});
		await expect(sailing).not.toBeInViewport();
		await expect(page.locator('#hobbies-aviation img')).toBeInViewport({ ratio: 0.98 });
		await page
			.locator('#hobbies-aviation img')
			.evaluate((image) => (image as HTMLImageElement).decode());
		await page.locator('.site-header a[href="/de"]:visible').first().click();
		const moving = page.locator('[data-html-return] [data-spatial-shared-image] img');
		await expect(moving).toHaveAttribute('src', /aviation-helicopter\.webp$/, { timeout: 45000 });
		await page.evaluate(() => {
			const d = document.documentElement.dataset;
			d.portalStep = '1';
			d.portalSwap = '';
		});
		await expect(moving).toHaveCount(0);
		await expect(page.locator('canvas.loaded')).toBeVisible();
	});

	test('reduced motion follows the native link without any flight', async ({ page }) => {
		await home(page);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.locator(bar).click();
		await expect(page.locator(target)).toBeVisible();
		await expect(page.locator('html')).toHaveAttribute('data-flights', '0');
		await expect(page.locator(flight)).toHaveCount(0);
	});
});
