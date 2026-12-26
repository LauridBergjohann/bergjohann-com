<script lang="ts">
	import { ContentPage as Page, Sections } from '@page-sections/svelte';
	import { resolveNavigation } from '@page-sections/core';
	import type { ContentPage } from '#lib/api/content.js';
	import type { NavigationEntry } from '#lib/api/navigation-api.js';
	import { pathFor } from '#lib/i18n/locale.js';
	import { ContentPage as SpatialPage, type SpatialScene } from '@spatial-elements/sveltekit';
	import CareerHero from './CareerHero.svelte';
	import IntroHero from './IntroHero.svelte';
	import Features from './Features.svelte';
	import Timeline from './Timeline.svelte';
	import VideoChapters from './VideoChapters.svelte';
	let {
		page,
		scene,
		navigation,
		homeLabel
	}: {
		page: ContentPage;
		scene?: SpatialScene;
		navigation: NavigationEntry[];
		homeLabel: string;
	} = $props();
	const first = $derived(page.sections[0]);
	const career = $derived(page.id === 'career' && first?.type === 'hero' ? first : null);
	const trail = $derived(
		resolveNavigation(navigation, { pathname: pathFor(page.locale, page.slug) })
	);
	const breadcrumbs = $derived(
		page.slug === ''
			? []
			: trail.activeId === page.id
				? trail.breadcrumbs
				: [...trail.breadcrumbs, { label: page.title }]
	);
</script>

{#snippet sections()}
	<Sections
		sections={career ? page.sections.slice(1) : page.sections}
		renderers={{
			hero: IntroHero,
			features: Features,
			timeline: Timeline,
			videoChapters: VideoChapters
		}}
	/>
{/snippet}
{#if career && scene}
	<SpatialPage
		page={{ title: page.title, breadcrumbs }}
		hdr={scene.environment.hdr!}
		breadcrumbHomeHref={pathFor(page.locale, '')}
		breadcrumbHomeLabel={homeLabel}
	>
		<CareerHero section={career} {scene} />
		{@render sections()}
	</SpatialPage>
{:else}
	<Page
		page={{ ...page, breadcrumbs }}
		id={page.id}
		lang={page.locale}
		class="site-content-page"
		manageDocumentTitle={false}
		breadcrumbHomeHref={pathFor(page.locale, '')}
		breadcrumbHomeLabel={homeLabel}
	>
		{@render sections()}
	</Page>
{/if}
