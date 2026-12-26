import type { PageLoad } from './$types';
import type { BrickCollection } from '#lib/server/data/models.js';
import { error } from '@sveltejs/kit';
import { withDeskBricks } from '#lib/home.js';
import { pathFor } from '#lib/i18n/locale.js';
export const load: PageLoad = async ({ fetch, parent }) => {
	const { locale, messages } = await parent();
	const response = await fetch('/api/models?lang=' + locale);
	if (!response.ok) error(502, messages.error.failed);
	const collection: BrickCollection = await response.json();
	return {
		...collection,
		scene: withDeskBricks(collection.scene),
		canonical: pathFor(locale, collection.slugs[locale])
	};
};
