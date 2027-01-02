import { expect, test } from '@playwright/test';

test.describe('Software portal', () => {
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

	test('stacked windows and controls fit a short phone, tablet uses a centre column', async ({
		page
	}) => {
		await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
		await page.setViewportSize({ width: 412, height: 747 });
		await page.goto('/de/software');
		const hero = page.locator('[data-spatial-hero]');
		await expect(hero).toHaveAttribute('data-composition', 'stacked');
		await page.evaluate(() => document.fonts.ready);
		for (const selector of [
			'.scan',
			'.window-position',
			'.page-sections',
			'.spatial-elements',
			'.b-different-games'
		]) {
			await expect(hero.locator(selector)).toBeInViewport({ ratio: 0.99 });
		}
		await expect.poll(async () => (await hero.boundingBox())!.height).toBeLessThanOrEqual(747.5);
		await page.setViewportSize({ width: 1056, height: 1517 });
		await expect
			.poll(async () => (await hero.locator('.page-sections').boundingBox())!.x)
			.toBeGreaterThan(380);
		const centre = (await hero.locator('.page-sections').boundingBox())!;
		expect(centre.x + centre.width / 2).toBeLessThan(560);
		expect((await hero.locator('.spatial-elements').boundingBox())!.y).toBeLessThan(centre.y);
		expect((await hero.locator('.b-different-games').boundingBox())!.y).toBeLessThan(550);
		await page.goto('/de');
		await expect(hero).toHaveAttribute('data-composition', 'stacked');
		await expect.poll(async () => (await hero.boundingBox())!.height).toBeCloseTo(860, 0);
		const poster = (await hero.locator('.poster').boundingBox())!;
		expect(poster.y).toBeCloseTo(-207, 0);
		const bar = (await hero.locator('.window.blog').boundingBox())!;
		expect(bar.y).toBeGreaterThan(430);
		expect(bar.y).toBeLessThan(475);
		await page.setViewportSize({ width: 412, height: 747 });
		await expect.poll(async () => (await hero.boundingBox())!.height).toBeCloseTo(669, 0);
	});

	test('only motion inside the hero moves the entire linked model window', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.goto('/de/software');
		const face = page.locator('.project.spatial-elements a');
		const plane = face.locator('canvas');
		const scene = page.locator('[data-spatial-hero] > .scene');
		await expect(plane).toBeVisible();
		const pose = () =>
			scene.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--backdrop-x')));
		// The empty width of the trail used to intercept pointer motion and
		// send the camera back to its neutral position below the header.
		const trail = page.locator('.breadcrumbs').first();
		const row = (await trail.boundingBox())!;
		const above = row.y + row.height / 2;
		await page.mouse.move(1120, row.y + row.height + 8);
		await expect.poll(pose).toBeGreaterThan(0.45);
		await page.mouse.move(1120, above);
		await page.mouse.move(380, above, { steps: 8 });
		await expect.poll(pose).toBeLessThan(-0.4);
		await expect(trail.locator('a').first()).toHaveAttribute('href', /\/de\/?$/);
		await page.mouse.move(1320, 520);
		await expect.poll(pose).toBeGreaterThan(0.6);
		await page.mouse.move(420, 930);
		await expect.poll(pose).toBe(0);
		await page.mouse.move(1300, 910);
		await page.waitForTimeout(300);
		expect(await pose()).toBe(0);
		// Compare scale at the same camera pose. Moving the eye changes the
		// foreshortening of the panel and of the protruding wing.
		const bounds = (await face.boundingBox())!;
		const x = Math.round(bounds.x + bounds.width / 2);
		const y = Math.round(bounds.y + bounds.height / 2);
		await scene.dispatchEvent('pointermove', {
			pointerType: 'mouse',
			clientX: x,
			clientY: y,
			bubbles: true
		});
		await expect.poll(pose).toBeCloseTo(x / 720 - 1, 4);
		const ratio = async () =>
			(await plane.boundingBox())!.width / (await face.boundingBox())!.width;
		const base = await ratio();
		const width = (await plane.boundingBox())!.width;
		await page.mouse.move(x, y);
		await expect(face).toHaveCSS('outline-style', 'solid');
		await page.waitForTimeout(200);
		expect((await plane.boundingBox())!.width).toBeCloseTo(width, 1);
		expect(await ratio()).toBeCloseTo(base, 1);
		const wing = face.locator('.hit path');
		expect(
			await wing.evaluate((node) => {
				// SVG getScreenCTM flattens the CSS perspective. Query real
				// screen pixels across the part of the wing outside the card.
				const box = node.getBoundingClientRect();
				const left = node.closest('a')!.getBoundingClientRect().left;
				for (let x = box.left; x < left - 5; x += 2) {
					for (let y = box.top; y < box.bottom; y += 2)
						if (document.elementFromPoint(x, y) === node) return true;
				}
				return false;
			})
		).toBe(true);
	});

	test('a portrait tap flies in both directions and follows device tilt after arrival', async ({
		browser,
		baseURL
	}) => {
		const page = await browser.newPage({
			baseURL,
			viewport: { width: 390, height: 844 },
			hasTouch: true,
			isMobile: true
		});
		try {
			await page.goto('/de');
			await expect(page.locator('canvas.loaded')).toBeVisible({ timeout: 45000 });
			await page.evaluate(() => {
				document.documentElement.dataset.portalTest = '';
				document.documentElement.dataset.portalStep = '0';
			});
			const jump = async (step: number, swap = false) => {
				await page.evaluate(
					({ step, swap }) => {
						document.documentElement.dataset.portalStep = String(step);
						document.documentElement.toggleAttribute('data-portal-swap', swap);
					},
					{ step, swap }
				);
			};
			const flight = page.locator('[data-portal-flight]');
			await page.locator('[data-portal-trigger]').tap();
			await expect(flight).toHaveAttribute('data-portal-flight', 'forward');
			await expect(flight).toHaveAttribute('data-elapsed', '0');
			const cub = page.locator('.aircraft canvas');
			await expect(cub).toBeVisible();
			const panel = page.locator('[data-composition-layer="spatial-elements"]');
			const start = (await cub.boundingBox())!.x;
			await jump(0.5);
			await expect(flight).toHaveAttribute('data-elapsed', '450');
			await expect(panel).toHaveCSS('opacity', '0');
			expect((await cub.boundingBox())!.x).toBeCloseTo(start, 0);
			await jump(0.78);
			await expect(flight).toHaveAttribute('data-elapsed', '702');
			await expect
				.poll(() => panel.evaluate((el) => Number(getComputedStyle(el).opacity)))
				.toBeGreaterThan(0);
			await expect.poll(async () => (await cub.boundingBox())!.x).toBeLessThan(start - 1);
			const midway = (await cub.boundingBox())!.x;
			await jump(1, true);
			await expect(flight).toHaveCount(0);
			await expect(panel).toHaveCSS('opacity', '1');
			await expect.poll(async () => (await cub.boundingBox())!.x).toBeLessThan(midway);
			const card = page.locator('.project.spatial-elements a');
			const relative = async () => {
				const plane = (await cub.boundingBox())!,
					panel = (await card.boundingBox())!;
				return [
					(plane.x - panel.x) / panel.width,
					(plane.y - panel.y) / panel.height,
					plane.width / panel.width
				];
			};
			const level = await relative();
			// The canvas includes a transparent margin. The near wing and the
			// tail can move while a corner of that margin stays on the pivot.
			const silhouette = card.locator('.hit path');
			const atRest = (await silhouette.boundingBox())!;
			// Drive the browser's sensor rather than interleaving synthetic events
			// with its own samples. Allow the post-touch filter to settle first.
			const sensor = await page.context().newCDPSession(page);
			const tilt = (gamma: number) =>
				sensor.send('DeviceOrientation.setDeviceOrientationOverride', {
					alpha: 0,
					beta: 40,
					gamma
				});
			await tilt(0);
			await page.waitForTimeout(1000);
			for (let i = 0; i < 42; i++) {
				await tilt(i * 0.5);
				await page.waitForTimeout(30);
			}
			await expect
				.poll(async () => {
					const box = (await silhouette.boundingBox())!;
					return Math.max(
						Math.abs(box.x - atRest.x),
						Math.abs(box.x + box.width - atRest.x - atRest.width)
					);
				})
				.toBeGreaterThan(0.25);
			// The local eye moves relative to the window. A baked image would
			// keep exactly the same normalised offset.
			await expect
				.poll(async () => Math.abs((await relative())[0] - level[0]))
				.toBeGreaterThan(0.008);
			await sensor.send('DeviceOrientation.clearDeviceOrientationOverride');
			await jump(0);
			await page.goBack();
			await expect(flight).toHaveAttribute('data-portal-flight', 'return');
			await expect(flight).toHaveAttribute('data-elapsed', '0');
			const from = (await cub.boundingBox())!.y;
			await jump(0.22);
			await expect(flight).toHaveAttribute('data-elapsed', '198');
			await expect.poll(async () => (await cub.boundingBox())!.y).toBeLessThan(from - 5);
			await expect
				.poll(() => panel.evaluate((el) => Number(getComputedStyle(el).opacity)))
				.toBeLessThan(0.4);
			await jump(0.5);
			await expect(flight).toHaveAttribute('data-elapsed', '450');
			await jump(1, true);
			await expect(flight).toHaveCount(0);
			await expect(page.locator('[data-portal-item]')).toHaveCount(1);
			await expect(page.locator('.aircraft')).toHaveCount(0);
		} finally {
			await page.close();
		}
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
			await expect(page.locator('[data-portal-exit]')).toHaveCSS('opacity', '1');
			// Hold Kit beyond the original 900 ms deadline.
			await page.waitForTimeout(950);
			await expect(page.locator('[data-portal-exit]')).toHaveCSS('opacity', '1');
			await expect(page.locator('.spatial-hero .scene')).toHaveCSS('scale', 'none');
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
			const front = page.locator('[data-backdrop-foreground]');
			if (elapsed <= 450) await expect(front).toHaveCSS('opacity', '0');
			if (elapsed >= 750) await expect(front).toHaveCSS('opacity', '1');
			const incoming = page.locator('[data-spatial-hero-placeholder] + .ps-section');
			const outgoing = page.locator('[data-portal-content]');
			if (elapsed === 0 || elapsed === 450) {
				await expect(incoming).toHaveCSS('opacity', '0');
				await expect(outgoing).toHaveCSS('opacity', '1');
			}
			if (elapsed === 750) {
				for (const layer of [incoming, outgoing]) {
					const alpha = Number(await layer.evaluate((el) => getComputedStyle(el).opacity));
					expect(alpha).toBeGreaterThan(0);
					expect(alpha).toBeLessThan(1);
				}
			}
			const sheet = page.locator('[data-portal-destination] [data-backdrop-frame]');
			if (elapsed === 600) {
				const alpha = await sheet.evaluate((el) => Number(getComputedStyle(el).opacity));
				expect(alpha).toBeGreaterThan(0);
				expect(alpha).toBeLessThan(1);
				await expect(room.locator('[data-display]')).toHaveCSS('opacity', '1');
			}
			if (elapsed >= 750) {
				await expect(sheet).toHaveCSS('opacity', '1');
				await expect(room.locator('[data-display]')).toHaveCSS('opacity', '0');
				expect((await sheet.boundingBox())!.width).toBeGreaterThan(target!.width * 0.9);
			}
			const first = await room.locator('[data-backdrop-strip]').first().boundingBox();
			const last = await room.locator('[data-backdrop-strip]').last().boundingBox();
			const width = last!.x + last!.width - first!.x;
			expect(width).toBeGreaterThan(previousWidth);
			expect(width).toBeLessThanOrEqual(target!.width + 1);
			await expect(room.locator('.window.software')).toHaveCSS('box-shadow', 'none');
			const blog = room.locator('[data-portal-exit]');
			if (elapsed === 150) {
				await expect(blog).toHaveCSS('translate', '0%');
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
				expect(opacity[0]).toBeGreaterThan(opacity[2]);
				expect(opacity[2]).toBeGreaterThan(opacity[1]);
				expect(opacity[1]).toBeGreaterThan(0);
			}
			if (elapsed === 900) expect(opacity).toEqual([1, 1, 1]);
		}
		const final = await overlay.locator('[data-portal-item]').boundingBox();
		expect(Math.abs(previousWidth - target!.width)).toBeLessThan(1);
		const endpoint = await room.locator('[data-backdrop-strip]').first().boundingBox();
		expect(Math.abs(endpoint!.height - target!.height)).toBeLessThan(1);
		await step(1, true);
		await expect(overlay).toHaveCount(0);
		await expect(page.locator('[data-portal-content]')).toHaveCount(0);
		const editor = page.locator('[data-portal-item]');
		await expect(editor).toHaveCount(1);
		const resting = await editor.boundingBox();
		for (const key of ['x', 'y', 'width', 'height'] as const) {
			expect(Math.abs(final![key] - resting![key])).toBeLessThan(1);
		}
		const panels = page.locator('.window-position, [data-portal-reveal], .aircraft');
		const positions = () =>
			panels.evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().x));
		const background = page.locator('[data-backdrop-plane="distant"] image');
		const foreground = page.locator('[data-backdrop-foreground]');
		await expect(foreground).toHaveCSS('z-index', '10');
		const birka = foreground.locator('[data-backdrop-plane="ground"] image').last();
		const start = (await birka.boundingBox())!;
		const mountains = (await background.boundingBox())!;
		const before = await positions();
		expect(before).toHaveLength(5);
		await page.mouse.move(1410, 490);
		await expect
			.poll(async () =>
				(await positions()).every((x, i) => x < before[i] - 1 && x > before[i] - 68)
			)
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
		await expect(page.locator('[data-spatial-hero-placeholder] + .ps-section')).toHaveCSS(
			'opacity',
			'0'
		);
		await expect(page.locator('[data-portal-content]')).toHaveCSS('opacity', '1');
		const left = await room.locator('[data-backdrop-strip]').first().boundingBox();
		expect(Math.abs(left!.x)).toBeLessThan(1);
		await step(150 / 900);
		await expect(overlay).toHaveAttribute('data-elapsed', '150');
		expect(await windowOpacities()).toEqual(stagger);
		await expect(page.locator('[data-portal-destination] [data-backdrop-frame]')).toHaveCSS(
			'opacity',
			'1'
		);
		await step(0.7);
		await expect(overlay).toHaveAttribute('data-elapsed', '630');
		await page.keyboard.press('PageDown');
		await expect(overlay).toHaveCount(0);
		await expect(page.locator('[data-portal-copy]')).toHaveCount(0);
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
	});
});
