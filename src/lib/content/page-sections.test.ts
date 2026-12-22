import type { SectionData } from '@page-sections/core';
import { describe, expect, it } from 'vitest';
import { getPages, getPage } from '#lib/server/content.js';
import { getSite } from '#lib/server/site.js';
import { searchPages } from '#lib/server/search.js';

function allSections(sections: SectionData[]): SectionData[] {
	return sections.flatMap((section) => [
		section,
		...(section.type === 'grid'
			? section.blocks.flatMap((block) => allSections(block.sections))
			: [])
	]);
}

describe('Page Sections content contract', () => {
	it('serves and indexes about subpages with independently chosen opening sections', () => {
		const pages = [
			{
				id: 'career',
				en: 'about/career',
				de: 'ueber-mich/werdegang',
				title: { en: 'Career', de: 'Werdegang' },
				firstSection: 'timeline',
				image: '/images/career/journey-first-websites-placeholder.webp'
			},
			{
				id: 'publications',
				en: 'about/publications',
				de: 'ueber-mich/veroeffentlichungen',
				title: { en: 'Publications', de: 'Veröffentlichungen' },
				firstSection: 'richText',
				image: '/images/publications/pages/master-thesis-2014-webgl-automation/page-01.webp'
			},
			{
				id: 'hobbies',
				en: 'about/hobbies',
				de: 'ueber-mich/hobbies',
				title: { en: 'Hobbies and Interests', de: 'Hobbies und Interessen' },
				firstSection: 'hero',
				image: '/images/hobbies/sailing.webp'
			}
		];
		for (const locale of ['en', 'de'] as const) {
			const navigation = getSite(locale).navigation.find((item) => item.id === 'about');
			for (const expected of pages) {
				const page = getPage(locale, expected[locale])!;
				expect(page.title).toBe(expected.title[locale]);
				expect(page.sections[0].type).toBe(expected.firstSection);
				expect(navigation?.children).toContainEqual(
					expect.objectContaining({
						id: expected.id,
						label: expected.title[locale],
						href: `/${locale}/${expected[locale]}`
					})
				);
				expect(searchPages(locale, page.title).pages).toContainEqual(
					expect.objectContaining({
						id: expected.id,
						href: `/${locale}/${expected[locale]}`,
						image: expected.image
					})
				);
			}
		}
	});
	it('indexes cards, nested text and structured contact details in both languages', () => {
		for (const locale of ['en', 'de'] as const) {
			for (const query of ['THREE.JS', 'SvelteKit', 'Page Sections'])
				expect(searchPages(locale, query).pages.map((page) => page.id)).toContain('home');
			expect(searchPages(locale, 'info@bergjohann.com').pages.map((page) => page.id)).toEqual(
				expect.arrayContaining(['privacy', 'imprint'])
			);
		}
	});
	it('serves package models directly with unique identities and a single page heading', () => {
		for (const locale of ['en', 'de'] as const)
			for (const page of getPages(locale)) {
				expect(page).not.toHaveProperty('hero');
				const sections = allSections(page.sections);
				expect(new Set(sections.map((section) => section.id)).size).toBe(sections.length);
				for (const section of sections) {
					expect(section.title.trim()).not.toBe('');
					expect([
						'heading',
						'hero',
						'mediaText',
						'richText',
						'panel',
						'grid',
						'cardGrid',
						'carousel',
						'code',
						'features',
						'image',
						'video',
						'videoChapters',
						'timeline'
					]).toContain(section.type);
					if (section.background) expect(typeof section.background).toBe('object');
				}
				expect(sections.filter((section) => section.headingLevel === 1)).toHaveLength(1);
			}
	});
	it('preserves localized hero actions and card images in the package model', () => {
		expect(
			getPage('de', '')
				?.sections.find((section) => section.type === 'hero')
				?.actions?.map((action) => action.href)
		).toEqual(['/de/software', '/de/ueber-mich']);
		const cards = getPage('de', 'sektionen')!.sections.find(
			(section) => section.type === 'cardGrid'
		);
		if (cards?.type !== 'cardGrid') throw new Error('Missing card grid');
		expect(cards.list.map((card) => card.href)).toEqual(['/de/software', '/de/werkstatt']);
		expect(cards.list[0].subtitle).toBe('Das ist Karte 1');
		expect(cards.mediaAspect).toBe('3/2');
		expect(cards.mediaFit).toBe('contain');
	});
	it('keeps navigation labels distinct from visible headlines and legal text structured', () => {
		const section = getPage('en', '')!.sections[1];
		expect(section.title).toBe('Projects');
		expect(section.headline).toBe('Tools I’m building.');
		const legal = getPage('en', 'privacy')!.sections[1];
		expect(legal.type).toBe('richText');
		if (legal.type !== 'richText') throw new Error('Missing legal blocks');
		expect(legal.blocks?.some((block) => block.type === 'address')).toBe(true);
	});
	it('serves menu items with stable ids and localized destinations', () => {
		const english = getSite('en').navigation;
		const german = getSite('de').navigation;
		expect(german.map((item) => item.label)).toEqual([
			'Blog',
			'Software',
			'Modellbau',
			'Werkstatt',
			'Über mich'
		]);
		expect(german.slice(1, 4).map((item) => item.children?.map((child) => child.label))).toEqual([
			['Page Sections', 'Spatial Elements', 'b-different.games'],
			['Brick-Design', 'Fahrzeuge', 'Schiffe', 'Modellwelt'],
			['VW T3 California']
		]);
		expect(english.map((item) => item.id)).toEqual(german.map((item) => item.id));
		expect(new Set(english.map((item) => item.id)).size).toBe(english.length);
		expect(german.every((item) => item.href?.startsWith('/de/'))).toBe(true);
	});
});
