import { expect, test } from '@playwright/test';

const targets = [
	'/de/ueber-mich/hobbies#hobbies-sailing',
	'/de/ueber-mich/hobbies#hobbies-cycling',
	'/de/ueber-mich/hobbies#hobbies-aviation',
	'/de/software',
	'/de/werkstatt',
	'/de/modellbau',
	'/de/software/b-different-games',
	'/de/ueber-mich/werdegang',
	'/de/werkstatt',
	'/de/modellbau/brick-design',
	'/de/ueber-mich/veroeffentlichungen'
];

test('the desk links the whole computer, photographs and tabletop models', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.setViewportSize({ width: 1774, height: 887 });
	await page.route('https://www.youtube-nocookie.com/**', (r) =>
		r.fulfill({ body: '<html></html>' })
	);
	await page.goto('/de');
	const canvas = page.locator('.spatial-hero canvas.loaded');
	await expect(canvas).toBeVisible({ timeout: 45000 });
	const links = page.locator('a[data-hero-link]');
	expect(await links.evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')))).toEqual(
		targets
	);
	await expect(page.getByText('Links auf dem Schreibtisch', { exact: true })).toHaveCount(0);
	await expect(links.nth(7)).toHaveText('Werdegang');
	await expect(links.nth(8)).toHaveText('Werkstatt');
	await expect(links.nth(10)).toHaveText('Veröffentlichungen');
	await expect(links.nth(5)).toHaveText('Modellbau');
	const stage = await canvas.boundingBox();
	expect(stage!.height).toBeLessThan(887);
	// Hit the screen, webcam, light bar, keyboard and mouse, then the remaining objects.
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
			[911, 279],
			[810, 315],
			[894, 688],
			[600, 677],
			[707, 192],
			[935, 190],
			[1175, 187],
			[1430, 347],
			[402, 665],
			[1350, 662],
			[1540, 497],
			[1202, 709],
			[1430, 730],
			[1375, 515]
		]) {
			const point = { clientX: x, clientY: y, bubbles: true };
			canvas.dispatchEvent(new PointerEvent('pointerdown', point));
			canvas.dispatchEvent(new PointerEvent('pointerup', point));
			canvas.dispatchEvent(new MouseEvent('click', point));
		}
		document.removeEventListener('click', capture, true);
		return picked;
	});
	expect(hits).toEqual([
		'3',
		'3',
		'3',
		'3',
		'3',
		'0',
		'1',
		'2',
		'4',
		'7',
		'8',
		'6',
		'9',
		'10',
		'5'
	]);
	await expect(page.locator('h1')).toHaveText('Hallo, ich bin Laurid.');
	await expect(page.getByText(/Ich interessiere mich für User Experience/)).toHaveCount(1);
	await page.mouse.click(935, 190);
	await expect(page).toHaveURL(targets[1]);
	await expect(page.locator('#hobbies-cycling')).toBeInViewport();
	await page.goBack();
	await expect(canvas).toBeVisible({ timeout: 45000 });
	await links.nth(7).focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(targets[7]);
	const intro = page.locator('#vaillant-porsche');
	await expect(intro).toContainText('Software Architect bei der Vaillant Group');
	await expect(intro.locator('img')).toHaveAttribute('src', /vaillant-porsche\.webp/);
	await expect(page.locator('#vaillant-porsche ~ #journey')).toHaveCount(1);
	expect(errors).toEqual([]);
});

test.describe('portrait desk', () => {
	test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
	test('tapping the RC transmitter opens model making in the current language', async ({
		page
	}) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.goto('/en');
		const canvas = page.locator('.spatial-hero canvas.loaded');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		await expect(page.locator('a[data-hero-link]').nth(5)).toHaveText('Model making');
		// Tap the transmitter, clear of the Porsche and the framed flying photograph.
		await page.touchscreen.tap(310, 476);
		await expect(page).toHaveURL('/en/model-making');
		await expect(canvas).toBeVisible({ timeout: 45000 });
		await page.goBack();
		await expect(page).toHaveURL('/en');
		await expect(page.locator('a[data-hero-link]').nth(5)).toHaveText('Model making');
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
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect(poster).toHaveCSS('background-image', /night\.webp/);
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
		viewport: { width: 1440, height: 900 }
	});
	try {
		await page.goto('/de');
		await expect(page.locator('.spatial-hero .poster')).toHaveCSS('background-image', /day\.webp/);
		await expect(page.getByText('Links auf dem Schreibtisch', { exact: true })).toHaveCount(0);
		const hero = await page.locator('.spatial-hero').boundingBox();
		expect(hero!.height).toBeLessThan(900);
	} finally {
		await page.close();
	}
});

for (const [source, link, id] of [
	['/de', 4, 'vw-t3-california'],
	['/de', 8, 'joker'],
	['/de', 9, 'bricks'],
	['/de', 5, 'transmitter'],
	['/de/modellbau', 1, 'bricks']
] as const) {
	test('3D journey from ' + source + ' and back via ' + id, async ({ page }) => {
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
		const control = page.locator('a[data-hero-link]').nth(link);
		await expect(control).toHaveAttribute('data-hero-target', /.+/);
		await control.focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(source === '/de' ? targets[link] : '/de/modellbau/brick-design');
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
