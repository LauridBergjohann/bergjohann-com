<script lang="ts">
	import { Sections } from '@page-sections/svelte';
	import { ContentPage, SpatialHeroSection, spatialHeroFrom } from '@spatial-elements/sveltekit';
	import type { PageProps } from './$types';
	import { getContext } from 'svelte';
	import { CATALOG_ITEMS, type CatalogItems } from '@spatial-elements/core/catalog/catalogItems';
	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: PageProps = $props();
	const readPage = retainSpatialPage(() => routeData, 'element');
	const data = $derived(readPage());

	// This hero has no card grid to register its destination for the shared camera flight.
	const hero = $derived(spatialHeroFrom(data.scene));
	const items = getContext<CatalogItems>(CATALOG_ITEMS);
	$effect(() => {
		const camper = hero.elements.find(({ element }) => element.id === data.element.id);
		if (camper) return items.register({ ...camper.element, occurrence: camper.placementId });
	});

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
		section={{ id: 'workbench-hero', title: data.title, headingLevel: 1 }}
		{...hero}
		showBreadcrumbs
		highlight
		overlayTone="dark"
		darkFallbackImage={data.scene.darkFallbackImage}
		darkPortraitFallbackImage="/assets/workshop/night-tall.webp"
		scrollIndicatorLabel={data.locale === 'de' ? 'Mehr über den VW-Bus' : 'More about the camper'}
	/>
	<Sections sections={data.room.sections.slice(1)} />
</ContentPage>
