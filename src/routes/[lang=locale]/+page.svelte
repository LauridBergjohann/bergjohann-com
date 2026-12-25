<script lang="ts">
	import { Sections } from '@page-sections/svelte';
	import { ContentPage, SpatialHeroSection, spatialHeroFrom } from '@spatial-elements/sveltekit';
	import Features from '#lib/components/content/Features.svelte';
	import { untrack } from 'svelte';
	import { deskScene, withDeskBricks } from '#lib/home.js';
	import { preloadData } from '$app/navigation';
	import { garageScale, workshop } from '#lib/workshop.js';
	import type { SpatialScene } from '@spatial-elements/sveltekit';
	import type { PageData as WorkshopData } from './[workshop=workshop]/$types';
	import type { PageData as MakingData } from './[making=making]/$types';
	import type { PageData as BrickData } from './[making=making]/brick-design/$types';
	import { pathFor } from '#lib/i18n/locale.js';
	import type { PageProps } from './$types';
	let { data: routeData }: PageProps = $props();
	let data = $state.raw(untrack(() => routeData));
	$effect.pre(() => {
		if (routeData?.content) data = routeData;
	});

	const origin = 'https://bergjohann.com';
	const de = $derived(data.locale === 'de');
	const heading = $derived(data.content.sections[0]);
	const scene = $derived(deskScene(data.locale, heading.headline ?? data.title));
	const sections = $derived(data.content.sections.slice(1));
	// Resolve the route descriptors without blocking the desk. Spatial Hero then
	// prepares the corresponding GPU assets on pointer hover or keyboard focus.
	let making = $state.raw<MakingData>();
	let garage = $state.raw<WorkshopData>();
	let collection = $state.raw<BrickData>();
	$effect(() => {
		if (!navigator.gpu || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const url = (id: string) => scene.placements.find((p) => p.id === id)!.href!;
		let active = true;
		void preloadData(url('california'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					garage = result.data as WorkshopData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		void preloadData(url('transmitter'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					making = result.data as MakingData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		void preloadData(url('bricks'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					collection = result.data as BrickData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		return () => {
			active = false;
		};
	});
	const destinations = $derived.by(() => {
		const targets: SpatialScene[] = [];
		if (garage?.locale === data.locale)
			targets.push(workshop(data.locale, garage.room, garage.bus, garageScale()).scene);
		if (making?.locale === data.locale) targets.push(making.workbench);
		if (collection?.locale === data.locale) targets.push(withDeskBricks(collection.scene));
		return targets;
	});
</script>

<svelte:head>
	<title>{data.title}</title>
	<meta name="description" content={data.description} />
	<link rel="canonical" href={origin + data.canonical} />
	<link rel="alternate" hreflang="en" href={origin + pathFor('en', data.slugs.en)} />
	<link rel="alternate" hreflang="de" href={origin + pathFor('de', data.slugs.de)} />
	<link rel="alternate" hreflang="x-default" href={origin + pathFor('en', data.slugs.en)} />
	<meta property="og:title" content={data.title} />
	<meta property="og:description" content={data.description} />
	<meta property="og:url" content={origin + data.canonical} />
	<meta property="og:locale" content={data.locale === 'de' ? 'de_DE' : 'en_GB'} />
	<meta property="og:locale:alternate" content={data.locale === 'de' ? 'en_GB' : 'de_DE'} />
</svelte:head>

<ContentPage page={{ title: data.title, breadcrumbs: [] }} hdr={scene.environment.hdr!}>
	<SpatialHeroSection
		section={{ id: heading.id, title: scene.title, headingLevel: 1 }}
		{...spatialHeroFrom(scene)}
		preloadScenes={destinations}
		height={{ viewportFraction: 0.82, maxPx: 1024 }}
		highlight
		overlayTone="dark"
		darkFallbackImage={scene.darkFallbackImage}
		darkPortraitFallbackImage="/assets/home/night-tall.webp"
		scrollIndicatorLabel={de ? 'Weitere Projekte' : 'More projects'}
	/>
	<Sections {sections} renderers={{ features: Features }} />
	<p class="credit">
		<a
			href="https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e"
		>
			Porsche 911 (930) Turbo
		</a>
		· Lionsharp Studios · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {de
			? 'Modell vereinfacht und neu lackiert'
			: 'Model simplified and repainted'}
	</p>
</ContentPage>

<style>
	/* The stage moves the visual outside main. Keep the heading accessible
	   in the expanded scene and visible in the collapsed scroll header. */
	:global(body:has(main[data-brand-id='home']) .spatial-hero .shade::before) {
		display: none;
	}
	:global(body:has(main[data-brand-id='home']) .spatial-hero:not(.returning) .copy h1) {
		position: absolute;
		width: 1px;
		height: 1px;
		clip-path: inset(50%);
		overflow: hidden;
	}
	.credit {
		text-align: center;
		font-size: 0.8rem;
		margin: 0;
		padding: 1.4rem;
	}
	.credit a {
		text-decoration: underline;
	}
</style>
