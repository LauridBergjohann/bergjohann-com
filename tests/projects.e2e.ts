import { expect, test } from '@playwright/test';

for (const locale of ['en', 'de'] as const) {
	test('model cards, navigation icons and Zeewijk photos in ' + locale, async ({ page }) => {
		const de = locale === 'de';
		const models = de ? '/de/modellbau' : '/en/model-making';
		const world = models + (de ? '/modellwelt' : '/model-world');
		const ships = models + (de ? '/schiffe' : '/ships');
		const camper = (de ? '/de/werkstatt' : '/en/workshop') + '/vw-t3-california';
		await page.goto(models);
		for (const [href, icon] of [
			[models, 'ship'],
			[ships, 'anchor'],
			[world, 'train-front-tunnel'],
			[camper, 'bus']
		]) {
			await expect(page.locator(`.desktop-menu a[href="${href}"] svg.lucide-${icon}`)).toHaveCount(
				1
			);
		}
		const grid = page.locator('#model-topics');
		await expect(grid.locator('.ps-card')).toHaveCount(4);
		await expect(grid.locator('img[src="/assets/playground/hero/desktop.webp"]')).toHaveCount(1);
		await expect(grid.locator('img[src^="/images/model-making/"]')).toHaveCount(3);
		await grid.locator(`a[href="${world}"]`).click();
		await expect(page).toHaveURL(world);
		for (const name of ['bridges', 'rescue-station', 'beach']) {
			await expect(
				page.locator(`main img[src="/images/hobbies/zeewijk-${name}.webp"]`)
			).toHaveCount(1);
		}
	});

	test('project cards, resources, references and timeline in ' + locale, async ({ page }) => {
		const software = '/' + locale + '/software';
		await page.goto(software);
		await expect(page.locator('#project-library .ps-card')).toHaveCount(3);
		for (const id of ['page-sections', 'spatial-elements']) {
			await page.locator(`#project-library a[href="${software}/${id}"]`).first().click();
			await expect(page.getByRole('heading', { level: 1 })).toHaveText(
				id === 'page-sections' ? 'Page Sections' : 'Spatial Elements'
			);
			const links = page.locator('.ps-hero-section .ps-actions a');
			await expect(links).toHaveCount(3);
			await expect(links.nth(0)).toHaveAttribute('href', 'https://' + id + '.bergjohann.com/');
			await expect(links.nth(1)).toHaveAttribute(
				'href',
				id === 'page-sections'
					? 'https://www.npmjs.com/package/@page-sections/svelte'
					: 'https://www.npmjs.com/package/@spatial-elements/sveltekit'
			);
			await expect(links.nth(2)).toHaveAttribute(
				'href',
				'https://github.com/LauridBergjohann/' + id
			);
			if (id === 'page-sections') {
				const catalog = page.locator('#building-blocks .ps-card');
				await expect(catalog).toHaveCount(13);
				await expect(
					page.locator('#building-blocks a[href^="https://page-sections.bergjohann.com/sections/"]')
				).toHaveCount(13);
			} else {
				await expect(page.locator('#spatial-elements-hero video')).toHaveCount(1);
				await expect(
					page.locator('video[preload="none"][src*="/assets/features/reel-"]')
				).toHaveCount(3);
				await expect(page.locator('.ps-video-chapters button')).toHaveCount(15);
				await expect(page.locator('.ps-video-chapters button[aria-current="step"]')).toHaveCount(3);
				for (const guide of ['foundations', 'content-pages', 'detail-pages']) {
					await expect(
						page.locator(`a[href="https://spatial-elements.bergjohann.com/features/${guide}/"]`)
					).toBeVisible();
				}
			}
			await page.goto(software);
		}
		await page.locator(`#project-library a[href="${software}/b-different-games"]`).first().click();
		await expect(page.locator('#b-different-games-intro .ps-actions a')).toHaveAttribute(
			'href',
			'https://www.b-different.games/' + locale + '/'
		);
		await expect(page.locator('#birka-bieber .ps-actions a')).toHaveAttribute(
			'href',
			'https://birka-beaver.b-different.games/'
		);
		await page.goto('/' + locale);
		await expect(page.locator('#references .ps-feature')).toHaveCount(7);
		await expect(page.locator('#references')).toContainText('Spatial Elements');
		await page
			.locator('#references')
			.screenshot({ path: test.info().outputPath('references.png') });
		await page.goto(
			'/' + locale + '/' + (locale === 'en' ? 'about/career' : 'ueber-mich/werdegang')
		);
		// Wait for the stage to finish restoring the initial scroll position.
		await expect(
			page.locator('.spatial-hero canvas.loaded, [data-stage-state="fallback"]').first()
		).toBeVisible({ timeout: 45000 });
		const timeline = page.locator('#journey');
		await expect(timeline.locator('[data-enhanced="true"]')).toBeVisible();
		await expect(timeline.locator('.ps-timeline')).toHaveAttribute('data-stage-width', 'full');
		await timeline.getByRole('slider', { name: 'Zoom' }).fill('0');
		await expect(timeline.locator('[data-event="education-master"]')).toHaveAttribute(
			'data-lane',
			'0'
		);
		await expect(timeline.locator('[data-event="work-item-first"]')).toHaveAttribute(
			'data-lane',
			'0'
		);
		await expect(
			timeline.locator('[data-event="education-master"] svg.lucide-university')
		).toHaveCount(1);
		await expect(timeline.locator('[data-event="education-haspel"] svg.lucide-school')).toHaveCount(
			1
		);
		await expect(timeline.getByRole('slider', { name: 'Zoom' })).toBeVisible();
		const category = timeline
			.getByRole('group', { name: locale === 'en' ? 'Categories' : 'Kategorien', exact: true })
			.getByRole('button', { name: locale === 'en' ? 'Work' : 'Beruf', exact: true });
		// The stage translates its virtual viewport. Scroll the document before
		// clicking a chip outside the visible part of the timeline.
		await timeline.evaluate((section) =>
			window.scrollBy(0, section.getBoundingClientRect().top - 100)
		);
		await expect(category).toBeInViewport();
		await category.click();
		await expect(category).toHaveAttribute('aria-pressed', 'false');
		await expect(timeline.locator('[data-category="career"]')).toHaveCount(0);
		await category.click();
		await expect(category).toHaveAttribute('aria-pressed', 'true');
		await timeline.getByRole('slider', { name: 'Zoom' }).fill('0');
		await timeline.screenshot({ path: test.info().outputPath('timeline.png') });
		await timeline.locator('[data-event="work-item-first"]').click();
		const popup = timeline.locator('.ps-popup:visible');
		await expect(popup.locator('.ps-popup-title')).toContainText('item');
		await expect(popup.locator('.ps-prose')).not.toBeEmpty();
		await expect(
			popup.getByRole('button', { name: locale === 'en' ? 'Close' : 'Schließen', exact: true })
		).toBeVisible();
		await page.evaluate(() => scrollBy(0, 60));
		await expect(popup).toHaveCount(0);
	});
}

test('chapter links target the video timestamp without scripts', async ({ browser, baseURL }) => {
	const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
	try {
		await page.goto('/de/software/spatial-elements');
		await expect(page.locator('.ps-video-chapters a[href*=".mp4#t="]')).toHaveCount(15);
		await expect(page.locator('#building-blocks .ps-video-chapters a').nth(1)).toHaveAttribute(
			'href',
			/reel-foundations\.mp4#t=26$/
		);
	} finally {
		await page.close();
	}
});
