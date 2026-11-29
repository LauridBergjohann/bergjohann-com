import { expect, test } from '@playwright/test';

for (const width of [390, 1920]) {
	for (const javaScriptEnabled of [false, true]) {
		test(`application header remains docked at ${width}px, JS=${javaScriptEnabled}`, async ({
			browser,
			baseURL
		}) => {
			const context = await browser.newContext({
				baseURL,
				javaScriptEnabled,
				viewport: { width, height: 900 }
			});
			const page = await context.newPage();
			try {
				for (const path of ['/en', '/de/ueber-mich']) {
					await page.goto(path);
					await expect(page.locator('.ps-header')).toHaveAttribute('data-scroll', 'fixed');
					const header = page.locator('.ps-header .header');
					await expect
						.poll(async () => Math.round((await header.boundingBox())!.y))
						.toBe(width < 1600 ? 0 : 16);
					await page.evaluate(() => scrollTo(0, 600));
					await expect.poll(async () => Math.round((await header.boundingBox())!.y)).toBe(0);
					await page.evaluate(() => scrollTo(0, 0));
					await expect
						.poll(async () => Math.round((await header.boundingBox())!.y))
						.toBe(width < 1600 ? 0 : 16);
				}
			} finally {
				await context.close();
			}
		});
	}
}
