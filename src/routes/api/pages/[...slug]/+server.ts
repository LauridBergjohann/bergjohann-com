import { error, json } from '@sveltejs/kit';
import { resolvePage } from '#lib/server/content.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ params, url }) => {
	const locale = apiLocale(url);
	const slug = params.slug ?? '';
	const preview = import.meta.env.DEV && url.searchParams.get('preview') === '1';
	const page = resolvePage(locale, slug, preview);
	if (!page) error(404, locale === 'de' ? 'Seite nicht gefunden' : 'Page not found');
	const headers = contentHeaders(locale);
	if (preview) headers['cache-control'] = 'private, no-store';
	return json(page, { headers });
};
