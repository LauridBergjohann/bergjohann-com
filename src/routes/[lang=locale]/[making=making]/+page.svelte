<script lang="ts">
	import {
		ContentPage,
		SpatialHeroSection,
		SpatialCardGridSection,
		spatialHeroFrom
	} from '@spatial-elements/sveltekit';
	import type { PageProps } from './$types';
	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: PageProps = $props();
	const readPage = retainSpatialPage(() => routeData, 'grid');
	const data = $derived(readPage());

	import { pathFor } from '#lib/i18n/locale.js';
	const origin = 'https://bergjohann.com';
</script>

<svelte:head>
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
<ContentPage
	lang={data.locale}
	breadcrumbHomeHref={data.messages.links.home}
	breadcrumbHomeLabel={data.messages.navigation.home}
	hdr={data.scene.environment.hdr!}
	page={{ title: data.title, breadcrumbs: [{ label: data.title }] }}
>
	<SpatialHeroSection
		section={{ id: 'model-making-intro', title: data.title, headingLevel: 1 }}
		{...spatialHeroFrom(data.scene)}
		height={{ viewportFraction: 0.82, maxPx: 1024 }}
		showBreadcrumbs
		highlight
		overlayTone="auto"
		overlay="none"
		darkFallbackImage={data.scene.darkFallbackImage}
		darkPortraitFallbackImage="/assets/model-making/night-tall.webp"
		scrollIndicatorLabel={data.grid.title}
	/>
	<SpatialCardGridSection
		section={{
			id: data.grid.id!,
			title: data.grid.title,
			headline: data.grid.title,
			introduction: data.grid.introduction,
			background: data.grid.background
		}}
		list={data.cards}
		itemSpan={data.grid.itemSpan}
		cardSize="m"
		mediaAspect="3/2"
	/>
</ContentPage>
