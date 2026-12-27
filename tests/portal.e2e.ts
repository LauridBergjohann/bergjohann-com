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
		await expect
			.poll(async () => {
				const intro = await page.locator('.software-intro').boundingBox();
				return (await item.boundingBox())!.y - intro!.y - intro!.height;
			})
			.toBeGreaterThan(0);
	});

	test('the same editor crosses the display and docks again on Back', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/de?stage-test=1');
		const link = page.locator('[data-portal-trigger]');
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
		await step(0.37);
		await link.focus();
		await page.keyboard.press('Enter');
		await expect(overlay).toHaveAttribute('data-progress', '0.37000');
		await expect(page.locator('[data-portal-room] canvas')).toHaveCSS('object-fit', 'fill');
		await expect(overlay.locator('[data-portal-item]')).toBeInViewport({ ratio: 0.99 });
		await step(0.67);
		await expect(overlay).toHaveAttribute('data-progress', '0.67000');
		const rect = await overlay.locator('[data-portal-item]').boundingBox();
		await step(0.67, true);
		await expect(overlay).toHaveAttribute('data-side', 'hero', { timeout: 20000 });
		expect(await overlay.locator('[data-portal-item]').boundingBox()).toEqual(rect);
		const crop = () =>
			page.locator('[data-spatial-backdrop] [data-backdrop-frame]').evaluate((frame) => {
				const { x, y, width } = frame.getBoundingClientRect();
				return [x, y, width];
			});
		const display = await crop();
		await step(0.835);
		await expect(overlay).toHaveAttribute('data-progress', '0.83500');
		const halfway = await crop();
		await step(1);
		await expect(overlay).toHaveCount(0);
		await expect(page).toHaveURL('/de/software');
		await expect(page.locator('[data-portal-item]')).toHaveCount(1);
		// Resizing the hero must not replace the interpolated crop with a new cover.
		const final = await crop();
		halfway.forEach((value, i) => expect(value).toBeCloseTo((display[i] + final[i]) / 2, 1));
		await step(0.4);
		const history = page.goBack();
		await expect(overlay).toHaveAttribute('data-portal-flight', 'return');
		await expect(overlay).toHaveAttribute('data-side', 'room', { timeout: 30000 });
		await expect(page.locator('[data-portal-room] canvas')).toHaveCSS('object-fit', 'fill');
		await step(0);
		await history;
		await expect(overlay).toHaveCount(0);
		await expect(link).toBeVisible();
		await expect(page.locator('[data-spatial-surface]')).toHaveCount(2);
	});
});
