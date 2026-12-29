<script lang="ts">
	import { CardGridSection, Heading } from '@page-sections/svelte';
	import type { Snippet } from 'svelte';
	import type { BlogPreview } from '#lib/api/content.js';
	import { blogDate, readTime } from '#lib/blog.js';
	import type { Locale } from '#lib/i18n/locale.js';
	import BlogArt from './BlogArt.svelte';
	let {
		posts,
		locale,
		title,
		pageEnd = false,
		topics,
		latest = false
	}: {
		posts: BlogPreview[];
		locale: Locale;
		title: string;
		pageEnd?: boolean;
		topics?: Snippet<[BlogPreview]>;
		latest?: boolean;
	} = $props();
</script>

{#if posts.length}
	{#if pageEnd}
		<!-- This page-end heading is independent of the article's section registry. -->
		<div class="related-title"><Heading text={title} level={2} size="l" /></div>
	{/if}
	<CardGridSection
		section={{
			id: 'blog-cards',
			title,
			headline: pageEnd ? undefined : title,
			layout: 'wide',
			divider: pageEnd || latest ? undefined : 'top',
			spacing: pageEnd ? 'none' : undefined,
			background: latest ? { color: 'standard', size: 'full' } : undefined
		}}
		list={posts.map((post) => ({
			...post,
			eyebrow: blogDate(post.publishedAt, locale) + '  ·  ' + readTime(post.minutes, locale)
		}))}
		itemSpan={{ m: 4, l: posts.length === 2 ? 6 : 4 }}
		cardTone="muted"
		cardSize="m"
		mediaFit="cover"
		mediaAspect="3/2"
		mediaHoverZoom={false}
	>
		{#snippet media(post)}<BlogArt {post} card />{/snippet}
		{#snippet itemContent(post)}{@render topics?.(post)}{/snippet}
	</CardGridSection>
{/if}

<style>
	.related-title {
		margin: clamp(2rem, 4vw, 4rem) 0 1.5rem;
		padding-inline: var(--ps-grid-gap);
	}
	:global(#blog-cards .ps-card) {
		--ps-card-text-inset-block: clamp(1rem, 1.75vw, 1.8rem);
		--ps-card-text-inset-inline: var(--ps-card-text-inset-block);
		--ps-card-title-size: clamp(1.15rem, 1.5vw, 1.35rem);
		--ps-card-title-weight: 650;
		--ps-card-line-height: 1.28em;
		--ps-card-text-rows: unset;
	}
	:global(#blog-cards .ps-card .media-frame) {
		--ps-card-media-aspect: 16 / 9;
	}
	:global(#blog-cards .ps-card .eyebrow) {
		color: var(--color-muted);
		margin-bottom: 0.55rem;
	}
</style>
