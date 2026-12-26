import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { modelCollection, modelDetail } from './data/models.js';
import { searchPages } from './search.js';
import { locales, pathFor } from '#lib/i18n/locale.js';

describe('Brick design API', () => {
	for (const locale of locales) {
		it('links each hero, card and related model in ' + locale, () => {
			const { models, list, scene } = modelCollection(locale);
			expect(models).toHaveLength(6);
			const hrefs = models.map((m) => m.href);
			expect(list.map((m) => m.href)).toEqual(hrefs);
			expect(scene.placements.map((p) => p.object.href)).toEqual(hrefs);
			for (const summary of models) {
				const model = modelDetail(summary.id, locale)!;
				expect(model.name).toBe(summary.name);
				expect(model.href).toBe(pathFor(locale, model.slugs[locale]));
				expect(model.element.breadcrumbs?.at(-1)?.label).toBe(model.name);
				expect(
					model.related.every((item) => item.href !== model.href && hrefs.includes(item.href))
				).toBe(true);
				expect(searchPages(locale, model.name).models[0]?.href).toBe(model.href);
				expect(JSON.stringify(model)).not.toContain('/showcase/playground/');
			}
		});
	}
	it('lets the hero choose the authored GLB level and keeps the original detail geometry', () => {
		const { scene } = modelCollection('de');
		for (const { object } of scene.placements) {
			const geometry = object.geometry!;
			expect(geometry.heroLod).toBe('auto');
			expect(geometry.low).not.toEqual(geometry.high);
			expect(geometry.preview).toMatchObject({ url: expect.stringMatching(/-scene\.glb$/) });
			const full = modelDetail(object.id, 'de')!.element.geometry!;
			expect(full.heroLod).toBeUndefined();
			expect(full.high).toEqual(geometry.high);
		}
	});
	it('keeps build steps and part counts in sync across locales and downloads', () => {
		for (const item of modelCollection('de').models) {
			const de = modelDetail(item.id, 'de')!,
				en = modelDetail(item.id, 'en')!;
			expect(de.name).not.toBe(en.name);
			expect(de.editorial.headline).not.toBe(en.editorial.headline);
			expect(de.element.geometry).toEqual(en.element.geometry);
			expect(de.downloads).toEqual(en.downloads);
			for (const file of [de.inventory, de.image, de.geometry, ...Object.values(de.downloads)])
				expect(existsSync('static' + file), file).toBe(true);
			const { definition, rows } = JSON.parse(readFileSync('static' + de.inventory, 'utf8'));
			expect(definition.assemblySteps).toHaveLength(de.steps);
			expect(
				rows.reduce((sum: number, row: { quantity: number }) => sum + row.quantity, 0)
			).toEqual(de.bricks);
			expect(existsSync('static' + definition.geometry.url)).toBe(true);
		}
	});
	it('rejects unknown builds', () => expect(modelDetail('unlisted', 'de')).toBeUndefined());
});
