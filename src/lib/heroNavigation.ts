import { preloadData } from '$app/navigation';
import type { HeroResolver, HeroTransitionEvent } from '@spatial-elements/sveltekit';
import { pathFor, type Locale } from './i18n/locale.js';

type Source = Pick<URL, 'origin' | 'pathname'>;
export function heroNavigation(locale: Locale, current: () => Source) {
	const desk = pathFor(locale);
	const bench = pathFor(locale, locale === 'de' ? 'modellbau' : 'model-making');
	const garage = pathFor(locale, locale === 'de' ? 'werkstatt' : 'workshop');
	const career = pathFor(locale, locale === 'de' ? 'ueber-mich/werdegang' : 'about/career');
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

	const resolveHero: HeroResolver = async (url, signal) => {
		if (!connected(current(), url) || signal.aborted) return;
		// Kit reuses the loaded page on navigation. Its request is shared with the
		// router, so abandoning a hover only discards the result for this stage.
		const result = await preloadData(url.pathname + url.search);
		if (
			!signal.aborted &&
			result.type === 'loaded' &&
			result.status === 200 &&
			result.data.locale === locale
		)
			return result.data.scene;
	};

	let reserved: string | undefined;
	function onHeroTransition(event: HeroTransitionEvent) {
		reserved =
			(event.phase === 'resolving' || event.phase === 'start') && connected(event.from, event.to)
				? event.to.href
				: undefined;
	}

	return { resolveHero, onHeroTransition, owns: (url: URL) => reserved === url.href };
}
