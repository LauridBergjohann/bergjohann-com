import { expect, test } from '@playwright/test';

for (const width of [390, 1800]) {
	test(
		'shared search popup supports API results, keyboard navigation and dismissal at ' + width,
		async ({ page }) => {
			await page.setViewportSize({ width, height: 1000 });
			await page.goto('/de');
			await expect(page.locator('[data-header-appearance] button').first()).toBeEnabled();
			await page.keyboard.press('Control+k');
			const input = page.locator('#q-' + (width < 1024 ? 'mobile' : 'desktop'));
			await expect(input).toBeFocused();
			await input.fill('Page Sections');
			await expect(page.getByRole('option', { name: 'Page Sections', exact: true })).toBeVisible();
			await expect(page.locator('#mobile-search .ps-popup-close')).toHaveCount(0);
			await page.keyboard.press('Escape');
			await expect(page.getByRole('listbox')).toHaveCount(0);
			await page.keyboard.press('Control+k');
			await input.fill('Page Sections');
			await expect(page.getByRole('option', { name: 'Page Sections', exact: true })).toBeVisible();
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await expect(page).toHaveURL(/\/de\/projekte\/page-sections$/);
			await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page Sections');
			await expect(page.getByRole('listbox')).toHaveCount(0);
			await expect(page.getByRole('navigation', { name: 'Brotkrumennavigation' })).toBeVisible();
		}
	);
}
