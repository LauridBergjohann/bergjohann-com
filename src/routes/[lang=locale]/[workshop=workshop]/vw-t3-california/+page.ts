import type { PageLoad } from './$types';
import { pathFor } from '#lib/i18n/locale.js';
export const load: PageLoad = async ({ parent }) => {
	const { locale, bus } = await parent();
	const { title, slug, slugs, description } = bus;
	return { title, slugs, description, canonical: pathFor(locale, slug) };
};
