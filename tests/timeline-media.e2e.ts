import { expect, test } from '@playwright/test';

for (const locale of ['de', 'en'] as const) {
	const german = locale === 'de';
	const career = german ? '/de/ueber-mich/werdegang' : '/en/about/career';
	const publications = german ? '/de/ueber-mich/veroeffentlichungen' : '/en/about/publications';
	const id = 'publication-ix-2013-08-leap-motion';

	test.describe(`timeline documents in ${locale}`, () => {
		test.use({
			viewport: { width: german ? 1440 : 390, height: 900 },
			hasTouch: !german,
			colorScheme: german ? 'light' : 'dark'
		});

		test('the iX preview opens its publication by keyboard or touch', async ({ page }) => {
			const images: string[] = [];
			page.on('request', (request) => {
				const path = new URL(request.url()).pathname;
				if (path.startsWith('/images/publications/')) images.push(path);
			});
			await page.goto(career);
			const timeline = page.locator('#journey .ps-timeline[data-enhanced="true"]');
			await timeline.getByRole('slider').fill('0');
			await expect(timeline).toHaveAttribute('data-fit', 'true');
			expect(images).toEqual([]);
			const entry = timeline.locator('[data-event="work-heise"], [data-cluster*="work-heise"]');
			await entry.click();
			const popup = timeline.getByRole('dialog');
			if (await entry.getAttribute('data-cluster'))
				await popup.locator('[data-key*="work-heise"]').click();
			const preview = popup.locator('a.ps-document-preview');
			await expect(preview).toHaveAccessibleName(/Sprung nach vorn/);
			await expect(preview).toHaveAttribute('href', `${publications}/#${id}`);
			await expect(preview.locator('[data-mode="enter"] img')).toHaveCount(3);
			await expect(popup.locator('a[href$="#publication-ct-hacks-2012-03-sphero"]')).toHaveCount(1);
			if (german) {
				await page.keyboard.press('Tab');
				await expect(preview).toBeFocused();
				await page.keyboard.press('Enter');
			} else await preview.tap();

			await expect(page).toHaveURL(new RegExp(`${publications}/?#${id}$`));
			const target = page.locator('#' + id);
			await expect(target.locator('[data-mode="scroll"]')).toHaveCount(1);
			await expect(target.locator('h2')).toBeInViewport({ ratio: 1 });
			await expect
				.poll(() =>
					target.evaluate((el) => {
						const top = el.getBoundingClientRect().top;
						const header = document.querySelector('.ps-navigation')!.getBoundingClientRect();
						return top >= header.bottom && top < header.bottom + 50;
					})
				)
				.toBe(true);
			await page.goBack();
			await expect(timeline).toBeVisible();
		});
	});
}
