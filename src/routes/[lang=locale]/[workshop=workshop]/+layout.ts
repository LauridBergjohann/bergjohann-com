import type { ContentPage } from '#lib/api/content.js';
import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
export const load: LayoutLoad = async ({ parent, params, fetch }) => {
	const { locale, messages } = await parent();
	if (params.workshop !== (locale === 'de' ? 'werkstatt' : 'workshop'))
		error(404, messages.error.notFound);
	const content = async (suffix: string): Promise<ContentPage> => {
		const response = await fetch('/api/pages/' + params.workshop + suffix + '?lang=' + locale);
		if (!response.ok) error(502, messages.error.failed);
		return response.json();
	};
	const [room, bus] = await Promise.all([content(''), content('/vw-t3-california')]);
	return { room, bus };
};
