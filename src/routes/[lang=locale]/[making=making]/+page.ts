import type { PageLoad } from './$types';
import type { BrickCollection } from '#lib/server/data/models.js';
import type { ContentPage } from '#lib/api/content.js';
import { error } from '@sveltejs/kit';
import { pathFor } from '#lib/i18n/locale.js';
import { workbenchScene } from '#lib/workbench.js';

export const load: PageLoad = async ({ fetch, params, parent }) => {
	const { locale, messages } = await parent();
	const [page, models] = await Promise.all([
		fetch('/api/pages/' + params.making + '?lang=' + locale),
		fetch('/api/models?lang=' + locale)
	]);
	if (!page.ok || !models.ok) error(502, messages.error.failed);
	const content: ContentPage = await page.json();
	const { scene: bricks }: BrickCollection = await models.json();
	const { title, description, slugs } = content;
	const canonical = pathFor(locale, content.slug);
	const grid = content.sections.find((section) => section.type === 'cardGrid');
	if (!grid) error(502, messages.error.failed);
	const workbench = workbenchScene(title, canonical, grid.list, bricks);
	const cards = grid.list.map((item) =>
		item.id === 'brick-design'
			? { ...bricks, description: item.description }
			: {
					id: item.id!,
					title: item.title,
					href: item.href!,
					eyebrow: '',
					description: item.description,
					fallbackImage: item.image?.src,
					features: []
				}
	);
	return { title, description, slugs, canonical, grid, scene: workbench, cards };
};
