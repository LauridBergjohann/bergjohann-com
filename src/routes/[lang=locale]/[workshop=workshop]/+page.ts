import type { PageLoad } from './$types';
import { workshop } from '#lib/workshop.js';
import { pathFor } from '#lib/i18n/locale.js';
export const load: PageLoad = async ({ parent }) => {
	const { locale, room, bus } = await parent();
	const { title, slug, slugs, description } = room;
	return {
		...workshop(locale, room, bus),
		title,
		slugs,
		description,
		canonical: pathFor(locale, slug)
	};
};
