import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';
export const load: LayoutLoad = async ({ parent, params }) => {
	const { locale, messages } = await parent();
	if (params.making !== (locale === 'de' ? 'modellbau' : 'model-making'))
		error(404, messages.error.notFound);
};
