<script lang="ts">
	import { ContentPage as Page, Sections } from '@page-sections/svelte';
	import { resolveNavigation } from '@page-sections/core';
	import type { ContentPage } from '#lib/api/content.js';
	import type { NavigationEntry } from '#lib/api/navigation-api.js';
	import { pathFor } from '#lib/i18n/locale.js';
	import { ContentPage as SpatialPage, type SpatialScene } from '@spatial-elements/sveltekit';
	import CareerHero from './CareerHero.svelte';
	import SoftwareHero from './SoftwareHero.svelte';
	import IntroHero from './IntroHero.svelte';
	import Blog from './Blog.svelte';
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
	// Render an untitled opening paragraph alongside the cover, once.
	const intro = $derived(
		page.article && first?.type === 'richText' && !first.headline ? first : undefined
	);
	const career = $derived(page.id === 'career' && first?.type === 'hero' ? first : null);
	const software = $derived(page.id === 'projects' && first?.type === 'hero' ? first : null);
	const projectLibrary = $derived(
		page.sections.find((section) => section.id === 'project-library')
	);
	const trail = $derived(
		resolveNavigation(navigation, { pathname: pathFor(page.locale, page.slug) })
	);
	const breadcrumbs = $derived(
		page.article
			? [{ label: 'Blog', href: pathFor(page.locale, 'blog') }, { label: page.title }]
			: page.slug === ''
				? []
				: trail.activeId === page.id
					? trail.breadcrumbs
					: [...trail.breadcrumbs, { label: page.title }]
	);
</script>

{#snippet recommendations()}
	<div class="ps-grid-scope related">
		<Blog content={page} relatedOnly />
	</div>
{/snippet}
{#snippet sections()}
	<Sections
		sections={career || software || intro ? page.sections.slice(1) : page.sections}
		renderers={{
			hero: IntroHero,
			features: Features,
			timeline: Timeline,
			videoChapters: VideoChapters
		}}
	/>
{/snippet}
{#if (career && scene) || software}
	<SpatialPage
		page={{ title: page.title, breadcrumbs }}
		hdr={scene?.environment.hdr ?? '/assets/home/poly_haven_studio.loghdr.webp'}
		breadcrumbHomeHref={pathFor(page.locale, '')}
		breadcrumbHomeLabel={homeLabel}
	>
		{#if software}
			<SoftwareHero
				section={software}
				locale={page.locale}
				projects={projectLibrary?.type === 'cardGrid' ? projectLibrary.list : []}
			/>
		{:else if career && scene}
			<CareerHero section={career} {scene} />
		{/if}
		{@render sections()}
	</SpatialPage>
{:else}
	<!-- A section registry belongs to one route. Outgoing sections can still be
	     mounted while the incoming route registers identical section IDs. -->
	{#key page.id}
		<Page
			page={{ ...page, breadcrumbs }}
			id={page.id}
			lang={page.locale}
			showContentMenu={!!page.article}
			pageEnd={page.article && page.relatedPosts?.length ? recommendations : undefined}
			contentMenuLabel={page.locale === 'de' ? 'Inhalt' : 'Contents'}
			class={page.magazine ? 'site-content-page blog-index' : 'site-content-page'}
			manageDocumentTitle={false}
			breadcrumbHomeHref={pathFor(page.locale, '')}
			breadcrumbHomeLabel={homeLabel}
		>
			{#if page.article || page.magazine || page.relatedPosts?.length}
				<Blog content={page} {intro}>{@render sections()}</Blog>
			{:else}{@render sections()}{/if}
		</Page>
	{/key}
{/if}

<style>
	.related {
		margin-top: var(--ps-grid-gap, 24px);
	}
</style>
