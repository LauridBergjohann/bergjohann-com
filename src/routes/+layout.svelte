<script lang="ts">
	import '../app.css';
	import * as spatial from '@spatial-elements/sveltekit';
	import { heroNavigation } from '#lib/heroNavigation.js';
	import SpatialLayout from '#lib/components/SpatialLayout.svelte';
	import PageSectionsTheme from '#lib/components/content/PageSectionsTheme.svelte';
	import BlogPanorama from '#lib/components/content/BlogPanorama.svelte';
	import Header from '#lib/components/header/Header.svelte';
	import Footer from '#lib/components/footer/Footer.svelte';
	import { page } from '$app/state';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import type { LayoutProps } from './$types';
	let { children, data }: LayoutProps = $props();
	const heroes = $derived(heroNavigation(data.locale, () => page.url));
	const slugs = $derived(page.data.slugs ?? { en: '', de: '' });

	// Keep the renderer alive while travelling between spatial scenes.
	const brand = $derived(
		page.route.id === '/[lang=locale]' ||
			page.data.scene?.id === 'career' ||
			page.data.content?.id === 'projects'
			? 'home'
			: page.route.id?.includes('/[making=making]')
				? 'bricks'
				: page.route.id?.includes('/[workshop=workshop]')
					? 'workshop'
					: undefined
	);
	// Switch directly between the model bench and the garage, in either language.
	const directSwitch = new Set([
		'/[lang=locale]/[making=making]',
		'/[lang=locale]/[workshop=workshop]'
	]);
	// The linked package can hand the outgoing document to the newly mounted Stage.
	const returnToSpatial: typeof spatial extends { returnToSpatial: infer T }
		? T
		: (navigation: unknown, options: unknown) => boolean =
		Reflect.get(spatial, 'returnToSpatial') ?? (() => false);
	onNavigate((navigation) => {
		const content = page.data.content;
		if (
			navigation.to?.route.id === '/[lang=locale]' &&
			(content?.magazine || content?.id === 'hobbies')
		) {
			const layers = Array.from(
				document.querySelectorAll<HTMLElement>('.panorama, main.site-content-page, footer')
			);
			const panel = document.querySelector<HTMLElement>(
				'[data-spatial-html-target="blog-overview"]'
			);
			const images = Array.from(
				document.querySelectorAll<HTMLImageElement>(
					'#hobbies-sailing img, #hobbies-cycling img, #hobbies-aviation img'
				)
			);
			if (returnToSpatial(navigation, { layers, panel, images })) return;
		}
		if (
			navigation.type !== 'link' ||
			!navigation.to ||
			(page.route.id === '/[lang=locale]' &&
				document.querySelector<HTMLAnchorElement>('[data-portal-trigger]')?.pathname ===
					navigation.to.url.pathname) ||
			(page.data.content?.id === 'projects' && navigation.to.route.id === '/[lang=locale]') ||
			(directSwitch.has(navigation.from?.route.id ?? '') &&
				directSwitch.has(navigation.to.route.id ?? '')) ||
			!(navigation.event.target instanceof Element) ||
			!navigation.event.target.closest('.site-header a') ||
			navigation.from?.url.pathname === navigation.to.url.pathname ||
			!document.startViewTransition ||
			matchMedia('(prefers-reduced-motion: reduce)').matches ||
			heroes.owns(navigation.to.url)
		)
			return;

		return new Promise<void>((resolve) => {
			const fade = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			// A second navigation can skip the snapshot before it is ready.
			void fade.ready.catch(resolve);
			void fade.finished.catch(resolve);
		});
	});
	// The spatial stage takes over scrolling but unmounts before restoring a
	// fragment on a regular page. Finish that handoff for the three desk photos.
	afterNavigate(({ from, to, type }) => {
		if (type !== 'link' || from?.route.id !== '/[lang=locale]') return;
		const hash = to?.url.hash;
		if (!hash?.startsWith('#hobbies-')) return;
		document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
	});
</script>

<PageSectionsTheme messages={data.messages.components}>
	{#if brand}
		<SpatialLayout
			{data}
			{brand}
			{children}
			resolveHero={heroes.resolveHero}
			onHeroTransition={heroes.onHeroTransition}
		/>
	{:else}
		{#if page.data.content?.magazine}<BlogPanorama />{/if}
		<Header
			currentPath={page.url.pathname}
			navigation={data.navigation}
			locale={data.locale}
			messages={data.messages}
			{slugs}
		/>
		{@render children()}
		<Footer messages={data.messages} />
	{/if}
</PageSectionsTheme>
