import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
	test.describe('header with JavaScript ' + javaScriptEnabled, () => {
		test.use({ javaScriptEnabled });
		test('header and satellites dock at the viewport edge', async ({ page }) => {
			await page.setViewportSize({ width: 1920, height: 1080 });
			await page.goto('/en');
			const controls = [
				page.locator('.ps-navigation > .header'),
				page.locator('[data-header-language]:visible'),
				page.locator('[data-header-appearance]:visible')
			];
			const initial = await Promise.all(controls.map((control) => control.boundingBox()));
			await expect(page.locator('.ps-header')).toHaveAttribute('data-scroll', 'fixed');
			expect(
				Math.abs(initial[1]!.y + initial[1]!.height / 2 - initial[0]!.y - initial[0]!.height / 2)
			).toBeLessThanOrEqual(2);
			for (const amount of [16, 28, 80, 140, 300, 0]) {
				await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), amount);
				await expect.poll(() => page.evaluate(() => scrollY)).toBe(amount);
				for (const [index, control] of controls.entries())
					await expect
						.poll(async () => (await control.boundingBox())!.y)
						.toBeCloseTo(Math.max(0, initial[index]!.y - amount), 1);
			}
		});
		for (const kind of ['settings', 'menu', 'search']) {
			test(
				kind + ' remains usable and enhanced popups close on document scroll',
				async ({ page }) => {
					await page.setViewportSize({ width: 390, height: 844 });
					await page.goto('/en');
					if (javaScriptEnabled)
						await expect(page.locator('[data-header-appearance] button').first()).toBeEnabled();
					const trigger = page.locator(
						kind === 'settings'
							? '.settings > summary'
							: kind === 'menu'
								? '.mobile-menu > summary'
								: '.mobile-search > summary'
					);
					const panel = page.locator(
						kind === 'settings'
							? '.settings-panel'
							: kind === 'menu'
								? '.mobile-panel'
								: '#mobile-search'
					);
					await trigger.click();
					await expect(panel).toBeVisible();
					const box = (await panel.boundingBox())!;
					expect(box.x).toBeGreaterThanOrEqual(0);
					expect(box.x + box.width).toBeLessThanOrEqual(390);
					if (kind !== 'settings') await expect(panel.locator('.ps-popup-close')).toHaveCount(0);
					await page.evaluate(() => scrollTo({ top: 140, behavior: 'instant' }));
					if (javaScriptEnabled) await expect(panel).toBeHidden();
					else await expect(panel).toBeVisible();
				}
			);
		}
	});
}
