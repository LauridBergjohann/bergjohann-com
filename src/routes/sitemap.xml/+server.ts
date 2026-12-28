import { sitemap } from '#lib/server/discovery.js';
export const GET = () =>
	new Response(sitemap(), { headers: { 'content-type': 'application/xml; charset=utf-8' } });
