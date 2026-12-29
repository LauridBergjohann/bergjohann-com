import type { ContentPage } from '../src/lib/api/content.js';
import type { SectionData } from '@page-sections/core';
import { expect, test } from '@playwright/test';

function allSections(sections: SectionData[]): SectionData[] {
	return sections.flatMap((section) => [
		section,
		...(section.type === 'grid'
			? section.blocks.flatMap((block) => allSections(block.sections))
			: [])
	]);
}
const slugs = {
	en: [
		'',
		'blog',
		'software',
		'software/page-sections',
		'software/spatial-elements',
		'software/b-different-games',
		'model-making',
		'model-making/brick-design',
		'model-making/vehicles',
		'model-making/ships',
		'model-making/model-world',
		'workshop',
		'workshop/vw-t3-california',
		'about',
		'about/career',
		'about/publications',
		'about/hobbies',
		'privacy',
		'imprint',
		'sections'
	],
	de: [
		'',
		'blog',
		'software',
		'software/page-sections',
		'software/spatial-elements',
		'software/b-different-games',
		'modellbau',
		'modellbau/brick-design',
		'modellbau/fahrzeuge',
		'modellbau/schiffe',
		'modellbau/modellwelt',
		'werkstatt',
		'werkstatt/vw-t3-california',
		'ueber-mich',
		'ueber-mich/werdegang',
		'ueber-mich/veroeffentlichungen',
		'ueber-mich/hobbies',
		'datenschutz',
		'impressum',
		'sektionen'
	]
};

for (const width of [390, 1920]) {
	test(`published package preserves the site presentation in both themes at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 1000 });
		await page.goto('/en/software/b-different-games');
		for (const mode of ['light', 'dark'] as const) {
			await expect(page.locator('[data-header-appearance] button').first()).toBeEnabled();
			if (width < 1600) await page.locator('.settings > summary').click();
			const preferences = page.locator(width < 1600 ? '.settings-panel' : '.satellite.right');
			await preferences
				.getByRole('button', { name: mode === 'light' ? 'Light' : 'Dark', exact: true })
				.click();
			await page.keyboard.press('Escape');
			await expect(page.locator('.ps-shell')).toHaveAttribute('data-ps-theme', mode);
			await expect(page.locator('body')).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(231, 235, 233)' : 'rgb(28, 30, 34)'
			);
			await expect(page.locator('.ps-navigation .header')).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(255, 255, 255)' : 'rgb(47, 49, 55)'
			);
			await expect(page.locator('.ps-footer-main')).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(0, 123, 94)' : 'rgb(41, 43, 48)'
			);
			await expect(page.locator('.ps-footer-bar')).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(189, 189, 189)' : 'rgb(28, 30, 34)'
			);
			await expect(page.locator('.ps-navigation .header')).not.toHaveCSS('box-shadow', 'none');
			if (width >= 1600) {
				await expect(page.locator('.satellite.left')).toHaveCSS('outline-style', 'none');
				await expect(page.locator('.satellite.left [role="group"]')).not.toHaveCSS(
					'box-shadow',
					'none'
				);
			}
			await expect(page.locator('.satellite.left a').first()).toHaveCSS(
				'color',
				mode === 'light' ? 'rgb(0, 123, 94)' : 'rgb(43, 192, 147)'
			);
			const hero = page.locator('.ps-hero-section');
			await expect(hero).toContainText('In 2026 I co-founded');
			await expect(hero.locator('.eyebrow')).toHaveCSS(
				'color',
				mode === 'light' ? 'rgb(0, 123, 94)' : 'rgb(43, 192, 147)'
			);
			await expect(hero.locator('.eyebrow')).toHaveCSS('margin-bottom', '12px');
			await expect(hero.locator('.introduction')).toHaveCSS('margin-top', '12px');
			await expect(hero.locator('.ps-actions')).toHaveCSS('margin-top', '32px');
			await expect(hero.locator('[data-action="primary"]')).toHaveCSS(
				'color',
				mode === 'light' ? 'rgb(255, 255, 255)' : 'rgb(28, 30, 34)'
			);
			await page.goto('/en');
			await expect(page.locator('.spatial-hero h1')).toHaveText('Hi, I’m Laurid.');
			await expect(page.locator('#projects .ps-card')).toHaveCount(3);
			for (const id of ['projects']) {
				const surfaces = page.locator(`#${id} [data-ps-card-part="surface"]`);
				for (const surface of await surfaces.all()) {
					await expect(surface).toHaveCSS(
						'background-color',
						mode === 'light' ? 'rgb(255, 255, 255)' : 'rgb(47, 49, 55)'
					);
				}
			}
			await expect(page.locator('#references .ps-feature')).toHaveCount(7);
			await expect(page.locator('#references .icon-circle').first()).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(255, 255, 255)' : 'rgb(47, 49, 55)'
			);
			await page.goto('/en/imprint');
			await expect(page.locator('#imprint-publisher .ps-panel')).toHaveCSS(
				'background-color',
				mode === 'light' ? 'rgb(242, 242, 242)' : 'rgb(36, 38, 42)'
			);
			await page.goto('/en/software/b-different-games');
		}
	});
}

for (const width of [390, 1920]) {
	test(`native sections keep readable text, equal cards and independent media at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 1000 });
		await page.goto('/de');
		await page
			.locator('#projects img')
			.first()
			.evaluate(async (image: HTMLImageElement) => {
				await image.decode();
				await document.fonts.ready;
			});
		const artwork = (await page.locator('#projects img').first().boundingBox())!;
		expect(artwork.width).toBeGreaterThan(100);
		expect(artwork.height).toBeGreaterThan(100);
		await expect(page.locator('#projects h2')).toHaveText('Meine Softwareprojekte');
		await expect(
			page.locator('#projects a[href="/de/software/b-different-games"]').first()
		).toBeVisible();
		await expect(page.locator('.spatial-hero h1')).toHaveText('Hallo, ich bin Laurid.');
		await expect(page.locator('.ps-hero-section')).toHaveCount(0);
		for (const id of ['projects']) {
			const cards = page.locator(`#${id} .ps-card`);
			const heights = await cards.evaluateAll((elements) =>
				elements.map((el) => el.getBoundingClientRect().height)
			);
			expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);
			for (const text of await cards.locator('.title, .description').all()) {
				expect(await text.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
			}
		}
		await expect(page.locator('#references .ps-feature')).toHaveCount(7);
		await expect(page.locator('#references .ps-features')).toHaveAttribute(
			'data-ps-card-size',
			'm'
		);
		for (const feature of await page.locator('#references .ps-feature').all()) {
			await expect(feature).toHaveCSS('text-align', 'center');
			await expect(feature.locator('img')).toHaveAttribute('src', /\/images\/technology\//);
		}
		await page
			.locator('#references')
			.screenshot({ path: test.info().outputPath('references.png') });
		await page.goto('/de/datenschutz');
		const body = (await page.locator('[data-body-layout="narrow"]').boundingBox())!;
		expect(body.width).toBeLessThanOrEqual(780);
		expect(body.x).toBeGreaterThanOrEqual(0);
		expect(body.x + body.width).toBeLessThanOrEqual(width);
		await expect(
			page.locator('#privacy-hosting p').filter({ hasText: 'Vercel Inc.' })
		).toContainText('340 S Lemon Ave #4133');
		await expect(
			page.locator('#privacy-hosting p').filter({ hasText: 'Vercel Inc.' }).locator('br')
		).toHaveCount(3);
		await page.route('https://www.youtube-nocookie.com/**', (route) =>
			route.fulfill({ body: '<html></html>', contentType: 'text/html' })
		);
		await page.goto('/de/sektionen');
		for (const frame of await page
			.locator('#my-list-section [data-ps-card-part="media-frame"]')
			.all()) {
			const box = (await frame.boundingBox())!;
			expect(box.width / box.height).toBeCloseTo(1.5, 2);
		}
		await expect(page.locator('#my-list-section img').first()).toHaveCSS('object-fit', 'contain');
		await expect(page.locator('#my-list-section .description').first()).toHaveText(
			'Das ist Karte 1'
		);
	});
}

for (const width of [390, 1800])
	for (const javaScriptEnabled of [false, true]) {
		test(`Page Sections preserves all content at ${width}px with JavaScript ${javaScriptEnabled}`, async ({
			browser,
			baseURL
		}) => {
			test.setTimeout(300000);
			const context = await browser.newContext({
				baseURL,
				javaScriptEnabled,
				viewport: { width, height: 1000 }
			});
			// Third-party video availability is not part of this integration check.
			await context.route('https://www.youtube-nocookie.com/**', (route) =>
				route.fulfill({ body: '<html></html>', contentType: 'text/html' })
			);
			const page = await context.newPage();
			const errors: string[] = [];
			page.on('pageerror', (error) => errors.push(error.message));
			try {
				for (const locale of ['en', 'de'] as const)
					for (const slug of slugs[locale]) {
						const path = `/${locale}${slug ? '/' + slug : ''}`;
						const response = await page.goto(path);
						expect(response?.status()).toBe(200);
						await expect(page.locator('main')).toHaveCount(1);
						await expect(
							page.locator('main.ps-page, main[data-spatial-element-root]')
						).toHaveAttribute('lang', locale);
						await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
						await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
						// Detect missing component CSS as well as missing content.
						expect(
							await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
						).toBeGreaterThanOrEqual(24);
						const api = await context.request.get(
							`/api/pages${slug ? '/' + slug : ''}?lang=${locale}`
						);
						const content: ContentPage = await api.json();
						const sections = allSections(content.sections);
						// The home hero combines the desk and greeting. The index and project
						// recommendations add sections based on the live post selection.
						const ids = sections
							.filter((s) => content.id !== 'home' || s.id !== 'welcome')
							.map((s) => s.id);
						if (content.id === 'home') ids.push('all-posts');
						if (content.latestPosts?.length || content.relatedPosts?.length) ids.push('blog-cards');
						if (content.magazine)
							ids.push('blog-filters', ...content.magazine.posts.map((post) => post.id));
						const rendered = page.locator(
							'[data-ps-section], main[data-spatial-element-root]#overview'
						);
						expect(
							await rendered.evaluateAll((nodes) => nodes.map((el) => el.id).sort()),
							path
						).toEqual(ids.sort());
						for (const section of sections) {
							if (content.id === 'home' && section.id === 'welcome') {
								await expect(page.locator('[data-spatial-hero] #welcome a')).toHaveCount(5);
								continue;
							}
							if (content.id === 'vw-t3-california' && section.id === 'overview') {
								await expect(page.locator('main#overview h1')).toHaveText(section.headline!);
								continue;
							}
							// SpatialHeroSection keeps its anchor in the page and portals its heading into the stage.
							if (
								section === content.sections[0] &&
								[
									'home',
									'career',
									'projects',
									'model-making',
									'brick-design',
									'workbench'
								].includes(content.id)
							) {
								await expect(
									page.locator(`[data-spatial-hero-placeholder][id="${section.id}"]`)
								).toBeVisible();
								const headline =
									content.id === 'home'
										? content.sections[1].headline
										: (section.headline ?? section.title);
								await expect(page.locator('[data-spatial-hero] h1')).toHaveText(headline!);
								continue;
							}
							await expect(page.locator(`[data-ps-section="${section.id}"]`)).toBeVisible();
							if (section.headline)
								await expect(page.locator(`[data-ps-section="${section.id}"]`)).toContainText(
									section.headline
								);
						}
						expect(await page.title()).toBeTruthy();
						await expect(page.locator('head title')).toHaveCount(1);
						expect(
							new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!).pathname
						).toBe(path);
						expect(
							await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
						).toBe(true);
						if (slug === 'imprint' || slug === 'impressum') {
							await expect(page.locator('main address').first()).toContainText('Laurid Bergjohann');
							await expect(page.locator('main a[href^="mailto:"]').first()).toBeVisible();
						}
					}
				expect(errors).toEqual([]);
			} finally {
				await context.close();
			}
		});
	}

test('package media and surfaces follow the host theme', async ({ page }) => {
	await page.route('https://www.youtube-nocookie.com/**', (route) =>
		route.fulfill({ body: '<html></html>', contentType: 'text/html' })
	);
	await page.goto('/en/sections');
	const image = page.locator('#my-image-section img');
	await image.scrollIntoViewIfNeeded();
	for (const theme of ['dark', 'light'] as const) {
		await page
			.locator('[data-header-appearance]:visible')
			.getByRole('button', { name: theme === 'dark' ? 'Dark' : 'Light', exact: true })
			.click();
		await expect(page.locator('.site-page-sections .ps-shell')).toHaveAttribute(
			'data-ps-theme',
			theme
		);
		await expect
			.poll(() => image.evaluate((el: HTMLImageElement) => el.currentSrc))
			.toContain(`rhein-${theme}.webp`);
		expect(
			await page.locator('.site-page-sections .ps-shell').evaluate((el) => {
				const css = getComputedStyle(el);
				return (
					css.getPropertyValue('--ps-section-standard').trim() ===
					css.getPropertyValue('--section-background').trim()
				);
			})
		).toBe(true);
	}
});

test('package images honor the system dark theme without JavaScript', async ({
	browser,
	baseURL
}) => {
	const context = await browser.newContext({
		baseURL,
		javaScriptEnabled: false,
		colorScheme: 'dark'
	});
	await context.route('https://www.youtube-nocookie.com/**', (route) =>
		route.fulfill({ body: '<html></html>', contentType: 'text/html' })
	);
	try {
		const page = await context.newPage();
		await page.goto('/de/sektionen');
		const image = page.locator('#my-image-section img');
		await image.scrollIntoViewIfNeeded();
		await expect
			.poll(() => image.evaluate((el: HTMLImageElement) => el.currentSrc))
			.toContain('rhein-dark.webp');
		await expect(page.locator('html')).not.toHaveAttribute('data-theme');
		await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(28, 30, 34)');
		await expect(page.locator('.ps-navigation .header')).toHaveCSS(
			'background-color',
			'rgb(47, 49, 55)'
		);
		await expect(page.locator('.ps-footer-main')).toHaveCSS('background-color', 'rgb(41, 43, 48)');
	} finally {
		await context.close();
	}
});

for (const javaScriptEnabled of [true, false]) {
	test.describe('package navigation with JavaScript ' + javaScriptEnabled, () => {
		test.use({ javaScriptEnabled });
		for (const width of [320, 600, 840, 1024, 1199, 1200, 1280, 1599, 1600, 1809, 1920, 2300]) {
			test('brand, menu and preferences fit at ' + width + 'px', async ({ page }) => {
				await page.setViewportSize({ width, height: 1000 });
				await page.goto('/en/software');
				if (javaScriptEnabled)
					await expect(page.locator('[data-header-appearance] button').first()).toBeEnabled();
				const nav = page.locator('.ps-navigation');
				await expect(nav).toBeVisible();
				await expect(nav.getByRole('link', { name: /bergjohann.com.*Home/ })).toBeVisible();
				const header = (await nav.locator('.header').boundingBox())!;
				expect(header.height).toBe(width < 1600 ? 66 : 64);
				if (width >= 1809) expect(header.width).toBe(1536);
				else if (width >= 1600) expect(header.width).toBe(width - 272);
				else expect(header.width).toBe(width);
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
					true
				);
				const settings = nav.locator('.settings > summary');
				if (width < 1600) {
					await expect(nav.locator('.satellite')).toHaveCount(2);
					await expect(nav.locator('.satellite.left')).toBeHidden();
					await expect(nav.locator('.satellite.right')).toBeHidden();
					await settings.click();
					const panel = nav.locator('.settings-panel');
					await expect(panel).toBeVisible();
					await expect(panel.locator('a[href*="/de"]')).toBeVisible();
					await expect(panel.getByRole('button', { name: 'Dark', exact: true })).toBeVisible();
					const box = (await panel.boundingBox())!;
					expect(box.x).toBeGreaterThanOrEqual(0);
					expect(box.x + box.width).toBeLessThanOrEqual(width);
					await settings.click();
					await expect(panel).toBeHidden();
				} else {
					await expect(settings).toBeHidden();
					const left = (await nav.locator('.satellite.left').boundingBox())!;
					const right = (await nav.locator('.satellite.right').boundingBox())!;
					expect(left.x + left.width).toBeLessThan(header.x);
					expect(header.x + header.width).toBeLessThan(right.x);
				}
				if (width < 1200) {
					await page.locator('.mobile-menu > summary').click();
					await expect(page.locator('.mobile-panel a[aria-current="page"]')).toHaveText('Software');
					await page
						.locator('.mobile-panel')
						.getByRole('link', { name: 'About', exact: true })
						.click();
				} else {
					await expect(nav.locator('.desktop-menu a[aria-current="page"]')).toHaveText('Software');
					await nav
						.locator('.desktop-menu')
						.getByRole('link', { name: 'About', exact: true })
						.click();
				}
				await expect(page).toHaveURL(/\/en\/about$/);
				await expect(page.getByRole('heading', { level: 1 })).toHaveText('I’m Laurid Bergjohann.');
			});
		}
	});
}

test('compact settings support keyboard dismissal, theme changes and resizing', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/en');
	const settings = page.locator('.ps-navigation .settings > summary');
	const panel = page.locator('.ps-navigation .settings-panel');
	await expect(page.locator('[data-header-appearance] button').first()).toBeEnabled();
	await settings.focus();
	await page.keyboard.press('Enter');
	await expect(panel).toBeVisible();
	await panel.getByRole('button', { name: 'Dark', exact: true }).click();
	await expect(page.locator('.ps-shell')).toHaveAttribute('data-ps-theme', 'dark');
	await expect(page.locator('.spatial-hero .poster')).toHaveCSS(
		'background-image',
		/night-tall\.webp/
	);
	await expect(panel).toBeHidden();
	await expect(settings).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(panel).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(panel).toBeHidden();
	await expect(settings).toBeFocused();
	await settings.click();
	// The new desk heading is behind the open settings popover. Click the empty floor below it.
	await page.mouse.click(180, 700);
	await expect(panel).toBeHidden();
	await settings.click();
	await page.setViewportSize({ width: 1800, height: 1000 });
	await expect(page.locator('.ps-navigation .settings')).not.toHaveAttribute('open');
	await expect(
		page.locator('.satellite.right').getByRole('button', { name: 'Dark', exact: true })
	).toHaveAttribute('aria-pressed', 'true');
});
