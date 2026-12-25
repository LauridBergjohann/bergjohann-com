<script lang="ts">
	import {
		ContentPage,
		SpatialHeroSection,
		SpatialCardGridSection,
		spatialHeroFrom
	} from '@spatial-elements/sveltekit';
	import type { PageProps } from './$types';
	import { withDeskBricks } from '#lib/home.js';
	import { untrack } from 'svelte';
	let { data: routeData }: PageProps = $props();
	// During teardown the stage can still read getters after Kit switches the route props.
	let data = $state.raw(untrack(() => routeData));
	$effect.pre(() => {
		if (routeData?.workbench) data = routeData;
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
	breadcrumbHomeHref={data.messages.links.home}
	breadcrumbHomeLabel={data.messages.navigation.home}
	hdr={data.workbench.environment.hdr!}
	page={{ title: data.title, breadcrumbs: [{ label: data.title }] }}
>
	<SpatialHeroSection
		section={{ id: 'model-making-intro', title: data.title, headingLevel: 1 }}
		{...spatialHeroFrom(data.workbench)}
		showBreadcrumbs
		highlight
		overlayTone="auto"
		darkFallbackImage={data.workbench.darkFallbackImage}
		darkPortraitFallbackImage="/assets/model-making/night-tall.webp"
		preloadScenes={[withDeskBricks(data.bricks)]}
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

<style>
	/* Keep the title legible without washing the entire upper tool wall in white. */
	:global(body:has(#model-making-intro) .spatial-hero.withTrail .shade::before) {
		mask-image: radial-gradient(ellipse 34% 100% at 50% 0, black 8%, transparent);
	}
	@media (max-width: 760px) {
		:global(body:has(#model-making-intro) .spatial-hero.withTrail .shade::before) {
			mask-image: radial-gradient(ellipse 260px 100% at 50% 0, black 8%, transparent);
		}
	}
</style>
