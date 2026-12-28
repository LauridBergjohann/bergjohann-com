import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';

const linked = existsSync(
	'node_modules/@spatial-elements/sveltekit/dist/spatial-element/SpatialBackdrop.svelte'
);

test.describe('Software portal', () => {
	test.skip(!linked, 'The installed 1.1.0 hero has no backdrop API.');
	test.setTimeout(100000);

	test('the editor survives direct access, reload and a portrait layout without WebGPU', async ({
		page
	}) => {
		await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/en/software');
		await page.reload();
		const item = page.locator('[data-portal-item]');
		await expect(item).toBeVisible();
		await expect(page.locator('[data-portal-flight], a:has([data-portal-item])')).toHaveCount(0);
		await expect(page.locator('h1')).toHaveText('Software');
		await expect(page.locator('.software-intro a')).toHaveCount(3);
		const windows = page.locator('[data-spatial-surface] a');
		await expect(windows).toHaveCount(3);
		await windows.first().focus();
		for (const [index, slug] of [
			'page-sections',
			'spatial-elements',
			'b-different-games'
		].entries()) {
			if (index) await page.keyboard.press('Tab');
			await expect(windows.nth(index)).toBeFocused();
			await expect(windows.nth(index)).toHaveAttribute('href', '/en/software/' + slug);
			await expect(windows.nth(index)).toBeInViewport({ ratio: 0.99 });
		}
		await expect
			.poll(async () => {
				const intro = await page.locator('.software-intro').boundingBox();
				return (await item.boundingBox())!.y - intro!.y - intro!.height;
			})
			.toBeGreaterThan(0);
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL('/en/software/b-different-games');
	});

	test('the first click starts the 900 ms zoom before routing', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/de');
		const trigger = page.locator('[data-portal-trigger]');
		await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
		await expect(trigger).toBeVisible({ timeout: 45000 });
		await expect(page.locator('[data-portal-decoded]')).toHaveAttribute(
			'data-portal-decoded',
			'true'
		);
		await trigger.evaluate((link) => {
			link.addEventListener(
				'click',
				(event) => {
					const zoom = link
						.closest('.scene')!
						.getAnimations()
						.find((animation) => animation.effect?.getTiming().duration === 900);
					if (zoom?.startTime != null && Math.abs(Number(zoom.startTime) - event.timeStamp) < 1)
						document.documentElement.dataset.zoomAtClick = 'true';
				},
				{ once: true }
			);
		});
		await trigger.click();
		await expect(page.locator('html')).toHaveAttribute('data-zoom-at-click', 'true');
		await expect(page).toHaveURL('/de/software');
		await expect(page.locator('[data-portal-copy]')).toHaveCount(0);
		await expect(page.locator('[data-portal-item]')).toHaveCount(1);
	});

	test('a slow first menu visit still flies, then Back and Forward follow the same path', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		let release!: () => void;
		const blocked = new Promise<void>((resolve) => (release = resolve));
		await page.route('**/api/pages/software?*', async (route) => {
			await blocked;
			await route.continue();
		});
		await page.goto('/de');
		await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
		await page.evaluate(() => {
			const seen = new Set<string>();
			new MutationObserver(() => {
				const flight = document.querySelector<HTMLElement>('[data-portal-flight]');
				if (!flight) return;
				const value = Number(flight.dataset.progress);
				if (value > 0.1 && value < 0.9) {
					seen.add(flight.dataset.portalFlight!);
					document.documentElement.dataset.journeys = [...seen].join('/');
				}
			}).observe(document.body, {
				subtree: true,
				attributes: true,
				attributeFilter: ['data-progress']
			});
		});
		const menu = page.locator('.site-header a[href="/de/software"]:visible').first();
		try {
			await menu.click({ noWaitAfter: true });
			await expect(page.locator('[data-portal-exit]')).toHaveCSS('opacity', '0');
			// Hold Kit beyond the original 900 ms deadline.
			await page.waitForTimeout(950);
			await expect(page.locator('[data-portal-exit]')).toHaveCSS('translate', '22%');
		} finally {
			release();
		}
		const html = page.locator('html');
		await expect(html).toHaveAttribute('data-journeys', 'forward');
		await expect(page.locator('[data-portal-flight]')).toHaveCount(0);
		await page.goBack();
		await expect(html).toHaveAttribute('data-journeys', 'forward/return');
		await expect(page.locator('[data-portal-flight]')).toHaveCount(0);
		await expect(page.locator('[data-portal-exit]')).toHaveCSS('opacity', '1');
		await page.evaluate(() => delete document.documentElement.dataset.journeys);
		await page.goForward();
		await expect(html).toHaveAttribute('data-journeys', 'forward/return');
		await expect(page.locator('[data-portal-flight]')).toHaveCount(0);
	});

	test('the home breadcrumb enters the display after a direct Software visit', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/de/software');
		await expect(page.locator('[data-portal-home]')).toHaveAttribute('data-portal-home', '/de');
		await expect(page.locator('.stage')).toHaveAttribute('data-stage-state', 'enhanced', {
			timeout: 45000
		});
		await page.waitForLoadState('networkidle');
		await page.evaluate(() => {
			document.documentElement.dataset.portalTest = '';
			document.documentElement.dataset.portalStep = '0.5';
		});
		const home = page.locator('.breadcrumbs .home a').first();
		await expect(home).toHaveAttribute('href', '/de');
		await home.click();
		await expect(page).toHaveURL('/de');
		await expect(page.locator('[data-portal-flight="return"]')).toHaveAttribute(
			'data-elapsed',
			'450'
		);
		await page.keyboard.press('Escape');
		await expect(page.locator('[data-portal-copy]')).toHaveCount(0);
		const windows = page.locator('[data-spatial-surface] .window-bar');
		await expect(windows).toHaveCount(2);
		expect(
			await windows.evaluateAll((bars) =>
				bars.map((bar) => [
					(bar as HTMLElement).offsetHeight,
					getComputedStyle(bar).fontSize,
					bar.querySelectorAll('.controls > *').length
				])
			)
		).toEqual([
			[44, '26px', 3],
			[44, '26px', 3]
		]);
	});

	test('the returning editor docks at the projected window without a second poster crop', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1916, height: 908 });
		await page.goto('/de/software');
		await expect(page.locator('.stage')).toHaveAttribute('data-stage-state', 'enhanced', {
			timeout: 45000
		});
		await page.waitForLoadState('networkidle');
		await page.evaluate(() => {
			document.documentElement.dataset.portalTest = '';
			document.documentElement.dataset.portalStep = '1';
		});
		await page.locator('.breadcrumbs .home a').first().click();
		const flight = page.locator('[data-portal-flight="return"]');
		await expect(flight).toHaveAttribute('data-progress', '0.00000');
		const editor = flight.locator('[data-portal-item]');
		const dock = page.locator('[data-portal-room] [data-portal-item]');
		const last = await editor.boundingBox();
		const target = await dock.boundingBox();
		for (const axis of ['x', 'y', 'width', 'height'] as const) {
			expect(Math.abs(last![axis] - target![axis])).toBeLessThan(1);
		}
		await page.evaluate(() => (document.documentElement.dataset.portalSwap = ''));
		await expect(flight).toHaveCount(0);
		const resting = await page.locator('[data-portal-trigger] [data-portal-item]').boundingBox();
		for (const axis of ['x', 'y', 'width', 'height'] as const) {
			expect(Math.abs(last![axis] - resting![axis])).toBeLessThan(1);
		}
	});

	test('the same editor crosses the display and docks again on Back', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/de?stage-test=1');
		const link = page.locator('[data-portal-trigger]');
		await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
		await expect(link).toBeVisible({ timeout: 45000 });
		const overlay = page.locator('[data-portal-flight]');
		const step = async (value: number, swap = false) =>
			page.evaluate(
				([v, change]) => {
					document.documentElement.dataset.portalStep = String(v);
					document.documentElement.toggleAttribute('data-portal-swap', Boolean(change));
				},
				[value, swap] as const
			);
		await page.evaluate(() => (document.documentElement.dataset.portalTest = ''));
		await step(0);
		await expect(page.locator('[data-portal-decoded]')).toHaveAttribute(
			'data-portal-decoded',
			'true'
		);
		await link.hover();
		await expect(link).toHaveCSS('outline-style', 'solid');
		await expect(link.locator('.tabs > span')).toHaveCount(2);
		await link.focus();
		await page.waitForLoadState('networkidle');
		await page.keyboard.press('Enter');
		await expect(overlay).toHaveAttribute('data-elapsed', '0');
		await expect(page).toHaveURL('/de/software');
		await expect(page.locator('[data-portal-destination] [data-spatial-surface] a')).toHaveCount(3);
		await expect(page.locator('[data-portal-room] canvas')).toHaveCSS('object-fit', 'fill');
		const target = await page.locator('[data-portal-destination]').boundingBox();
		const room = page.locator('[data-portal-room]');
		const windowOpacities = () =>
			page
				.locator('[data-portal-reveal]')
				.evaluateAll((windows) =>
					windows.map((window) => Number(getComputedStyle(window).opacity))
				);
		let stagger: number[] = [];
		let previousWidth = 0;
		for (const elapsed of [0, 150, 300, 450, 600, 750, 900]) {
			await step(elapsed / 900);
			await expect(overlay).toHaveAttribute('data-elapsed', String(elapsed));
			await expect(overlay.locator('[data-portal-item]')).toBeInViewport({ ratio: 0.99 });
			const first = await room.locator('[data-backdrop-strip]').first().boundingBox();
			const last = await room.locator('[data-backdrop-strip]').last().boundingBox();
			const width = last!.x + last!.width - first!.x;
			expect(width).toBeGreaterThan(previousWidth);
			expect(width).toBeLessThanOrEqual(target!.width + 1);
			const blog = room.locator('[data-portal-exit]');
			if (elapsed === 150) {
				const fade = Number(await blog.evaluate((el) => getComputedStyle(el).opacity));
				expect(fade).toBeGreaterThan(0);
				expect(fade).toBeLessThan(1);
			}
			if (elapsed >= 300) await expect(blog).toHaveCSS('opacity', '0');
			expect((await room.boundingBox())!.height).toBeLessThan(800);
			previousWidth = width;
			const opacity = await windowOpacities();
			if (elapsed <= 450) expect(opacity).toEqual([0, 0, 0]);
			if (elapsed === 600) {
				expect(opacity[0]).toBeGreaterThan(0);
				expect(opacity.slice(1)).toEqual([0, 0]);
			}
			if (elapsed === 750) {
				stagger = opacity;
				expect(opacity[0]).toBeGreaterThan(opacity[1]);
				expect(opacity[1]).toBeGreaterThan(opacity[2]);
				expect(opacity[2]).toBeGreaterThan(0);
			}
			if (elapsed === 900) expect(opacity).toEqual([1, 1, 1]);
		}
		const final = await overlay.locator('[data-portal-item]').boundingBox();
		expect(Math.abs(previousWidth - target!.width)).toBeLessThan(1);
		const endpoint = await room.locator('[data-backdrop-strip]').first().boundingBox();
		expect(Math.abs(endpoint!.height - target!.height)).toBeLessThan(1);
		await step(1, true);
		await expect(overlay).toHaveCount(0);
		const editor = page.locator('[data-portal-item]');
		await expect(editor).toHaveCount(1);
		const resting = await editor.boundingBox();
		for (const key of ['x', 'y', 'width', 'height'] as const) {
			expect(Math.abs(final![key] - resting![key])).toBeLessThan(1);
		}
		const panels = page.locator('.window-position, [data-portal-reveal]');
		const positions = () =>
			panels.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().x));
		const background = page.locator('[data-backdrop-plane="distant"] image');
		const birka = page.locator('[data-backdrop-plane="ground"] image').last();
		const start = (await birka.boundingBox())!;
		const mountains = (await background.boundingBox())!;
		const before = await positions();
		expect(before).toHaveLength(4);
		await page.mouse.move(1410, 490);
		await expect
			.poll(async () => (await positions()).every((x, i) => x > before[i] + 1))
			.toBe(true);
		await expect
			.poll(async () => (await background.boundingBox())!.x)
			.toBeLessThan(mountains.x - 12);
		expect(Math.abs((await birka.boundingBox())!.x - start.x)).toBeLessThan(0.1);
		const firstLink = page.locator('[data-portal-reveal] a').first();
		await firstLink.hover();
		await expect(firstLink).toHaveCSS('outline-style', 'solid');
		await page.mouse.move(1410, 490);
		await step(0);
		await page.goBack();
		await expect(overlay).toHaveAttribute('data-portal-flight', 'return');
		await expect(overlay).toHaveAttribute('data-progress', '1.00000');
		const left = await room.locator('[data-backdrop-strip]').first().boundingBox();
		expect(Math.abs(left!.x)).toBeLessThan(1);
		await step(150 / 900);
		await expect(overlay).toHaveAttribute('data-elapsed', '150');
		expect(await windowOpacities()).toEqual(stagger);
		await step(0.7);
		await expect(overlay).toHaveAttribute('data-elapsed', '630');
		await page.keyboard.press('PageDown');
		await expect(overlay).toHaveCount(0);
		await expect(page.locator('[data-portal-copy]')).toHaveCount(0);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
	});
});
