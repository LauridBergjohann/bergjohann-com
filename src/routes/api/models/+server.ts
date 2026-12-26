import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { modelCollection } from '#lib/server/data/models.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';
export const GET: RequestHandler = ({ url }) => {
	const locale = apiLocale(url);
	return json(modelCollection(locale), { headers: contentHeaders(locale) });
};
