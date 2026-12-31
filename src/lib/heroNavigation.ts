import { createHeroResolver, type SpatialScene } from '@spatial-elements/sveltekit';
import { pathFor, type Locale } from './i18n/locale.js';

type Source = Pick<URL, 'origin' | 'pathname'>;
const careerPath = (locale: Locale) =>
	pathFor(locale, locale === 'de' ? 'ueber-mich/werdegang' : 'about/career');

// Only intercept scrolling when the destination also mounts SpatialLayout.
// The content catch-all serves both spatial and ordinary editorial pages.
export function retainsStage(url: URL, routeId: string | null) {
	const locale = url.pathname.startsWith('/en/') ? 'en' : 'de';
	return (
		routeId === '/[lang=locale]' ||
		!!routeId?.includes('/[making=making]') ||
		!!routeId?.includes('/[workshop=workshop]') ||
		url.pathname === careerPath(locale) ||
		url.pathname === pathFor(locale, 'software')
	);
}

export function heroNavigation(locale: Locale, current: () => Source) {
	const desk = pathFor(locale);
	const bench = pathFor(locale, locale === 'de' ? 'modellbau' : 'model-making');
	const garage = pathFor(locale, locale === 'de' ? 'werkstatt' : 'workshop');
	const career = careerPath(locale);
	const bricks = bench + '/brick-design';

	// Other header links use the regular crossfade. There is deliberately no
	// shared object between the garage and the model bench.
	function connected(from: Source, to: URL) {
		if (from.origin !== to.origin || to.hash || from.pathname === to.pathname) return false;
		const pair = [from.pathname, to.pathname];
		return pair.includes(desk)
			? pair.some((path) => [bench, garage, bricks, career].includes(path))
			: pair.includes(bench) && pair.includes(bricks);
	}

	return createHeroResolver({
		accepts: (url) => connected(current(), url),
		scene: (data) => (data.locale === locale ? (data.scene as SpatialScene | undefined) : undefined)
	});
}
