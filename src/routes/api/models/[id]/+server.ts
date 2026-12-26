import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { modelDetail, modelSummaries } from '#lib/server/data/models.js';
import { apiLocale, contentHeaders } from '#lib/server/api-locale.js';

export const GET: RequestHandler = ({ params, url }) => {
	const locale = apiLocale(url),
		headers = contentHeaders(locale);
	if (url.searchParams.has('exists')) {
		const exists = modelSummaries(locale).some((m) => m.id === params.id);
		return json({ exists }, { status: exists ? 200 : 404, headers });
	}
	const data = modelDetail(params.id, locale);
	if (!data) error(404, locale === 'de' ? 'Modell nicht gefunden' : 'Model not found');
	return json(data, { headers });
};
