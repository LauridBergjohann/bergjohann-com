import { expect, test } from '@playwright/test';

for (const [locale, base, first, steps] of [
	['de', '/de/modellbau/brick-design', 'Kleiner Polizei-Pickup', 'Bauanleitung'],
	['en', '/en/model-making/brick-design', 'Small Police Pickup Truck', 'Assembly instructions']
] as const) {
	test(
		'opens a ' + locale + ' model by keyboard and returns to the collection',
		async ({ page, request }) => {
			const response = await request.get('/api/models?lang=' + locale);
			expect(response.headers()['content-language']).toBe(locale);
			const collection = await response.json();
			expect(collection.models).toHaveLength(6);
			const path = base + '/brick-police-micro';
			const errors: string[] = [];
			page.on('pageerror', (err) => errors.push(err.message));
			await page.goto(base);
			const link = page.locator('a[href$="/brick-police-micro"]:visible').last();
			await link.focus();
			await page.keyboard.press('Enter');
			await expect(page).toHaveURL(path);
			await expect(page.getByRole('heading', { level: 1 })).toHaveText(first);
			await expect(page.getByRole('heading', { name: steps, exact: true })).toBeAttached();
			await expect(page.locator('a[download][href$=".pdf"]')).toHaveCount(1);
			await page.goBack();
			await expect(page).toHaveURL(base);
			await expect(link).toBeVisible();
			expect(errors).toEqual([]);
		}
	);
}

test('small screens retain the poster, PDF and parts list without JavaScript', async ({
	browser,
	baseURL
}) => {
	const page = await browser.newPage({
		baseURL,
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	try {
		await page.goto('/de/modellbau/brick-design/brick-volcano-atv');
		await expect(page.getByRole('img', { name: 'Bergjohann Geländewagen' })).toBeVisible();
		const pdf = page.locator('.ps-document-preview[download][href$=".pdf"]');
		await expect(pdf).toHaveCount(1);
		await expect(pdf).toHaveAccessibleName(/Bauanleitung als PDF herunterladen/);
		await pdf.focus();
		const downloading = page.waitForEvent('download');
		await page.keyboard.press('Enter');
		const download = await downloading;
		expect(download.suggestedFilename()).toMatch(/\.pdf$/);
		expect(await download.failure()).toBeNull();
		for (const ext of ['pdf', 'csv', 'xml']) {
			const url = await page
				.locator('a[download][href$=".' + ext + '"]')
				.first()
				.getAttribute('href');
			expect((await page.request.head(new URL(url!, page.url()).href)).ok()).toBe(true);
		}
		await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
			'href',
			/model-making\/brick-design\/brick-volcano-atv$/
		);
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
			true
		);
	} finally {
		await page.close();
	}
});

test('switches language on the same model', async ({ page }) => {
	await page.setViewportSize({ width: 1800, height: 1000 });
	await page.goto('/en/model-making/brick-design/brick-volcano-atv');
	await expect(page.locator('[data-header-appearance]:visible button').first()).toBeEnabled();
	const german = page.locator('[data-header-language]:visible a[href*="/de/"]');
	const target = '/de/modellbau/brick-design/brick-volcano-atv';
	await expect(german).toHaveJSProperty('href', new URL(target, page.url()).href);
	await german.click();
	await expect(page).toHaveURL(target);
	await expect(page.locator('html')).toHaveAttribute('lang', 'de');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Geländewagen');
});
