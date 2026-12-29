import { expect, test } from '@playwright/test';

const targets = [
	'/de/ueber-mich/hobbies#hobbies-sailing',
	'/de/ueber-mich/hobbies#hobbies-cycling',
	'/de/ueber-mich/hobbies#hobbies-aviation',
	'/de/werkstatt',
	'/de/modellbau',
	'/de/software/b-different-games',
	'/de/ueber-mich/werdegang',
	'/de/werkstatt',
	'/de/modellbau/brick-design',
	'/de/ueber-mich/veroeffentlichungen'
];

test('the desk links windows, photographs and tabletop models but leaves the workstation unlinked', async ({
	page
}) => {
	const errors: string[] = [];
	const initialRequests: string[] = [];
	page.on('request', (request) => {
		const path = new URL(request.url()).pathname;
		if (path.startsWith('/api/')) initialRequests.push(path);
	});
	page.on('pageerror', (error) => errors.push(error.message));
	await page.setViewportSize({ width: 1774, height: 887 });
	await page.route('https://www.youtube-nocookie.com/**', (r) =>
		r.fulfill({ body: '<html></html>' })
	);
	await page.goto('/de');
	const canvas = page.locator('.spatial-hero canvas.loaded');
	await expect(canvas).toBeVisible({ timeout: 45000 });
	// Other hero page data must not be fetched before focus, hover or navigation.
	expect(
		initialRequests.filter((path) =>
			[
				'/api/models',
				'/api/pages/werkstatt',
				'/api/pages/werkstatt/vw-t3-california',
				'/api/pages/modellbau'
			].includes(path)
		)
	).toEqual([]);
	const links = page.locator('a[data-hero-link]');
	expect(await links.evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')))).toEqual(
		targets
	);
	await expect(page.getByText('Links auf dem Schreibtisch', { exact: true })).toHaveCount(0);
	await expect(links.nth(6)).toHaveText('Werdegang');
	await expect(links.nth(7)).toHaveText('Werkstatt');
	await expect(links.nth(9)).toHaveText('Veröffentlichungen');
	await expect(links.nth(4)).toHaveText('Modellbau');
	const stage = await canvas.boundingBox();
	expect(stage!.height).toBeLessThan(887);
	await expect(page.locator('[data-hero-link="3"]')).toHaveCount(0);
	await expect(page.locator('[data-portal-trigger]')).toHaveAttribute('href', '/de/software');
	// Hit the screen, light bar, keyboard and mouse, then the remaining objects.
	const hits = await page.evaluate(() => {
		const picked: string[] = [];
		const capture = (ev: Event) => {
			const link = ev.target;
			if (link instanceof HTMLAnchorElement && link.matches('[data-hero-link]')) {
				ev.preventDefault();
				ev.stopImmediatePropagation();
				picked.push(link.dataset.heroLink!);
			}
		};
		document.addEventListener('click', capture, true);
		const canvas = document.querySelector('.spatial-hero canvas.loaded')!;
		for (const [x, y] of [
			[910, 431],
			[810, 298],
			[894, 688],
			[615, 655],
			[690, 192],
			[910, 190],
			[1145, 187],
			[1430, 330],
			[402, 665],
			[1353, 725],
			[1500, 459],
			[1205, 630],
			[1370, 657],
			[1344, 478]
		]) {
			const point = { clientX: x, clientY: y, bubbles: true };
			canvas.dispatchEvent(new PointerEvent('pointerdown', point));
			canvas.dispatchEvent(new PointerEvent('pointerup', point));
			canvas.dispatchEvent(new MouseEvent('click', point));
		}
		document.removeEventListener('click', capture, true);
		return picked;
	});
	expect(hits).toEqual(['0', '1', '2', '4', '7', '8', '6', '9', '10', '5']);
	await expect(page.locator('h1')).toHaveText('Hallo, ich bin Laurid.');
	await expect(page.locator('#welcome')).toContainText(
		'Ich begeistere mich für Softwarearchitektur'
	);
	await expect(page.locator('#welcome a')).toHaveText([
		'Softwarearchitektur',
		'User Experience',
		'Modellbau',
		'Werkstatt',
		'Blog'
	]);
	await page.mouse.click(910, 190);
	await expect(page).toHaveURL(targets[1]);
	await expect(page.locator('#hobbies-cycling')).toBeInViewport();
	await page.goBack();
	await expect(canvas).toBeVisible({ timeout: 45000 });
	await links.nth(6).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(targets[6]);
	const intro = page.locator('[data-spatial-hero]');
	await expect(intro).toContainText('Software Architect bei der Vaillant Group');
	await expect(intro.locator('canvas.loaded')).toBeVisible();
	await expect(page.locator('h1')).toHaveText('Werdegang');
	await expect(page.locator('#vaillant-porsche ~ #journey')).toHaveCount(1);
	expect(errors).toEqual([]);
});

test.describe('portrait desk', () => {
	test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
	test('portrait tilt moves the wall while the text and scan stay clear', async ({
		page,
		browserName
	}) => {
		test.skip(browserName !== 'chromium', 'Needs CDP device orientation emulation');
		test.setTimeout(75000);
		const sensor = await page.context().newCDPSession(page);
		const tilt = (gamma: number) =>
			sensor.send('DeviceOrientation.setDeviceOrientationOverride', {
				alpha: 0,
				beta: 40 + gamma / 2,
				gamma
			});
		try {
			await tilt(0);
			await page.goto('/de');
			await expect(page.locator('.spatial-hero canvas.loaded')).toBeVisible({ timeout: 45000 });
			const wall = page.locator('[data-spatial-surface="sailing"]');
			const intro = page.locator('#welcome');
			const scan = page.locator('.spatial-hero .scan');
			await expect(scan).toBeVisible();
			const print = await wall.boundingBox();
			const copy = await intro.boundingBox();
			expect(print!.y).toBeGreaterThan(copy!.y + copy!.height);
			expect((await scan.boundingBox())!.x).toBeGreaterThan(390 / 2);
			// Let the first orientation establish the neutral pose. Ease through real
			// samples so the input filter can distinguish a tilt from a device flip.
			await page.waitForTimeout(900);
			const start = (await wall.boundingBox())!.x;
			for (let i = 1; i <= 42; i++) {
				await tilt(i * 0.65);
				await page.waitForTimeout(30);
			}
			await expect
				.poll(async () => Math.abs((await wall.boundingBox())!.x - start), { timeout: 8000 })
				.toBeGreaterThan(3);
			expect((await wall.boundingBox())!.y).toBeGreaterThan(copy!.y + copy!.height);
		} finally {
			await sensor.send('DeviceOrientation.clearDeviceOrientationOverride');
			await sensor.detach();
		}
	});
	test('the greeting and lobby backdrop keep their layout during both Porsche flights', async ({
		page
	}) => {
		await page.goto('/de');
		const canvas = page.locator('.spatial-hero canvas.loaded');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		await canvas.screenshot();
		const samples = await page.evaluateHandle(() => {
			// Compare within the hero so its intentional vertical movement is ignored.
			function positions(hero: Element) {
				const top = hero.getBoundingClientRect().top;
				return ['.title', '.desk-intro'].map((selector) =>
					Math.round(hero.querySelector(selector)!.getBoundingClientRect().top - top)
				);
			}
			const initial = positions(document.querySelector('.spatial-hero:has(.desk-intro)')!);
			const layouts = new Map<string, { desk: number[]; backdrop: string }>();
			const observer = new MutationObserver(() => {
				const direction =
					document.querySelector<HTMLElement>('[data-hero-journey]')?.dataset.heroDirection;
				if (!direction || layouts.has(direction)) return;
				const desk = document.querySelector('[data-scene-layer="hero"]:has(.desk-intro)');
				const shade = document.querySelector('[data-scene-layer="hero"]:has(.career-intro) .shade');
				if (desk && shade)
					layouts.set(direction, {
						desk: positions(desk),
						backdrop: getComputedStyle(shade, '::after').backgroundImage
					});
			});
			observer.observe(document.body, {
				subtree: true,
				attributes: true,
				attributeFilter: ['data-progress']
			});
			return { initial, layouts, observer };
		});
		await page.locator('a[data-hero-link]').nth(6).focus();
		await page.keyboard.press('Enter');
		for (const direction of ['out', 'in']) {
			if (direction === 'in') await page.goBack();
			await expect(page).toHaveURL(direction === 'out' ? targets[6] : '/de');
			await expect.poll(() => samples.evaluate((s, d) => s.layouts.has(d), direction)).toBe(true);
			await expect(page.locator('[data-hero-journey]')).toHaveCount(0);
			const { initial, layout } = await samples.evaluate(
				(s, d) => ({ initial: s.initial, layout: s.layouts.get(d) }),
				direction
			);
			expect(layout?.desk).toEqual(initial);
			expect(layout?.backdrop).toMatch(/^linear-gradient/);
		}
		await samples.evaluate((s) => s.observer.disconnect());
	});
	test('tapping the RC transmitter opens model making in the current language', async ({
		page
	}) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.goto('/en');
		const canvas = page.locator('.spatial-hero canvas.loaded');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		await expect(page.locator('a[data-hero-link]').nth(4)).toHaveText('Model making');
		// The portrait camera scales the desk by width around the centre of the
		// canvas. Hit the visible left stick, above the magazine on the desk.
		const desk = (await canvas.boundingBox())!;
		await page.touchscreen.tap(
			desk.x + desk.width * 0.94,
			desk.y + desk.height / 2 + desk.width * 0.31
		);
		await expect(page).toHaveURL('/en/model-making');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		await page.goBack();
		await expect(page).toHaveURL('/en');
		await expect(page.locator('a[data-hero-link]').nth(4)).toHaveText('Model making');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		expect(errors).toEqual([]);
	});
});

test('English desk has an accessible portrait poster without WebGPU', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
	await page.goto('/en');
	await expect(page.locator('.spatial-hero .poster')).toHaveCSS(
		'background-image',
		/day-tall.webp/
	);
	await expect(page.getByText('Desk links', { exact: true })).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Hi, I’m Laurid.' })).toBeAttached();
	const workshop = page.locator('#welcome a[href="/en/workshop"]');
	await expect(workshop).toHaveText('workshop');
	await workshop.focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL('/en/workshop');
});

test('the evening poster follows the system before hydration', async ({ browser, baseURL }) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		colorScheme: 'dark',
		viewport: { width: 390, height: 844 }
	});
	try {
		await page.goto('/de');
		const poster = page.locator('.spatial-hero .poster');
		await expect(poster).toHaveCSS('background-image', /night-tall\.webp/);
		await expect(page.locator('.ps-navigation .header')).toHaveCSS(
			'background-color',
			'rgb(47, 49, 55)'
		);
		await expect(page.locator('.ps-footer-main')).toHaveCSS('background-color', 'rgb(41, 43, 48)');
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(poster).toHaveCSS('background-image', /night\.webp/);
		for (const route of ['/de/werkstatt', '/de/modellbau']) {
			await page.goto(route);
			await expect(poster).toHaveCSS('background-image', /night\.webp/);
		}
	} finally {
		await page.close();
	}
});

test('server HTML shows the desk poster without a separate link menu', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 1920, height: 900 }
	});
	try {
		await page.goto('/de');
		await expect(page.locator('.spatial-hero .poster')).toHaveCSS('background-image', /day\.webp/);
		await expect(page.getByText('Links auf dem Schreibtisch', { exact: true })).toHaveCount(0);
		const hero = await page.locator('.spatial-hero').boundingBox();
		expect(hero!.height).toBeLessThan(900);
		const poster = await page.locator('.spatial-hero .poster').boundingBox();
		expect(poster).toMatchObject({ x: 0, width: 1920 });
		const hydrated = await browser.newPage({ baseURL, viewport: { width: 1920, height: 900 } });
		try {
			await hydrated.addInitScript(() =>
				Object.defineProperty(navigator, 'gpu', { value: undefined })
			);
			await hydrated.goto('/de');
			await expect(hydrated.locator('[data-header-appearance] button').first()).toBeEnabled();
			for (const current of [page, hydrated])
				await current.evaluate(async () => {
					await document.fonts.ready;
				});
			for (const selector of ['.poster', 'h1', '.support p']) {
				const target = '.spatial-hero ' + selector;
				expect(await page.locator(target).boundingBox()).toEqual(
					await hydrated.locator(target).boundingBox()
				);
			}
		} finally {
			await hydrated.close();
		}
	} finally {
		await page.close();
	}
});

for (const [source, link, id] of [
	['/de', 3, 'vw-t3-california'],
	['/de', 6, 'porsche'],
	['/de', 7, 'joker'],
	['/de', 8, 'bricks'],
	['/de', 4, 'transmitter'],
	['/de/modellbau', 1, 'bricks'],
	['/de', '/de/modellbau', 'transmitter'],
	['/de', '/de/werkstatt', 'vw-t3-california']
] as const) {
	const menu = typeof link === 'string';
	const title = '3D journey from ' + source + ' and back via ' + id;
	test(menu ? title + ' in the menu' : title, async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));
		page.on('console', (msg) => {
			if (msg.type() === 'error') errors.push(msg.text());
		});
		await page.goto(source);
		const ready = page.locator('.spatial-hero canvas.loaded');
		await expect(ready).toBeVisible({ timeout: 45000 });
		// The loaded class is set when the first frame is submitted. Capture its
		// pixels so the test starts from a presented scene even on a cold GPU.
		await ready.screenshot();
		// Record real intermediate and final animation frames, even if a busy
		// GPU completes the transition between two Playwright polls.
		const journey = await page.evaluateHandle(() => {
			const frames: string[] = [];
			const observer = new MutationObserver((records) => {
				for (const { target } of records) {
					if (!(target instanceof HTMLCanvasElement)) continue;
					const { heroJourney, heroDirection, progress } = target.dataset;
					if (!heroJourney || !progress) continue;
					const progressValue = Number(progress);
					const phase =
						progressValue > 0.85
							? 'end'
							: progressValue > 0.2 && progressValue < 0.8
								? 'middle'
								: '';
					const sample = [heroJourney, heroDirection, phase].join('/');
					if (phase && frames.at(-1) !== sample) frames.push(sample);
				}
			});
			observer.observe(document.body, {
				subtree: true,
				attributes: true,
				attributeFilter: ['data-progress']
			});
			return { frames, observer };
		});
		const control = menu
			? page.locator('.site-header a[href="' + link + '"]:visible').first()
			: page.locator('a[data-hero-link]').nth(link);
		if (!menu)
			await expect(control).toHaveAttribute(
				'href',
				source === '/de' ? targets[link] : '/de/modellbau/brick-design'
			);
		await control.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(
			menu ? link : source === '/de' ? targets[link] : '/de/modellbau/brick-design'
		);
		const out = [id + '/out/middle', id + '/out/end'];
		await expect.poll(() => journey.evaluate((j) => j.frames)).toEqual(out);
		await expect(page.locator('[data-hero-journey]')).toHaveCount(0);
		await expect(ready).toBeVisible();
		await page.goBack();
		await expect(page).toHaveURL(source);
		await expect
			.poll(() => journey.evaluate((j) => j.frames))
			.toEqual([...out, id + '/in/middle', id + '/in/end']);
		await expect(page.locator('[data-hero-journey]')).toHaveCount(0);
		await expect(ready).toBeVisible();
		await journey.evaluate((j) => j.observer.disconnect());
		if (id === 'transmitter' && source === '/de') {
			const choices = page.locator('.preference-options:visible button');
			const next = (await choices.first().getAttribute('aria-pressed')) === 'true' ? 1 : 0;
			const scene = await ready.elementHandle();
			await choices.nth(next).click();
			await expect(page.locator('html')).toHaveAttribute(
				'data-theme',
				next === 1 ? 'dark' : 'light'
			);
			await expect(ready).toBeVisible();
			expect(await ready.evaluate((canvas, prev) => canvas === prev, scene)).toBe(true);
		}
		expect(errors).toEqual([]);
	});
}

for (const [locale, width] of [
	['de', 1440],
	['en', 390]
] as const) {
	test('home links and latest posts match the monitor in ' + locale, async ({ page }) => {
		const de = locale === 'de';
		await page.setViewportSize({ width, height: 900 });
		await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
		await page.goto('/' + locale);
		const links = page.locator('#welcome a');
		await expect(links).toHaveText(
			de
				? ['Softwarearchitektur', 'User Experience', 'Modellbau', 'Werkstatt', 'Blog']
				: ['software architecture', 'user experience', 'model making', 'workshop', 'blog']
		);
		const paths = (items: HTMLAnchorElement[]) => items.map((a) => a.pathname + a.search);
		expect(await links.evaluateAll(paths)).toEqual(
			[
				'software',
				'blog?tag=ux&tag=ui',
				de ? 'modellbau' : 'model-making',
				de ? 'werkstatt' : 'workshop',
				'blog'
			].map((slug) => '/' + locale + '/' + slug)
		);
		const cards = page.locator('#blog-cards');
		await expect(cards.locator('h2')).toHaveText(de ? 'Neueste Blogeinträge' : 'Latest blog posts');
		const previews = cards.locator('article a');
		await expect(previews).toHaveCount(3);
		const monitor = page.locator('[data-spatial-surface=desktop-blog] a.row');
		expect(await previews.evaluateAll(paths)).toEqual(await monitor.evaluateAll(paths));
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
		const all = page.getByRole('link', {
			name: de ? 'Alle Blogeinträge ansehen' : 'View all blog posts'
		});
		await expect(all).toHaveAttribute('href', '/' + locale + '/blog');
		await links.nth(1).press('Enter');
		await expect(page).toHaveURL('/' + locale + '/blog?tag=ux&tag=ui');
		for (const name of ['User Experience', 'User Interface']) {
			await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
				'aria-pressed',
				'true'
			);
		}
		await page.goBack();
		await all.click();
		await expect(page).toHaveURL('/' + locale + '/blog');
		await expect(page.locator('#blog-filters button[aria-pressed=true]')).toHaveText(
			de ? 'Alle' : 'All'
		);
	});
}
