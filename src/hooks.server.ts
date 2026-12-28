import { publishedPosts } from '#lib/server/blog.js';
import type { Handle } from '@sveltejs/kit/hooks';
import { getMessages } from '#lib/server/data/ui.js';
import { translatePackageHtml } from '#lib/components/content/package-messages.js';
import { isLocale, languageFromHeader, pathFor } from '#lib/i18n/locale.js';
import { findPageBySlug } from '#lib/server/content.js';

const previousSlugs = new Map([
	['projects', 'software'],
	['projekte', 'software'],
	['projects/page-sections', 'software/page-sections'],
	['projekte/page-sections', 'software/page-sections'],
	['projects/spatial-elements', 'software/spatial-elements'],
	['projekte/spatial-elements', 'software/spatial-elements'],
	['workbench', 'workshop'],
	['werkbank', 'workshop'],
	['werkstatt/vw-t3-westfalia', 'workshop/vw-t3-california'],
	['workshop/vw-t3-westfalia', 'workshop/vw-t3-california']
]);

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	const first = pathname.split('/')[1];
	const localized = isLocale(first);
	const isDocument =
		!pathname.startsWith('/api/') &&
		pathname !== '/api' &&
		!pathname.startsWith('/_app/') &&
		!pathname.split('/').at(-1)?.includes('.');
	const slug = pathname.slice(localized ? first.length + 2 : 1).replace(/\/+$/, '');
	const replacement = previousSlugs.get(slug);
	if (localized && replacement && ['GET', 'HEAD'].includes(event.request.method)) {
		const page = findPageBySlug(replacement);
		if (page)
			return new Response(null, {
				status: 308,
				headers: { location: pathFor(first, page.slugs[first]) + event.url.search }
			});
	}
	if (!localized && isDocument && ['GET', 'HEAD'].includes(event.request.method)) {
		const locale = languageFromHeader(event.request.headers.get('accept-language'));
		const knownPage = findPageBySlug(replacement ?? slug);
		const targetSlug =
			knownPage?.slugs[locale] ??
			(slug.startsWith('blog/')
				? publishedPosts().find((p) => Object.values(p.slugs).includes(slug))?.slugs[locale]
				: undefined) ??
			(slug === 'search' || slug === 'suche' ? (locale === 'de' ? 'suche' : 'search') : slug);
		const target = new URL(event.url);
		target.pathname = pathFor(locale, targetSlug);
		target.searchParams.set('__language', 'auto');
		return new Response(null, {
			status: 307,
			headers: {
				location: target.pathname + target.search,
				vary: 'Accept-Language',
				'cache-control': 'private, no-store'
			}
		});
	}
	const locale = localized
		? first
		: languageFromHeader(event.request.headers.get('accept-language'));
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => {
			// Spatial Elements uses the base path for the detail breadcrumb.
			if (
				event.route.id?.includes('/[making=making]') ||
				event.route.id?.includes('/[workshop=workshop]')
			) {
				html = html
					.replace('<main ', '<main lang="' + locale + '" ')
					.replace(/(<li class="home[^"]*"><a href=")(?:\.\.\/)+(")/g, '$1/' + locale + '$2');
			}
			return translatePackageHtml(html.replace('%lang%', locale), getMessages(locale).components);
		}
	});
	if (localized) {
		response.headers.set('content-language', locale);
		// Automatic negotiation is per-browser; explicit localized URLs remain stable.
		if (event.url.searchParams.get('__language') === 'auto')
			response.headers.set('cache-control', 'private, no-store');
	}
	return response;
};
