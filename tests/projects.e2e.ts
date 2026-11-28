import { expect, test } from '@playwright/test';

for (const locale of ['en', 'de'] as const) {
	test('project cards, resources, references and timeline in ' + locale, async ({ page }) => {
		const projects = locale === 'en' ? 'projects' : 'projekte';
		await page.goto('/' + locale + '/' + projects);
		await expect(page.locator('#project-library .ps-card')).toHaveCount(2);
		for (const id of ['page-sections', 'spatial-elements']) {
			await page
				.locator('#project-library a[href="/' + locale + '/' + projects + '/' + id + '"]')
				.first()
				.click();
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
			await page.goto('/' + locale + '/' + projects);
		}
		await page.goto('/' + locale);
		await expect(page.locator('#references .ps-feature')).toHaveCount(7);
		await expect(page.locator('#references')).toContainText(
			locale === 'en' ? 'obsessed with Spatial Elements' : 'engagiert in Spatial Elements'
		);
		await page
			.locator('#references')
			.screenshot({ path: test.info().outputPath('references.png') });
		await page.goto('/' + locale + '/' + (locale === 'en' ? 'about' : 'ueber-mich'));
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
