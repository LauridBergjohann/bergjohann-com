<script lang="ts">
	import '../app.css';
	import { returnToSpatial, spatialNavigationKind } from '@spatial-elements/sveltekit';
	import { blogTransition } from '#lib/blogTransition.js';
	import { heroNavigation } from '#lib/heroNavigation.js';
	import SpatialLayout from '#lib/components/SpatialLayout.svelte';
	import PageSectionsTheme from '#lib/components/content/PageSectionsTheme.svelte';
	import BlogPanorama from '#lib/components/content/BlogPanorama.svelte';
	import Header from '#lib/components/header/Header.svelte';
	import Footer from '#lib/components/footer/Footer.svelte';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import type { LayoutProps } from './$types';
	let { children, data }: LayoutProps = $props();
	const resolveHero = $derived(heroNavigation(data.locale, () => page.url));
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
	onNavigate((navigation) => {
		if (spatialNavigationKind(navigation)) return;
		const content = page.data.content;
		const blog = blogTransition(navigation, content);
		if (blog) return blog;
		if (
			navigation.to?.route.id === '/[lang=locale]' &&
			(content?.magazine || content?.article || content?.id === 'hobbies') &&
			returnToSpatial(navigation)
		)
			return;
		if (
			navigation.type !== 'link' ||
			!navigation.to ||
			(directSwitch.has(navigation.from?.route.id ?? '') &&
				directSwitch.has(navigation.to.route.id ?? '')) ||
			!(navigation.event.target instanceof Element) ||
			!navigation.event.target.closest('.site-header a') ||
			navigation.from?.url.pathname === navigation.to.url.pathname ||
			!document.startViewTransition ||
			matchMedia('(prefers-reduced-motion: reduce)').matches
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
</script>

<PageSectionsTheme messages={data.messages} locale={data.locale}>
	{#if brand}
		<SpatialLayout {data} {brand} {children} {resolveHero} />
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
