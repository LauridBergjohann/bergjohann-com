import { rss } from '#lib/server/discovery.js';
import { isLocale } from '#lib/i18n/locale.js';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ params }) => {
	if (!isLocale(params.lang)) error(404);
	return new Response(rss(params.lang), {
		headers: {
			'content-type': 'application/rss+xml; charset=utf-8',
			'content-language': params.lang
		}
	});
};
