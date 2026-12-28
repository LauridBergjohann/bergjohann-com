<script lang="ts">
	import * as spatial from '@spatial-elements/sveltekit';
	import { preloadData } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import type { Component } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import Editor from './Editor.svelte';
	import Mountains from './Mountains.svelte';
	import NotebookText from '@lucide/svelte/icons/notebook-text';
	import type { CardItem } from '@page-sections/core';
	import ProjectWindows from './ProjectWindows.svelte';
	import type { BlogLink, ContentPage } from '#lib/api/content.js';
	import { pathFor, type Locale } from '#lib/i18n/locale.js';

	let { locale, posts }: { locale: Locale; posts: BlogLink[] } = $props();
	const de = $derived(locale === 'de');
	const desktop = new MediaQuery('(orientation: landscape) and (min-width: 720px)');
	// Installed 1.1.0 does not render the hero's surfaces snippet.
	type Display = typeof spatial extends { SpatialSurface: infer T }
		? T
		: Component<Record<string, unknown>>;
	const Surface: Display | undefined = Reflect.get(spatial, 'SpatialSurface');
	// Decode the project previews on idle or explicit intent. These are the same
	// URLs used by the windows and the first row of the project library.
	let previews: HTMLImageElement[] | undefined;
	function prepareSoftware() {
		if (
			previews ||
			document.hidden ||
			(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
		)
			return;
		previews = [
			'projects/page-sections',
			'projects/spatial-elements',
			'projects/b-different-games',
			'projects/reel-foundations',
			'projects/reel-detail-pages',
			'hobbies/sailing'
		].map((path) => {
			const image = new Image();
			image.src = '/images/' + path + '.webp';
			void image.decode().catch(() => {});
			return image;
		});
	}
	const software = $derived(resolve(pathFor(locale, 'software') as PathnameWithSearchOrHash));
	let trigger = $state<HTMLAnchorElement>();
	let preparing = $state<CardItem[]>();
	// A decode alone leaves the first raster of the SVG gradients, perspective
	// and clips on the navigation path. Paint just the inert faces behind
	// the opaque desk briefly, using Kit's preloaded data.
	$effect(() => {
		const link = trigger;
		const url = software;
		if (
			!link ||
			!window.requestIdleCallback ||
			matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;
		let cancelled = false;
		let release = 0;
		let idle = 0;
		const prepare = async () => {
			if (!link.isConnected || document.hidden || !navigator.gpu) return;
			prepareSoftware();
			if (!previews) return;
			const result = await preloadData(url).catch(() => undefined);
			if (cancelled || result?.type !== 'loaded' || document.hidden) return;
			const page: ContentPage | undefined = result.data?.content;
			const library = page?.sections.find((section) => section.id === 'project-library');
			if (library?.type !== 'cardGrid') return;
			preparing = library.list;
			// Release even if the static desk stops requesting animation frames.
			release = window.setTimeout(() => {
				preparing = undefined;
			}, 250);
		};
		const visible = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			visible.disconnect();
			idle = requestIdleCallback(prepare);
		});
		visible.observe(link);
		return () => {
			visible.disconnect();
			cancelled = true;
			cancelIdleCallback(idle);
			clearTimeout(release);
			preparing = undefined;
		};
	});
	const screen = {
		placementId: 'office',
		target: { material: 'Dusk' },
		resolution: [540, 366],
		minWidth: 122,
		interactive: true
	} as const;
</script>

{#snippet controls()}
	<span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
{/snippet}

{#if Surface && desktop.current}
	{#if preparing}
		<div aria-hidden="true" inert class="prepare" data-portal-prepare>
			<ProjectWindows {locale} projects={preparing} prepare />
		</div>
	{/if}
	<Mountains display />
	<Surface {...screen} id="desktop-software" region={[0.049, 0.185, 0.435, 0.701]}>
		<a
			class="window software"
			data-sveltekit-preload-data="hover"
			data-portal-trigger="alpine"
			onpointerenter={prepareSoftware}
			onfocus={prepareSoftware}
			bind:this={trigger}
			href={software}
			aria-label="Software"
		>
			<Editor {locale} />
		</a>
	</Surface>
	<Surface
		{...screen}
		id="desktop-blog"
		region={[0.517, 0.133, 0.444, 0.766]}
		resolution={[540, 384]}
	>
		<div class="window blog">
			<a class="bar" href={resolve(pathFor(locale, 'blog') as PathnameWithSearchOrHash)}>
				{@render controls()}<NotebookText size={34} strokeWidth={2.4} />Blog
			</a>
			<div class="articles">
				{#each posts as post (post.href)}
					<a
						class="row"
						aria-label={post.title}
						href={resolve(post.href as PathnameWithSearchOrHash)}
					>
						<span class="thumb">
							{#if post.image}
								<img
									src={post.image}
									alt=""
									onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
								/>
							{/if}
							<NotebookText size={45} aria-hidden="true" />
						</span>
						<span class="summary">
							<span class="name">{post.title}</span>
							<span class="excerpt">{post.introduction}</span>
						</span>
					</a>
				{:else}
					<div class="empty">
						<img src="/images/heroes/blog-light.png" alt="" />
						{de ? 'Dieser Blog entsteht gerade.' : 'This blog is a work in progress.'}
					</div>
				{/each}
			</div>
		</div>
	</Surface>
{/if}

<style>
	.prepare {
		position: absolute;
		inset: 0;
		z-index: -1;
		height: min(100%, clamp(34rem, 45vw, 78svh));
		container-type: size;
		contain: strict;
		transform: translateZ(0);
		pointer-events: none;
	}
	.window {
		--accent: #006751;
		--hover: #d3efe5;
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 2px solid #34252438;
		border-radius: 20px;
		background: #fffaf5f7;
		color: #14171b;
		box-shadow:
			0 10px 24px #25173560,
			0 2px 6px #241e3844;
		transition:
			transform 170ms ease,
			box-shadow 170ms ease;
	}
	a {
		color: inherit;
		cursor: pointer;
		text-decoration: none;
	}
	.software {
		display: block;
		overflow: visible;
		border: none;
		background: none;
	}
	.bar {
		height: 55px;
		display: flex;
		align-items: center;
		gap: 15px;
		padding-inline: 18px;
		font-size: 34px;
		font-weight: 720;
		letter-spacing: -0.02em;
		line-height: 1;
		background: #fff5;
		border-bottom: 2px solid #63515121;
	}
	.lights {
		display: flex;
		gap: 11px;
		margin-right: 19px;
	}
	.lights i {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #ff6059;
	}
	.lights i:nth-child(2) {
		background: #ffbf30;
	}
	.lights i:last-child {
		background: #34c749;
	}
	.articles {
		display: grid;
		grid-auto-rows: minmax(0, 1fr);
		flex: 1;
		min-height: 0;
		padding: 3px 14px 8px;
	}
	.row,
	.empty {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 6px;
		font-size: 28px;
		line-height: 1.05;
		font-weight: 750;
		letter-spacing: -0.035em;
	}
	.row + .row {
		border-top: 2px solid #8883;
	}
	.thumb {
		display: grid;
		place-items: center;
		width: 26%;
		flex: none;
		height: 83px;
		overflow: hidden;
		border-radius: 12px;
		background: linear-gradient(140deg, #a9d8ed, #e1ece0);
		color: #165969;
	}
	.thumb > :global(*) {
		grid-area: 1 / 1;
	}
	.thumb img {
		z-index: 1;
		width: 100%;
		height: 83px;
		object-fit: cover;
		background: inherit;
		transition: transform 170ms ease;
	}
	.summary {
		min-width: 0;
		text-align: left;
	}
	.name,
	.excerpt {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		overflow-wrap: anywhere;
	}
	.excerpt {
		margin-top: 5px;
		font-size: 16px;
		line-height: 1.16;
		font-weight: 450;
		letter-spacing: 0;
		opacity: 0.78;
	}
	.empty {
		flex-direction: column;
		justify-content: center;
		text-align: center;
		font-size: 34px;
	}
	.empty img {
		height: 135px;
	}
	:global(html[data-theme='dark']) .window {
		--hover: #234541;
		--accent: #82e1c4;
		background: #191f2bf7;
		border-color: #58647c;
		color: #d8e1ef;
		filter: brightness(0.82);
	}
	:global(html[data-theme='dark']) .software {
		background: none;
		filter: none;
	}
	:global(html[data-theme='dark']) .bar {
		background: #222b38;
	}
	:global(html[data-theme='dark']) .thumb img {
		filter: brightness(0.77);
	}
	.blog a:focus-visible {
		outline: 5px solid var(--spatial-surface-ink, var(--accent));
		outline-offset: -5px;
		background: var(--hover);
	}
	@media (hover: hover) {
		.window:hover {
			transform: scale(1.025);
			box-shadow:
				0 13px 30px #20142c88,
				0 3px 8px #18122666;
		}
		.blog a:hover {
			background: var(--hover);
			color: var(--accent);
		}
		.row:hover img {
			transform: scale(1.07);
		}
	}
	/* A press registers before the route has finished mounting. */
	.software:active {
		filter: brightness(1.2);
		box-shadow: 0 0 30px var(--spatial-surface-ink, var(--accent));
	}
	@media (prefers-reduced-motion: reduce) {
		.window,
		.thumb img {
			transition: none;
		}
		.window:hover,
		.row:hover img {
			transform: none;
		}
	}
</style>
