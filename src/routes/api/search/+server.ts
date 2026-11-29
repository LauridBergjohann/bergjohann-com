import { json } from '@sveltejs/kit';
import { searchPages } from '#lib/server/search.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ url }) => {
	const locale = apiLocale(url);
	return json(searchPages(locale, url.searchParams.get('q') ?? ''), {
		headers: contentHeaders(locale)
	});
};
